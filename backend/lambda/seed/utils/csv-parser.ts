import * as fs from 'fs';
import * as path from 'path';

export function parseCsvToObjects<T>(csvFilePath: string): T[] {
  try {
    const csvContent = fs.readFileSync(csvFilePath, 'utf-8');
    const lines = csvContent.split('\n').filter(line => line.trim() !== '');
    
    if (lines.length < 2) {
      throw new Error('CSV file must have at least a header row and one data row');
    }

    const headers = lines[0].split(',').map(header => header.trim());
    const dataRows = lines.slice(1);

    return dataRows.map((row, index) => {
      const values = parseCsvRow(row);
      
      if (values.length !== headers.length) {
        console.warn(`Row ${index + 2} has ${values.length} values but expected ${headers.length} headers`);
      }

      const objectData: any = {};
      headers.forEach((header, i) => {
        const camelCaseKey = convertToCamelCase(header);
        objectData[camelCaseKey] = values[i] || '';
      });

      return objectData as T;
    });
  } catch (error) {
    console.error('Error parsing CSV file:', error);
    throw error;
  }
}

function convertToCamelCase(str: string): string {
  // Handle special cases first
  const specialCases: { [key: string]: string } = {
    'skill_up_pillar': 'skillUpPillar',
    'skill_up_level': 'skillUpLevel',
    'break_name': 'breakName',
    'break_type': 'breakType',
    'mental_state': 'mentalState',
    'energy_goal': 'energyGoal',
    'sensory_preference': 'sensoryPreference',
    'is_public': 'isPublic',
    'admin_created': 'adminCreated',
    'Beatrice edit': 'beatriceEdit',
    'New script': 'newScript',
    'Status': 'status',
    'Category': 'category',
    'Recording': 'recording',
    'Script': 'script'
  };

  if (specialCases[str]) {
    return specialCases[str];
  }

  // General snake_case to camelCase conversion
  return str.replace(/_([a-z])/g, (match, p1) => p1.toUpperCase());
}

function parseCsvRow(row: string): string[] {
  const values: string[] = [];
  let currentValue = '';
  let inQuotes = false;
  
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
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

// Helper function to get the CSV file path relative to the current directory
export function getCsvFilePath(filename: string): string {
  return path.join(__dirname, '..', 'seed', filename);
} 