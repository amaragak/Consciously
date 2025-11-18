import { useState, useEffect, useCallback } from 'react';
import { S3ThemeService, S3ThemeImage } from '../services/S3ThemeService';
import { ThemeDiscoveryService, ThemeInfo } from '../services/ThemeDiscoveryService';

export type ThemeType = 'empty' | 'earth' | 'nebula' | 'oceansun' | 'foresthires' | 'nightdesert' | 'ayahuasca' | 'buddha' | 'tibetan' | 'suncartoon' | 'milkyway' | 'sunsetbeach' | 'moon' | 'sun' | 'heaven' | 'sistine-chapel' | '06547a77-a041-4daf-a3a3-d6ef9ba20d09' | '2b50c1b9-6c30-4d75-b2a8-1f7aa362d7fd' | '2eb7c9a3-61de-4dca-b503-06b5d0d9bb54' | '42a2c881-afc8-49bd-99bd-58b3da62dcb5' | '45ea5c46-9bc0-4eaa-9e70-d4099ca892c7' | '50a28a5b-4a88-468e-91a2-8ec0ed97a5ee' | '58bee624-5769-4f26-84b9-10807c84b246' | '6cd09f9b-4bf7-40f3-abb0-2d1c11990d5f' | '8b442c63-6525-4108-a0a7-429ceed0bffa' | '90150da8-0a33-4bf2-b933-512171514ab2' | '91184cfe-8aa7-4310-9be8-be02261d73f0' | '9684d346-8592-4f2a-a634-e6da8d35eeee' | 'aiblobs' | 'aitrees' | 'eb6e2336-9a84-465a-8b8d-c3241c109c11' | 'f0a31413-4fb9-4c3d-a41a-824fdafe36b3' | 'f1558d49-1c6f-4dec-9726-db5d44829c2c' | 'fisherman' | 'lotusmountain' | 'Galaxy' | 'astroid belt' | 'blackhole' | 'earth 1' | 'earth surface' | 'gods hand' | 'jupiter eye' | 'mars surface' | 'mars' | 'milky way 1' | 'moon surface' | 'neutron star' | 'planet and galaxy' | 'proxima' | 'saturn' | 'space' | 'supernova' | 'venus' | 'voyager' | 'Beach' | 'Cherry blossoms' | 'Cliff and beach' | 'Lake' | 'Open road' | 'Snow mountain' | 'Waterfall' | 'Waves' | 'deep ocean' | 'foggy mountain' | 'forest waterfall' | 'landscape' | 'misty' | 'mountain and clouds' | 'mountains and lake' | 'ocean cliffs' | 'river' | 'rocky beach' | 'scenic view' | 'shore' | 'stream' | 'angel' | 'buddha-png' | 'cherry blossom' | 'gates' | 'light 1' | 'light' | 'peaceful' | 'Astronaut' | 'ChatGPT Image Jul 30, 2025, 01_23_17 PM' | 'The valley' | 'aurora portal' | 'blue crystal' | 'borealis' | 'cave' | 'crystal cave' | 'crystal valley' | 'divinepath' | 'enchanted meditation' | 'enchanted' | 'fiery tree' | 'galaxy' | 'glowing beach' | 'glowing palm' | 'glowing rock' | 'glowing stream' | 'golden temple' | 'holymountain' | 'mystic forest' | 'mystic sky' | 'mystic volcano' | 'raining fire' | 'rivermonk' | 'spacecraft' | 'illustration' | 'illustration-beach' | 'illustration-forest' | 'illustration-10' | 'illustration-11' | 'illustration-12' | 'illustration-2' | 'illustration-3' | 'illustration-4' | 'illustration-5' | 'illustration-6' | 'illustration-8' | 'illustration-9' | 'illustration-view' | 'illustration-ocean' | 'rays' | 'shooting-star' | 'spark1' | 'spark3' | 'chatgpt-image-jul-21-2025-12-09-52-pm' | 'chatgpt-image-jun-25-2025-06-04-22-pm' | 'test-earth' | 'test1' | 'aura' | 'aura2' | 'aura3' | 'aura4' | 'aura5' | 'bluecircle-green' | 'bluecircle-white' | 'greenblob' | 'orangecircle-blue' | 'orangecircle-yellow' | 'orangecircle-yellowdot' | 'orangecircle' | 'orangedrops' | 'pinkcircle-white' | 'pinkcircle' | 'pinkdrops' | 'pinkredcircles' | 'purplecircle-blue' | 'purplecircle' | 'purplestrands' | 'whitecircle-green' | 'yellowcircle-green' | 'yellowcircle';

export interface ThemeConfig {
  name: string;
  displayName: string;
  backgroundImage?: string;
  thumbnailImage?: string; // New field for thumbnail preview
  headerGradient: string;
  buttonGradient: string;
  accentColor: string;
  isDefault?: boolean;
  isTransparent?: boolean;
  category: 'hidden' | 'space' | 'nature' | 'spiritual' | 'illustration' | 'beatific' | 'misc' | 'auras';
  customBackgroundStyle?: React.CSSProperties;
  s3Image?: S3ThemeImage; // S3 image data
}

const defaultTheme = 'orangedrops';

