// Use the BreakActivity interface from the service
export type Break = {
  breakId: string;
  title: string;
  description: string;
  duration: number; // in minutes
  breakType: 'Mindfulness' | 'Creative' | 'Reset' | 'Physical';
  category?: string;
};
