import { Break } from "../api-types";
import _breaksFromSupabase from "./breaks/breaks.json";
const breaksFromSupabase: any[] = _breaksFromSupabase;

import { SkillUp } from "../api-types";
import _skillUpsFromSupabase from "./skillups.json";
const skillUpsFromSupabase: any[] = _skillUpsFromSupabase;

import { SkillUpLevel } from "../api-types";
import _skillUpLevelsFromSupabase from "./skilluplevels.json";
const skillUpLevelsFromSupabase: any[] = _skillUpLevelsFromSupabase;

function convertInterfaceFields<T>(obj: T, removeFields: string[] = []): T {
  // Helper function to convert snake_case to camelCase
  const toCamelCase = (str: string): string => {
    return str.replace(/_([a-z])/g, (match, p1) => p1.toUpperCase());
  };

  // Create a new object to store converted keys
  const result: any = {};

  // Iterate through the keys of the input object
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      // Convert the key to camelCase
      const newKey = toCamelCase(key);

      // If the field is not in the removeFields array, add it to the result
      if (!removeFields.includes(newKey)) {
        result[newKey] = obj[key];
      }
    }
  }

  return result;
}

export const breaks: Break[] = breaksFromSupabase.map((breakItem) => convertInterfaceFields(breakItem, ['user_id']));
export const skillUps: SkillUp[] = skillUpsFromSupabase.map((skillUpItem) => convertInterfaceFields(skillUpItem, []));
export const skillUpLevels: SkillUpLevel[] = skillUpLevelsFromSupabase.map((skillUpLevelItem) => convertInterfaceFields(skillUpLevelItem, []));