// Helper function to convert ThemeInfo to ThemeConfig
const convertThemeInfoToConfig = (themeInfo: ThemeInfo): ThemeConfig => {
  // Use the exact name from backend to ensure consistency
  const exactName = themeInfo.name;
  
  return {
    name: exactName,
    displayName: themeInfo.displayName,
    backgroundImage: themeInfo.hdUrl,
    thumbnailImage: themeInfo.thumbnailUrl,
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: themeInfo.category as any,
    s3Image: {
      thumbnailUrl: themeInfo.thumbnailUrl || '',
      hdUrl: themeInfo.hdUrl || '',
      name: exactName,
      category: themeInfo.category
    }
  };
};

// Helper function to create S3 theme configuration
const createS3Theme = (
  name: string, 
  displayName: string, 
  category: string, 
  filename: string,
  options: Partial<ThemeConfig> = {}
): ThemeConfig => {
  const s3Image = S3ThemeService.getThemeImageUrls(category, filename);
  
  return {
    name,
    displayName,
    backgroundImage: s3Image.hdUrl, // HD image for background
    thumbnailImage: s3Image.thumbnailUrl, // Thumbnail for UI preview
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: category as any,
    s3Image,
    ...options
  };
};

export const themes: Record<ThemeType, ThemeConfig> = {
  empty: {
    name: 'empty',
    displayName: 'Empty',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'hidden'
  },
  
  // SPACE THEMES - Based on exact backend names
  earth: createS3Theme('earth', 'Earth', 'space', 'earth.png'),
  nebula: createS3Theme('nebula', 'Nebula', 'space', 'nebula.jpg', { isTransparent: true }),
  moon: createS3Theme('moon', 'Moon', 'space', 'moon.jpg'),
  sun: createS3Theme('sun', 'Sun', 'space', 'sun.jpg'),
  Galaxy: createS3Theme('Galaxy', 'Galaxy', 'space', 'Galaxy.png'),
  'astroid belt': createS3Theme('astroid belt', 'Astroid Belt', 'space', 'astroid belt.png'),
  blackhole: createS3Theme('blackhole', 'Blackhole', 'space', 'blackhole.png'),
  'earth 1': createS3Theme('earth 1', 'Earth 1', 'space', 'earth 1.png'),
  'earth surface': createS3Theme('earth surface', 'Earth Surface', 'space', 'earth surface.png'),
  'gods hand': createS3Theme('gods hand', 'Gods Hand', 'space', 'gods hand.png'),
  'jupiter eye': createS3Theme('jupiter eye', 'Jupiter Eye', 'space', 'jupiter eye.png'),
  'mars surface': createS3Theme('mars surface', 'Mars Surface', 'space', 'mars surface.png'),
  mars: createS3Theme('mars', 'Mars', 'space', 'mars.png'),
  'milky way 1': createS3Theme('milky way 1', 'Milky Way 1', 'space', 'milky way 1.png'),
  'moon surface': createS3Theme('moon surface', 'Moon Surface', 'space', 'moon surface.png'),
  'neutron star': createS3Theme('neutron star', 'Neutron Star', 'space', 'neutron star.png'),
  'planet and galaxy': createS3Theme('planet and galaxy', 'Planet And Galaxy', 'space', 'planet and galaxy.png'),
  proxima: createS3Theme('proxima', 'Proxima', 'space', 'proxima.png'),
  saturn: createS3Theme('saturn', 'Saturn', 'space', 'saturn.png'),
  space: createS3Theme('space', 'Space', 'space', 'space.jpg'),
  supernova: createS3Theme('supernova', 'Supernova', 'space', 'supernova.png'),
  venus: createS3Theme('venus', 'Venus', 'space', 'venus.png'),
  voyager: createS3Theme('voyager', 'Voyager', 'space', 'voyager.png'),
  
  // NATURE THEMES - Based on exact backend names
  oceansun: createS3Theme('oceansun', 'Oceansun', 'nature', 'oceansun.jpg'),
  foresthires: createS3Theme('foresthires', 'Foresthires', 'nature', 'foresthires.jpeg'),
  Beach: createS3Theme('Beach', 'Beach', 'nature', 'Beach.png'),
  'Cherry blossoms': createS3Theme('Cherry blossoms', 'Cherry Blossoms', 'nature', 'Cherry blossoms.png'),
  'Cliff and beach': createS3Theme('Cliff and beach', 'Cliff And Beach', 'nature', 'Cliff and beach.png'),
  Lake: createS3Theme('Lake', 'Lake', 'nature', 'Lake.png'),
  'Open road': createS3Theme('Open road', 'Open Road', 'nature', 'Open road.png'),
  'Snow mountain': createS3Theme('Snow mountain', 'Snow Mountain', 'nature', 'Snow mountain.png'),
  Waterfall: createS3Theme('Waterfall', 'Waterfall', 'nature', 'Waterfall.png'),
  Waves: createS3Theme('Waves', 'Waves', 'nature', 'Waves.png'),
  'deep ocean': createS3Theme('deep ocean', 'Deep Ocean', 'nature', 'deep ocean.png'),
  'foggy mountain': createS3Theme('foggy mountain', 'Foggy Mountain', 'nature', 'foggy mountain.png'),
  'forest waterfall': createS3Theme('forest waterfall', 'Forest Waterfall', 'nature', 'forest waterfall.png'),
  landscape: createS3Theme('landscape', 'Landscape', 'nature', 'landscape.png'),
  misty: createS3Theme('misty', 'Misty', 'nature', 'misty.png'),
  'mountain and clouds': createS3Theme('mountain and clouds', 'Mountain And Clouds', 'nature', 'mountain and clouds.png'),
  'mountains and lake': createS3Theme('mountains and lake', 'Mountains And Lake', 'nature', 'mountains and lake.jpg'),
  nightdesert: createS3Theme('nightdesert', 'Nightdesert', 'nature', 'nightdesert.jpg'),
  'ocean cliffs': createS3Theme('ocean cliffs', 'Ocean Cliffs', 'nature', 'ocean cliffs.png'),
  river: createS3Theme('river', 'River', 'nature', 'river.png'),
  'rocky beach': createS3Theme('rocky beach', 'Rocky Beach', 'nature', 'rocky beach.png'),
  'scenic view': createS3Theme('scenic view', 'Scenic View', 'nature', 'scenic view.png'),
  shore: createS3Theme('shore', 'Shore', 'nature', 'shore.png'),
  stream: createS3Theme('stream', 'Stream', 'nature', 'stream.png'),
  sunsetbeach: createS3Theme('sunsetbeach', 'Sunsetbeach', 'nature', 'sunsetbeach.jpg'),
  
  // SPIRITUAL THEMES - Based on exact backend names
  ayahuasca: createS3Theme('ayahuasca', 'Ayahuasca', 'spiritual', 'ayahuasca.jpg'),
  buddha: createS3Theme('buddha', 'Buddha', 'spiritual', 'buddha.jpg'),
  tibetan: createS3Theme('tibetan', 'Tibetan', 'spiritual', 'tibetan.jpeg'),
  heaven: createS3Theme('heaven', 'Heaven', 'spiritual', 'heaven.jpg', {
    customBackgroundStyle: { filter: 'brightness(0.7)' }
  }),
  'sistine-chapel': createS3Theme('sistine-chapel', 'Sistine Chapel', 'spiritual', 'sistine-chapel.jpg'),
  angel: createS3Theme('angel', 'Angel', 'spiritual', 'angel.png'),
  'buddha-png': createS3Theme('buddha-png', 'Buddha PNG', 'spiritual', 'buddha.png'),
  'cherry blossom': createS3Theme('cherry blossom', 'Cherry Blossom', 'spiritual', 'cherry blossom.png'),
  gates: createS3Theme('gates', 'Gates', 'spiritual', 'gates.png'),
  'light 1': createS3Theme('light 1', 'Light 1', 'spiritual', 'light 1.png'),
  light: createS3Theme('light', 'Light', 'spiritual', 'light.png'),
  peaceful: createS3Theme('peaceful', 'Peaceful', 'spiritual', 'peaceful.png'),
  
  // ILLUSTRATION THEMES - Based on actual S3 data (note: category is "illustration" not "illustrations")
  suncartoon: createS3Theme('suncartoon', 'Sun Cartoon', 'illustration', 'suncartoon.png'),
  illustration: createS3Theme('illustration', 'Illustration', 'illustration', 'Illustration.png'),
  'illustration-beach': createS3Theme('illustration-beach', 'Beach', 'illustration', 'beach.jpg'),
  'illustration-forest': createS3Theme('illustration-forest', 'Forest', 'illustration', 'forest.jpg'),
  'illustration-10': createS3Theme('illustration-10', 'Illustration 10', 'illustration', 'illustration 10.png'),
  'illustration-11': createS3Theme('illustration-11', 'Illustration 11', 'illustration', 'illustration 11.png'),
  'illustration-12': createS3Theme('illustration-12', 'Illustration 12', 'illustration', 'illustration 12.png'),
  'illustration-2': createS3Theme('illustration-2', 'Illustration 2', 'illustration', 'illustration 2.png'),
  'illustration-3': createS3Theme('illustration-3', 'Illustration 3', 'illustration', 'illustration 3.png'),
  'illustration-4': createS3Theme('illustration-4', 'Illustration 4', 'illustration', 'illustration 4.png'),
  'illustration-5': createS3Theme('illustration-5', 'Illustration 5', 'illustration', 'illustration 5.png'),
  'illustration-6': createS3Theme('illustration-6', 'Illustration 6', 'illustration', 'illustration 6.png'),
  'illustration-8': createS3Theme('illustration-8', 'Illustration 8', 'illustration', 'illustration 8.png'),
  'illustration-9': createS3Theme('illustration-9', 'Illustration 9', 'illustration', 'illustration 9.png'),
  'illustration-view': createS3Theme('illustration-view', 'Illustration View', 'illustration', 'illustration view.png'),
  'illustration-ocean': createS3Theme('illustration-ocean', 'Ocean', 'illustration', 'ocean.jpg'),
  rays: createS3Theme('rays', 'Rays', 'illustration', 'rays.png'),
  'shooting-star': createS3Theme('shooting-star', 'Shooting Star', 'illustration', 'shooting star.png'),
  
  // BEATIFIC THEMES - Based on exact backend names
  milkyway: createS3Theme('milkyway', 'Milky Way', 'space', 'milkyway.jpg'),
  Astronaut: createS3Theme('Astronaut', 'Astronaut', 'beatific', 'Astronaut.png'),
  'ChatGPT Image Jul 30, 2025, 01_23_17 PM': createS3Theme('ChatGPT Image Jul 30, 2025, 01_23_17 PM', 'ChatGPT Image Jul 30, 2025, 01_23_17 PM', 'beatific', 'ChatGPT Image Jul 30, 2025, 01_23_17 PM.png'),
  'The valley': createS3Theme('The valley', 'The Valley', 'beatific', 'The valley.png'),
  'aurora portal': createS3Theme('aurora portal', 'Aurora Portal', 'beatific', 'aurora portal.png'),
  'blue crystal': createS3Theme('blue crystal', 'Blue Crystal', 'beatific', 'blue crystal.png'),
  borealis: createS3Theme('borealis', 'Borealis', 'beatific', 'borealis.jpeg'),
  cave: createS3Theme('cave', 'Cave', 'beatific', 'cave.png'),
  'crystal cave': createS3Theme('crystal cave', 'Crystal Cave', 'beatific', 'crystal cave.png'),
  'crystal valley': createS3Theme('crystal valley', 'Crystal Valley', 'beatific', 'crystal valley.png'),
  divinepath: createS3Theme('divinepath', 'Divinepath', 'beatific', 'divinepath.jpeg'),
  'enchanted meditation': createS3Theme('enchanted meditation', 'Enchanted Meditation', 'beatific', 'enchanted meditation.png'),
  enchanted: createS3Theme('enchanted', 'Enchanted', 'beatific', 'enchanted.png'),
  'fiery tree': createS3Theme('fiery tree', 'Fiery Tree', 'beatific', 'fiery tree.png'),
  galaxy: createS3Theme('galaxy', 'Galaxy', 'beatific', 'galaxy.jpeg'),
  'glowing beach': createS3Theme('glowing beach', 'Glowing Beach', 'beatific', 'glowing beach.png'),
  'glowing palm': createS3Theme('glowing palm', 'Glowing Palm', 'beatific', 'glowing palm.png'),
  'glowing rock': createS3Theme('glowing rock', 'Glowing Rock', 'beatific', 'glowing rock.png'),
  'glowing stream': createS3Theme('glowing stream', 'Glowing Stream', 'beatific', 'glowing stream.png'),
  'golden temple': createS3Theme('golden temple', 'Golden Temple', 'beatific', 'golden temple.png'),
  holymountain: createS3Theme('holymountain', 'Holymountain', 'beatific', 'holymountain.jpeg'),
  'mystic forest': createS3Theme('mystic forest', 'Mystic Forest', 'beatific', 'mystic forest.png'),
  'mystic sky': createS3Theme('mystic sky', 'Mystic Sky', 'beatific', 'mystic sky.png'),
  'mystic volcano': createS3Theme('mystic volcano', 'Mystic Volcano', 'beatific', 'mystic volcano.png'),
  'raining fire': createS3Theme('raining fire', 'Raining Fire', 'beatific', 'raining fire.png'),
  rivermonk: createS3Theme('rivermonk', 'Rivermonk', 'beatific', 'rivermonk.jpeg'),
  spacecraft: createS3Theme('spacecraft', 'Spacecraft', 'beatific', 'spacecraft.png'),
  
  // MISC THEMES - Based on exact backend names
  '06547a77-a041-4daf-a3a3-d6ef9ba20d09': createS3Theme('06547a77-a041-4daf-a3a3-d6ef9ba20d09', '06547a77 A041 4daf A3a3 D6ef9ba20d09', 'misc', '06547a77-a041-4daf-a3a3-d6ef9ba20d09.jpeg'),
  '2b50c1b9-6c30-4d75-b2a8-1f7aa362d7fd': createS3Theme('2b50c1b9-6c30-4d75-b2a8-1f7aa362d7fd', '2b50c1b9 6c30 4d75 B2a8 1f7aa362d7fd', 'misc', '2b50c1b9-6c30-4d75-b2a8-1f7aa362d7fd.jpeg'),
  '2eb7c9a3-61de-4dca-b503-06b5d0d9bb54': createS3Theme('2eb7c9a3-61de-4dca-b503-06b5d0d9bb54', '2eb7c9a3 61de 4dca B503 06b5d0d9bb54', 'misc', '2eb7c9a3-61de-4dca-b503-06b5d0d9bb54.jpeg'),
  '42a2c881-afc8-49bd-99bd-58b3da62dcb5': createS3Theme('42a2c881-afc8-49bd-99bd-58b3da62dcb5', '42a2c881 Afc8 49bd 99bd 58b3da62dcb5', 'misc', '42a2c881-afc8-49bd-99bd-58b3da62dcb5.jpeg'),
  '45ea5c46-9bc0-4eaa-9e70-d4099ca892c7': createS3Theme('45ea5c46-9bc0-4eaa-9e70-d4099ca892c7', '45ea5c46 9bc0 4eaa 9e70 D4099ca892c7', 'misc', '45ea5c46-9bc0-4eaa-9e70-d4099ca892c7.jpeg'),
  '50a28a5b-4a88-468e-91a2-8ec0ed97a5ee': createS3Theme('50a28a5b-4a88-468e-91a2-8ec0ed97a5ee', '50a28a5b 4a88 468e 91a2 8ec0ed97a5ee', 'misc', '50a28a5b-4a88-468e-91a2-8ec0ed97a5ee.jpeg'),
  '58bee624-5769-4f26-84b9-10807c84b246': createS3Theme('58bee624-5769-4f26-84b9-10807c84b246', '58bee624 5769 4f26 84b9 10807c84b246', 'misc', '58bee624-5769-4f26-84b9-10807c84b246.jpeg'),
  '6cd09f9b-4bf7-40f3-abb0-2d1c11990d5f': createS3Theme('6cd09f9b-4bf7-40f3-abb0-2d1c11990d5f', '6cd09f9b 4bf7 40f3 Abb0 2d1c11990d5f', 'misc', '6cd09f9b-4bf7-40f3-abb0-2d1c11990d5f.jpeg'),
  '8b442c63-6525-4108-a0a7-429ceed0bffa': createS3Theme('8b442c63-6525-4108-a0a7-429ceed0bffa', '8b442c63 6525 4108 A0a7 429ceed0bffa', 'misc', '8b442c63-6525-4108-a0a7-429ceed0bffa.jpeg'),
  '90150da8-0a33-4bf2-b933-512171514ab2': createS3Theme('90150da8-0a33-4bf2-b933-512171514ab2', '90150da8 0a33 4bf2 B933 512171514ab2', 'misc', '90150da8-0a33-4bf2-b933-512171514ab2.jpeg'),
  '91184cfe-8aa7-4310-9be8-be02261d73f0': createS3Theme('91184cfe-8aa7-4310-9be8-be02261d73f0', '91184cfe 8aa7 4310 9be8 Be02261d73f0', 'misc', '91184cfe-8aa7-4310-9be8-be02261d73f0.jpeg'),
  '9684d346-8592-4f2a-a634-e6da8d35eeee': createS3Theme('9684d346-8592-4f2a-a634-e6da8d35eeee', '9684d346 8592 4f2a A634 E6da8d35eeee', 'misc', '9684d346-8592-4f2a-a634-e6da8d35eeee.jpeg'),
  aiblobs: createS3Theme('aiblobs', 'Aiblobs', 'misc', 'aiblobs.png'),
  aitrees: createS3Theme('aitrees', 'Aitrees', 'misc', 'aitrees.png'),
  'eb6e2336-9a84-465a-8b8d-c3241c109c11': createS3Theme('eb6e2336-9a84-465a-8b8d-c3241c109c11', 'Eb6e2336 9a84 465a 8b8d C3241c109c11', 'misc', 'eb6e2336-9a84-465a-8b8d-c3241c109c11.jpeg'),
  'f0a31413-4fb9-4c3d-a41a-824fdafe36b3': createS3Theme('f0a31413-4fb9-4c3d-a41a-824fdafe36b3', 'F0a31413 4fb9 4c3d A41a 824fdafe36b3', 'misc', 'f0a31413-4fb9-4c3d-a41a-824fdafe36b3.jpeg'),
  'f1558d49-1c6f-4dec-9726-db5d44829c2c': createS3Theme('f1558d49-1c6f-4dec-9726-db5d44829c2c', 'F1558d49 1c6f 4dec 9726 Db5d44829c2c', 'misc', 'f1558d49-1c6f-4dec-9726-db5d44829c2c.jpeg'),
  fisherman: createS3Theme('fisherman', 'Fisherman', 'misc', 'fisherman.jpeg'),
  lotusmountain: createS3Theme('lotusmountain', 'Lotusmountain', 'misc', 'lotusmountain.jpeg'),
  
  // AURAS THEMES - Based on actual backend API data (23 themes total)
  aura: createS3Theme('aura', 'Aura', 'auras', 'aura.jpeg'),
  aura2: createS3Theme('aura2', 'Aura2', 'auras', 'aura2.jpeg'),
  aura3: createS3Theme('aura3', 'Aura3', 'auras', 'aura3.jpeg'),
  aura4: createS3Theme('aura4', 'Aura4', 'auras', 'aura4.jpeg'),
  aura5: createS3Theme('aura5', 'Aura5', 'auras', 'aura5.jpeg'),
  'bluecircle-green': createS3Theme('bluecircle-green', 'Bluecircle Green', 'auras', 'bluecircle-green.jpeg'),
  'bluecircle-white': createS3Theme('bluecircle-white', 'Bluecircle White', 'auras', 'bluecircle-white.jpeg'),
  greenblob: createS3Theme('greenblob', 'Greenblob', 'auras', 'greenblob.jpeg'),
  'orangecircle-blue': createS3Theme('orangecircle-blue', 'Orangecircle Blue', 'auras', 'orangecircle-blue.jpeg'),
  'orangecircle-yellow': createS3Theme('orangecircle-yellow', 'Orangecircle Yellow', 'auras', 'orangecircle-yellow.jpeg'),
  'orangecircle-yellowdot': createS3Theme('orangecircle-yellowdot', 'Orangecircle Yellowdot', 'auras', 'orangecircle-yellowdot.jpeg'),
  orangecircle: createS3Theme('orangecircle', 'Orangecircle', 'auras', 'orangecircle.jpeg'),
  orangedrops: createS3Theme('orangedrops', 'Orangedrops', 'auras', 'orangedrops.jpeg', { isDefault: true }),
  'pinkcircle-white': createS3Theme('pinkcircle-white', 'Pinkcircle White', 'auras', 'pinkcircle-white.jpeg'),
  pinkcircle: createS3Theme('pinkcircle', 'Pinkcircle', 'auras', 'pinkcircle.jpeg'),
  pinkdrops: createS3Theme('pinkdrops', 'Pinkdrops', 'auras', 'pinkdrops.jpeg'),
  pinkredcircles: createS3Theme('pinkredcircles', 'Pinkredcircles', 'auras', 'pinkredcircles.jpeg'),
  'purplecircle-blue': createS3Theme('purplecircle-blue', 'Purplecircle Blue', 'auras', 'purplecircle-blue.jpeg'),
  purplecircle: createS3Theme('purplecircle', 'Purplecircle', 'auras', 'purplecircle.jpeg'),
  purplestrands: createS3Theme('purplestrands', 'Purplestrands', 'auras', 'purplestrands.jpeg'),
  'whitecircle-green': createS3Theme('whitecircle-green', 'Whitecircle Green', 'auras', 'whitecircle-green.jpeg'),
  'yellowcircle-green': createS3Theme('yellowcircle-green', 'Yellowcircle Green', 'auras', 'yellowcircle-green.jpeg'),
  yellowcircle: createS3Theme('yellowcircle', 'Yellowcircle', 'auras', 'yellowcircle.jpeg'),
  
  // Legacy themes (keeping for backward compatibility)
  spark1: createS3Theme('spark1', 'Spark1', 'space', 'Spark1.png'),
  spark3: createS3Theme('spark3', 'Spark3', 'space', 'Spark3.png'),
  'chatgpt-image-jul-21-2025-12-09-52-pm': createS3Theme('chatgpt-image-jul-21-2025-12-09-52-pm', 'ChatGPT Image Jul 21, 2025, 12_09_52 PM', 'space', 'ChatGPT Image Jul 21, 2025, 12_09_52 PM.png'),
  'chatgpt-image-jun-25-2025-06-04-22-pm': createS3Theme('chatgpt-image-jun-25-2025-06-04-22-pm', 'ChatGPT Image Jun 25, 2025, 06_04_22 PM', 'space', 'ChatGPT Image Jun 25, 2025, 06_04_22 PM.png'),
  'test-earth': createS3Theme('test-earth', 'Test Earth', 'space', 'test-earth.png'),
  test1: createS3Theme('test1', 'Test1', 'space', 'test1.png')
};

