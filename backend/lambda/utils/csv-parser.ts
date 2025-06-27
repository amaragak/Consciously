import * as fs from 'fs';
import * as path from 'path';
import { BreakFromCsv, BreakFromCsvAugmented } from '../api-types';

export function parseCsvToObjects<T>(filePath: string): T[] {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const fileExtension = path.extname(filePath).toLowerCase();
    const delimiter = fileExtension === '.tsv' ? '\t' : ',';
    
    const lines = fileContent.split('\n').filter(line => line.trim() !== '');
    
    if (lines.length < 2) {
      throw new Error('File must have at least a header row and one data row');
    }

    const headers = lines[0].split(delimiter).map(header => header.trim());
    const dataRows = lines.slice(1);

    return dataRows.map((row, index) => {
      const values = parseDelimitedRow(row, delimiter);
      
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
    console.error('Error parsing file:', error);
    throw error;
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

export function convertToCamelCase(str: string): string {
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

// Helper function to get the file path relative to the current directory
export function getFilePath(filename: string): string {
  return path.join(__dirname, '..', 'seed', filename);
}

export function convertBreakFromCsvToAugmented(breakData: BreakFromCsv): BreakFromCsvAugmented {
  return {
    skillUpPillar: breakData.skillUpPillar,
    skillUpLevel: breakData.skillUpLevel,
    subPillar: breakData.subPillar,
    breakName: breakData.breakName,
    breakType: breakData.breakType,
    durationMinutes: extractDurationMinutes(breakData.duration),
    category: breakData.category,
    recording: breakData.recording,
    beatriceEdit: breakData.beatriceEdit,
    newScript: breakData.newScript,
    script: breakData.script,
    description: breakData.description,
    mentalState: extractMentalState(breakData.mentalState),
    environment: extractEnvironment(breakData.environment),
    energyGoal: extractEnergyGoal(breakData.energyGoal),
    sensoryPreference: extractSensoryPreference(breakData.sensoryPreference),
    tags: parseTags(breakData.tags),
    videoUrl: breakData.videoUrl,
    videoSource: breakData.videoSource,
    mascotUrl: breakData.mascotUrl,
    zone: breakData.zone
  };
}

function extractDurationMinutes(duration: string): number {
  const match = duration.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

function extractMentalState(mentalState: string): string {
  const match = mentalState.match(/^([^:]+):/);
  return match ? match[1].toLowerCase().trim() : mentalState.toLowerCase();
}

function extractEnvironment(environment: string): string {
  const lowerEnv = environment.toLowerCase();
  if (lowerEnv.includes('office')) return 'office';
  if (lowerEnv.includes('home')) return 'home';
  if (lowerEnv.includes('desk')) return 'desk';
  return 'office'; // default
}

function extractEnergyGoal(energyGoal: string): string {
  const match = energyGoal.match(/^([^:]+):/);
  return match ? match[1].toLowerCase().trim() : energyGoal.toLowerCase();
}

function extractSensoryPreference(sensoryPreference: string): string {
  const match = sensoryPreference.match(/^([^:]+):/);
  return match ? match[1].toLowerCase().trim() : sensoryPreference.toLowerCase();
}

function parseTags(tags: string): string[] {
  if (!tags || tags.trim() === '') return [];
  return tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
} 