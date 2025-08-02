export interface Break {
  // taken from supabase:
  id: string; // 'uuid'
  title: string; // 'text'
  description?: string; // 'text', can be nullable
  duration?: string; // 'text', can be nullable
  mentalState?: string[]; // 'text', can be nullable, assuming it's an array
  environment?: string[]; // 'text', can be nullable, assuming it's an array
  energyGoal?: string[]; // 'text', can be nullable, assuming it's an array
  sensoryPreference?: string[]; // 'text', can be nullable, assuming it's an array
  isPublic?: boolean; // 'boolean', can be nullable
  adminCreated?: boolean; // 'boolean', can be nullable
  createdAt?: string; // 'timestamp with time zone', assuming ISO string format
  updatedAt?: string; // 'timestamp with time zone', assuming ISO string format
  tags?: string[]; // 'ARRAY', assuming it's an array of strings
  userId?: string; // 'uuid', nullable and it's a foreign key
  videoUrl?: string; // 'text', can be nullable
  videoSource?: string; // 'text', can be nullable
  mascotUrl?: string; // 'text', can be nullable
  videoUrlAlt?: string; // 'text', can be nullable
  videoSourceAlt?: string; // 'text', can be nullable
  mascotUrlAlt?: string; // 'text', can be nullable
  audioUrl?: string; // 'text', can be nullable

  // additional fields:
  skillUpId?: string;
}

export interface SkillUp {
  id: string; // 'uuid'
  createdAt: string; // 'timestamp with time zone', assuming ISO string format
  title?: string; // 'text', nullable
  description?: string; // 'text', nullable
  category?: string; // 'text', nullable
  levelCount?: number; // 'bigint', nullable
  emoji?: string; // 'text', nullable
}

export interface SkillUpLevel {
  id: string; // 'uuid'
  createdAt: string; // 'timestamp with time zone', assuming ISO string format
  skillUpId?: string; // 'uuid', nullable, foreign key to `skill_up_levels`
  levelNumber?: number; // 'bigint', nullable
  breakId?: string; // 'uuid', nullable, foreign key to `breaks`
  repsRequired?: number; // 'bigint', nullable
  locked?: boolean; // 'boolean', nullable
  rewardCp?: number; // 'bigint', nullable
}

export interface BreakFromCsv {
  skillUpPillar: string;
  status: string;
  skillUpLevel: string;
  subPillar: string;
  breakName: string;
  breakType: string;
  duration: string;
  category: string;
  recording: string;
  beatriceEdit: string;
  newScript: string;
  script: string;
  description: string;
  mentalState: string;
  environment: string;
  energyGoal: string;
  sensoryPreference: string;
  isPublic: string;
  adminCreated: string;
  tags: string;
  videoUrl: string;
  videoSource: string;
  mascotUrl: string;
  zone: string;
}

export interface BreakFromCsvAugmented {
  skillUpPillar: string;
  skillUpLevel: string;
  subPillar: string;
  breakName: string;
  breakType: string;
  durationMinutes: number;
  category: string;
  recording: string;
  beatriceEdit: string;
  newScript: string;
  script: string;
  description: string;
  mentalState: string;
  environment: string;
  energyGoal: string;
  sensoryPreference: string;
  tags: string[];
  videoUrl: string;
  videoSource: string;
  mascotUrl: string;
  zone: string;
}

export interface GratitudeEntry {
  userId: string;
  entryId: string;
  date: string; // YYYY-MM-DD format for easy querying
  gratitude1: string; // First gratitude statement
  gratitude2: string; // Second gratitude statement  
  gratitude3: string; // Third gratitude statement
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}