// Theme categories - Updated with correct spellings and mappings
export const themeCategories = {
  space: {
    name: 'Space',
    icon: '🌌',
    themes: ['earth', 'nebula', 'milkyway', 'moon', 'sun', 'Galaxy', 'astroid belt', 'blackhole', 'earth 1', 'earth surface', 'gods hand', 'jupiter eye', 'mars surface', 'mars', 'milky way 1', 'moon surface', 'neutron star', 'planet and galaxy', 'proxima', 'saturn', 'space', 'supernova', 'venus', 'voyager'] as ThemeType[]
  },
  nature: {
    name: 'Nature',
    icon: '🌿',
    themes: ['oceansun', 'foresthires', 'Beach', 'Cherry blossoms', 'Cliff and beach', 'Lake', 'Open road', 'Snow mountain', 'Waterfall', 'Waves', 'deep ocean', 'foggy mountain', 'forest waterfall', 'landscape', 'misty', 'mountain and clouds', 'mountains and lake', 'nightdesert', 'ocean cliffs', 'river', 'rocky beach', 'scenic view', 'shore', 'stream', 'sunsetbeach'] as ThemeType[]
  },
  spiritual: {
    name: 'Spiritual',
    icon: '✨',
    themes: ['ayahuasca', 'buddha', 'tibetan', 'heaven', 'sistine-chapel', 'angel', 'buddha-png', 'cherry blossom', 'gates', 'light 1', 'light', 'peaceful'] as ThemeType[]
  },
  illustration: {
    name: 'Illustrations',
    icon: '🎨',
    themes: ['suncartoon', 'illustration', 'illustration-beach', 'illustration-forest', 'illustration-10', 'illustration-11', 'illustration-12', 'illustration-2', 'illustration-3', 'illustration-4', 'illustration-5', 'illustration-6', 'illustration-8', 'illustration-9', 'illustration-view', 'illustration-ocean', 'rays', 'shooting-star'] as ThemeType[]
  },
  beatific: {
    name: 'Beatific',
    icon: '🕊️',
    themes: ['rivermonk', 'borealis', 'holymountain', 'divinepath', 'galaxy', 'Astronaut', 'ChatGPT Image Jul 30, 2025, 01_23_17 PM', 'The valley', 'aurora portal', 'blue crystal', 'cave', 'crystal cave', 'crystal valley', 'enchanted meditation', 'enchanted', 'fiery tree', 'glowing beach', 'glowing palm', 'glowing rock', 'glowing stream', 'golden temple', 'mystic forest', 'mystic sky', 'mystic volcano', 'raining fire', 'spacecraft'] as ThemeType[]
  },
  misc: {
    name: 'Misc',
    icon: '🎲',
    themes: ['06547a77-a041-4daf-a3a3-d6ef9ba20d09', '2b50c1b9-6c30-4d75-b2a8-1f7aa362d7fd', '2eb7c9a3-61de-4dca-b503-06b5d0d9bb54', '42a2c881-afc8-49bd-99bd-58b3da62dcb5', '45ea5c46-9bc0-4eaa-9e70-d4099ca892c7', '50a28a5b-4a88-468e-91a2-8ec0ed97a5ee', '58bee624-5769-4f26-84b9-10807c84b246', '6cd09f9b-4bf7-40f3-abb0-2d1c11990d5f', '8b442c63-6525-4108-a0a7-429ceed0bffa', '90150da8-0a33-4bf2-b933-512171514ab2', '91184cfe-8aa7-4310-9be8-be02261d73f0', '9684d346-8592-4f2a-a634-e6da8d35eeee', 'aiblobs', 'aitrees', 'eb6e2336-9a84-465a-8b8d-c3241c109c11', 'f0a31413-4fb9-4c3d-a41a-824fdafe36b3', 'f1558d49-1c6f-4dec-9726-db5d44829c2c', 'fisherman', 'lotusmountain'] as ThemeType[]
  },
  auras: {
    name: 'Auras',
    icon: '✨',
    themes: ['aura', 'aura2', 'aura3', 'aura4', 'aura5', 'bluecircle-green', 'bluecircle-white', 'greenblob', 'orangecircle-blue', 'orangecircle-yellow', 'orangecircle-yellowdot', 'orangecircle', 'orangedrops', 'pinkcircle-white', 'pinkcircle', 'pinkdrops', 'pinkredcircles', 'purplecircle-blue', 'purplecircle', 'purplestrands', 'whitecircle-green', 'yellowcircle-green', 'yellowcircle'] as ThemeType[]
  }
};

