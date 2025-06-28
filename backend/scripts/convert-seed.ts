import * as fs from 'fs';
import * as path from 'path';

interface CsvRow {
  [key: string]: string;
}

function parseDelimitedFile(filePath: string): CsvRow[] {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const fileExtension = path.extname(filePath).toLowerCase();
    const delimiter = fileExtension === '.tsv' ? '\t' : ',';
    
    const lines = fileContent.split('\n').filter(line => line.trim() !== '');
    
    if (lines.length < 2) {
      console.warn(`File ${filePath} must have at least a header row and one data row`);
      return [];
    }

    const headers = lines[0].split(delimiter).map(header => header.trim());
    const dataRows = lines.slice(1);

    return dataRows.map((row, index) => {
      const values = parseDelimitedRow(row, delimiter);
      
      if (values.length !== headers.length) {
        console.warn(`Row ${index + 2} in ${filePath} has ${values.length} values but expected ${headers.length} headers`);
      }

      const objectData: CsvRow = {};
      headers.forEach((header, i) => {
        objectData[header] = values[i] || '';
      });

      return objectData;
    });
  } catch (error) {
    console.error(`Error parsing file ${filePath}:`, error);
    return [];
  }
}

function parseDelimitedRow(row: string, delimiter: string): string[] {
  const values: string[] = [];
  let currentValue = '';
  let inQuotes = false;
  
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === delimiter && !inQuotes) {
      values.push(currentValue.trim());
      currentValue = '';
    } else {
      currentValue += char;
    }
  }
  
  // Add the last value
  values.push(currentValue.trim());
  
  return values;
}

function convertToCamelCase(str: string): string {
  // First, convert to lowercase to handle properties that start with capital letters
  let result = str.toLowerCase();
  
  // Replace spaces, underscores, and hyphens with a special marker
  result = result.replace(/[\s_-]+/g, '_');
  
  // Then apply camelCase conversion
  result = result.replace(/_([a-z])/g, (match, p1) => p1.toUpperCase());
  
  return result;
}

function convertToCamelCaseObject(obj: CsvRow): any {
  const camelCaseObj: any = {};
  Object.keys(obj).forEach(key => {
    const camelKey = convertToCamelCase(key);
    camelCaseObj[camelKey] = obj[key];
  });
  return camelCaseObj;
}

function generateTypeDefinition(camelCaseData: any[], dataTypeName: string): string {
  if (camelCaseData.length === 0) {
    return `export interface ${dataTypeName}FromJson {
  // No data available to infer types
}`;
  }

  // Analyze all objects to determine field optionality
  const fieldAnalysis: { [key: string]: { hasEmptyValues: boolean } } = {};

  // Initialize field analysis from first object
  const firstObject = camelCaseData[0];
  Object.keys(firstObject).forEach(key => {
    fieldAnalysis[key] = { hasEmptyValues: false };
  });

  // Analyze all objects to find empty values
  camelCaseData.forEach(obj => {
    Object.keys(obj).forEach(key => {
      const value = obj[key];
      const analysis = fieldAnalysis[key];

      // Check for empty values
      if (value === '' || value === null || value === undefined) {
        analysis.hasEmptyValues = true;
      }
    });
  });

  // Generate properties - all fields are strings
  const properties: string[] = [];
  Object.keys(fieldAnalysis).forEach(key => {
    const analysis = fieldAnalysis[key];
    const optionalMarker = analysis.hasEmptyValues ? '?' : '';
    properties.push(`  ${key}${optionalMarker}: string;`);
  });

  return `export interface ${dataTypeName}FromJson {
${properties.join('\n')}
}`;
}

function findSeedFiles(seedDir: string): string[] {
  const files: string[] = [];
  
  function scanDirectory(dir: string) {
    const items = fs.readdirSync(dir);
    
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        scanDirectory(fullPath);
      } else if (stat.isFile() && (item.endsWith('.tsv') || item.endsWith('.csv'))) {
        files.push(fullPath);
      }
    }
  }
  
  scanDirectory(seedDir);
  return files;
}

function getDataTypeName(filePath: string): string {
  const fileName = path.basename(filePath, path.extname(filePath));
  // Convert to PascalCase for the type name
  return fileName.charAt(0).toUpperCase() + fileName.slice(1).toLowerCase();
}

export function convertSeedFiles() {
  const seedDir = path.join(__dirname, '..', 'lambda', 'seed');
  
  if (!fs.existsSync(seedDir)) {
    console.error(`Seed directory not found: ${seedDir}`);
    return;
  }
  
  console.log(`Scanning for TSV/CSV files in: ${seedDir}`);
  
  const files = findSeedFiles(seedDir);
  
  if (files.length === 0) {
    console.log('No TSV or CSV files found in seed directory');
    return;
  }
  
  console.log(`Found ${files.length} files to convert:`);
  files.forEach(file => console.log(`  - ${file}`));
  
  for (const filePath of files) {
    console.log(`\nConverting: ${filePath}`);
    
    // Parse the delimited file
    const data = parseDelimitedFile(filePath);
    
    if (data.length === 0) {
      console.warn(`No data found in ${filePath}, skipping...`);
      continue;
    }
    
    // Convert to camelCase
    const camelCaseData = data.map(row => convertToCamelCaseObject(row));
    
    // Create JSON file path
    const jsonFilePath = filePath.replace(/\.(tsv|csv)$/i, '.json');
    
    // Write JSON file
    try {
      fs.writeFileSync(jsonFilePath, JSON.stringify(camelCaseData, null, 2), 'utf-8');
      console.log(`✓ Converted to: ${jsonFilePath} (${camelCaseData.length} records)`);
    } catch (error) {
      console.error(`✗ Error writing ${jsonFilePath}:`, error);
    }
    
    // Generate and write type definition
    const dataTypeName = getDataTypeName(filePath);
    const typeDefinition = generateTypeDefinition(camelCaseData, dataTypeName);
    const typeFilePath = path.join(path.dirname(filePath), 'type.ts');
    
    try {
      fs.writeFileSync(typeFilePath, typeDefinition, 'utf-8');
      console.log(`✓ Generated type definition: ${typeFilePath}`);
    } catch (error) {
      console.error(`✗ Error writing type definition ${typeFilePath}:`, error);
    }
  }
  
  console.log('\nConversion complete!');
}

if (require.main === module) {
  console.log('Converting seed files...');
  convertSeedFiles();
}