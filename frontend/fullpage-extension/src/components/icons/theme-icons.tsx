import React from 'react';

// Space icon - spaceship
export const SpaceIcon: React.FC<{ className?: string; color?: string }> = ({ className = "w-4 h-4", color = "currentColor" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 4 L14 8 L18 10 L14 12 L12 16 L10 12 L6 10 L10 8 Z" fill={color}/>
    <path d="M8 18 L16 18" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M9 16 L15 16" stroke={color} strokeWidth="1" fill="none"/>
  </svg>
);

// Nature icon - leaf
export const NatureIcon: React.FC<{ className?: string; color?: string }> = ({ className = "w-4 h-4", color = "currentColor" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2 C8 6 4 10 4 14 C4 18 8 22 12 22 C16 22 20 18 20 14 C20 10 16 6 12 2 Z" 
          fill={color}/>
    <path d="M12 6 C10 8 9 10 9 12 C9 14 10 16 12 16 C14 16 15 14 15 12 C15 10 14 8 12 6 Z" 
          fill={color} opacity="0.3"/>
  </svg>
);

// Spiritual icon - praying hands
export const SpiritualIcon: React.FC<{ className?: string; color?: string }> = ({ className = "w-4 h-4", color = "currentColor" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 6 C8 4 9 3 10 3 C11 3 12 4 12 6 L12 8 C12 10 11 11 10 11 C9 11 8 10 8 8 Z" fill={color}/>
    <path d="M16 6 C16 4 15 3 14 3 C13 3 12 4 12 6 L12 8 C12 10 13 11 14 11 C15 11 16 10 16 8 Z" fill={color}/>
    <path d="M10 11 L14 11 L12 18 Z" fill={color} opacity="0.8"/>
  </svg>
);

// Illustration icon - palette
export const IllustrationIcon: React.FC<{ className?: string; color?: string }> = ({ className = "w-4 h-4", color = "currentColor" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 8 L20 8 L20 18 C20 20 18 22 16 22 L8 22 C6 22 4 20 4 18 Z" fill={color} opacity="0.1"/>
    <path d="M4 8 L20 8" stroke={color} strokeWidth="1.5" fill="none"/>
    <circle cx="8" cy="12" r="1.5" fill={color}/>
    <circle cx="12" cy="12" r="1.5" fill={color}/>
    <circle cx="16" cy="12" r="1.5" fill={color}/>
    <circle cx="10" cy="16" r="1.5" fill={color}/>
    <circle cx="14" cy="16" r="1.5" fill={color}/>
  </svg>
);

// Beatific icon - dove/wings
export const BeatificIcon: React.FC<{ className?: string; color?: string }> = ({ className = "w-4 h-4", color = "currentColor" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 4 C8 8 6 12 6 16 C6 18 8 20 12 20 C16 20 18 18 18 16 C18 12 16 8 12 4 Z" 
          fill={color} opacity="0.3"/>
    <path d="M8 12 C10 10 14 10 16 12" stroke={color} strokeWidth="1" fill="none"/>
    <path d="M10 14 C11 13 13 13 14 14" stroke={color} strokeWidth="0.8" fill="none"/>
  </svg>
);

// Misc icon - dice (keep as is)
export const MiscIcon: React.FC<{ className?: string; color?: string }> = ({ className = "w-4 h-4", color = "currentColor" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="4" width="16" height="16" rx="2" stroke={color} strokeWidth="1.5" fill="none"/>
    <circle cx="8" cy="8" r="1" fill={color}/>
    <circle cx="16" cy="8" r="1" fill={color}/>
    <circle cx="12" cy="12" r="1" fill={color}/>
    <circle cx="8" cy="16" r="1" fill={color}/>
    <circle cx="16" cy="16" r="1" fill={color}/>
  </svg>
);

// Aura icon - sparkle
export const AuraIcon: React.FC<{ className?: string; color?: string }> = ({ className = "w-4 h-4", color = "currentColor" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2 L13.5 8.5 L20 10 L13.5 11.5 L12 18 L10.5 11.5 L4 10 L10.5 8.5 Z" 
          fill={color}/>
    <path d="M6 6 L8 8 L6 10 L8 12 L6 14" stroke={color} strokeWidth="1" fill="none"/>
    <path d="M18 6 L16 8 L18 10 L16 12 L18 14" stroke={color} strokeWidth="1" fill="none"/>
  </svg>
); 