type CategoryName = 'Space' | 'Nature' | 'Illustrations' | 'Spiritual' | 'Beatific' | 'Misc' | 'Auras';
export type { CategoryName };

// Global theme state and listeners
let currentThemeState: ThemeType = 'empty';
const themeListeners: Set<() => void> = new Set();

const notifyThemeChange = () => {
  themeListeners.forEach(listener => listener());
};

export const useTheme = () => {
  const [currentTheme, setCurrentTheme] = useState<ThemeType>(currentThemeState);
  const [dynamicThemes, setDynamicThemes] = useState<Record<string, ThemeConfig>>({});
  const [dynamicCategories, setDynamicCategories] = useState<Record<string, { name: string; icon: string; themes: string[] }>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Dynamic theme loading - automatically picks up new themes from S3
  useEffect(() => {
    const loadDynamicThemes = async () => {
      try {
        setIsLoading(true);
        console.log('🔍 Loading dynamic themes from S3...');
        
        const discoveredThemes = await ThemeDiscoveryService.discoverAllCategories();
        
        console.log('🔍 Raw API response:', discoveredThemes);
        console.log('🔍 Space themes from API:', discoveredThemes.space?.themes?.length || 0);
        
        // Convert discovered themes to our format
        const newThemes: Record<string, ThemeConfig> = {};
        const newCategories: Record<string, { name: string; icon: string; themes: string[] }> = {};
        
        const categoryIcons = {
          space: '🌌',
          nature: '🌿', 
          spiritual: '✨',
          illustration: '🎨',
          beatific: '🕊️',
          misc: '🎲',
          auras: '✨'
        };
        
        for (const [category, response] of Object.entries(discoveredThemes)) {
          const categoryThemes: string[] = [];
          
          for (const themeInfo of response.themes) {
            // Use exact name from backend to ensure consistency
            const exactName = themeInfo.name;
            const themeConfig = convertThemeInfoToConfig(themeInfo);
            
            // Only add if this exact name doesn't already exist in static themes
            if (!themes[exactName as keyof typeof themes]) {
              newThemes[exactName as ThemeType] = themeConfig;
              categoryThemes.push(exactName);
              console.log(`🔍 Added dynamic theme: "${exactName}" for category "${category}"`);
            } else {
              console.log(`🔍 Skipped duplicate theme: "${exactName}" (already exists in static themes)`);
            }
          }
          
          newCategories[category] = {
            name: category.charAt(0).toUpperCase() + category.slice(1),
            icon: categoryIcons[category as keyof typeof categoryIcons] || '🎨',
            themes: categoryThemes
          };
        }
        
        setDynamicThemes(newThemes);
        setDynamicCategories(newCategories);
        
        console.log(`✅ Loaded ${Object.keys(newThemes).length} dynamic themes from S3`);
        console.log('📊 Themes by category:', Object.entries(newCategories).map(([cat, data]) => `${cat}: ${data.themes.length}`));
        
        // Debug: List ALL space themes found
        const spaceThemes = Object.keys(newThemes).filter(key => newThemes[key].category === 'space');
        console.log('🔍 ALL space themes found:', spaceThemes);
        console.log('🔍 Space themes count:', spaceThemes.length);
        
        // Debug: Check if "bomb" theme is in the dynamic themes
        if (newThemes['bomb']) {
          console.log('🎯 Found "bomb" theme in dynamic themes:', newThemes['bomb']);
        } else {
          console.log('❌ "bomb" theme NOT found in dynamic themes');
        }
        
      } catch (error) {
        console.error('❌ Failed to load dynamic themes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadDynamicThemes();
  }, []);

  useEffect(() => {
    // Load theme from storage after dynamic themes are loaded
    if (!isLoading) { // Only load from storage after dynamic themes are loaded
      chrome.storage.sync.get(['selectedTheme'], (result) => {
        if (result.selectedTheme) {
          // Check both static and dynamic themes
          const themeExists = themes[result.selectedTheme as keyof typeof themes] || dynamicThemes[result.selectedTheme];
          if (themeExists) {
            currentThemeState = result.selectedTheme as ThemeType;
            setCurrentTheme(result.selectedTheme as ThemeType);
          } else {
            console.warn('🎨 Stored theme not found, falling back to default:', result.selectedTheme);
            // Set default theme if stored theme doesn't exist
            currentThemeState = defaultTheme;
            setCurrentTheme(defaultTheme);
          }
        } else {
          // Set default theme if none is stored
          currentThemeState = defaultTheme;
          setCurrentTheme(defaultTheme);
        }
      });
    }

    // Add Chrome storage listener for theme changes
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.selectedTheme && changes.selectedTheme.newValue) {
        const newTheme = changes.selectedTheme.newValue as ThemeType;
        console.log('🎨 Storage theme change detected:', newTheme);
        // Check both static and dynamic themes
        const themeExists = themes[newTheme as keyof typeof themes] || dynamicThemes[newTheme];
        if (themeExists) {
          currentThemeState = newTheme;
          setCurrentTheme(newTheme);
          notifyThemeChange();
        } else {
          console.warn('🎨 Theme not found in either static or dynamic themes:', newTheme);
        }
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);

    // Add listener for theme changes
    const listener = () => {
      setCurrentTheme(currentThemeState);
    };
    themeListeners.add(listener);

    return () => {
      themeListeners.delete(listener);
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, [isLoading, dynamicThemes]); // Re-run when loading state or dynamic themes change

  const changeTheme = useCallback((theme: ThemeType) => {
    console.log('🎨 changeTheme called with:', theme);
    console.log('🎨 Theme exists in static themes:', !!themes[theme]);
    console.log('🎨 Theme exists in dynamic themes:', !!dynamicThemes[theme]);
    console.log('🎨 Current theme state:', currentThemeState);
    
    // Check if theme exists in either static or dynamic themes
    const themeExists = themes[theme] || dynamicThemes[theme];
    
    if (themeExists && theme !== currentThemeState) {
      console.log('🎨 Theme changing from', currentThemeState, 'to', theme);
      currentThemeState = theme;
      setCurrentTheme(theme);
      // Save theme to storage
      chrome.storage.sync.set({ selectedTheme: theme });
      // Notify all listeners
      notifyThemeChange();
    } else {
      console.log('🎨 Theme change blocked:', {
        themeExists,
        isDifferent: theme !== currentThemeState
      });
    }
  }, [currentThemeState, dynamicThemes]);

  const getCurrentTheme = useCallback(() => {
    // Check both static and dynamic themes
    const staticTheme = themes[currentTheme];
    const dynamicTheme = dynamicThemes[currentTheme];
    
    if (staticTheme) {
      return staticTheme;
    } else if (dynamicTheme) {
      return dynamicTheme;
    } else {
      console.error('🎨 Theme not found:', currentTheme);
      console.error('🎨 Available static themes:', Object.keys(themes));
      console.error('🎨 Available dynamic themes:', Object.keys(dynamicThemes));
      // Return a fallback theme to prevent crashes
      const themeKeys = Object.keys(themes) as ThemeType[];
      return themes['earth'] || themes['orangedrops'] || themes[themeKeys[0]];
    }
  }, [currentTheme, dynamicThemes]);

  const getThemeColor = useCallback((colorType: 'primary' | 'secondary' = 'primary') => {
    const colorMap = {
      indigo: { primary: '#6366f1', secondary: '#8b5cf6' },
      blue: { primary: '#3b82f6', secondary: '#06b6d4' },
      emerald: { primary: '#10b981', secondary: '#14b8a6' },
      purple: { primary: '#8b5cf6', secondary: '#6366f1' },
      cyan: { primary: '#06b6d4', secondary: '#3b82f6' },
      green: { primary: '#22c55e', secondary: '#10b981' },
      gray: { primary: '#7b7585', secondary: '#6b7280' },
      rose: { primary: '#dfddca', secondary: '#fda4af' }
    };
    
    const theme = getCurrentTheme();
    return colorMap[theme.accentColor as keyof typeof colorMap]?.[colorType] || colorMap.indigo[colorType];
  }, [getCurrentTheme]);

  // Function to get theme image with fallback
  const getThemeImage = useCallback(async (themeName: ThemeType, useThumbnail = false): Promise<string> => {
    // Check both static and dynamic themes
    const theme = themes[themeName] || dynamicThemes[themeName];
    if (!theme) return '';

    // If theme has S3 image data, try S3 first
    if (theme.s3Image) {
      const s3Url = useThumbnail ? theme.s3Image.thumbnailUrl : theme.s3Image.hdUrl;
      
      try {
        const exists = await S3ThemeService.checkImageExists(s3Url);
        if (exists) {
          return s3Url;
        }
      } catch (error) {
        console.warn(`Failed to check S3 image: ${s3Url}`, error);
      }
    }

    // Fallback to local image
    if (useThumbnail && theme.thumbnailImage) {
      return theme.thumbnailImage;
    }
    
    return theme.backgroundImage || '';
  }, [themes, dynamicThemes]);

  // Function to get current theme image with fallback
  const getCurrentThemeImage = useCallback(async (useThumbnail = false): Promise<string> => {
    return getThemeImage(currentTheme, useThumbnail);
  }, [currentTheme, getThemeImage]);

  // Use dynamic themes only if they are properly categorized and complete
  // For now, always use static themes to ensure reliability
  const activeThemes = themes; // Always use static themes for now
  const activeCategories = themeCategories; // Always use static categories for now

  return {
    currentTheme,
    changeTheme,
    getCurrentTheme,
    getThemeColor,
    getThemeImage,
    getCurrentThemeImage,
    themes: activeThemes, // Use dynamic themes when available
    dynamicThemes,
    dynamicCategories, // Pass the actual dynamic categories
    isLoading
  };
}; 