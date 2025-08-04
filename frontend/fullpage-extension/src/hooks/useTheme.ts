import { useState, useEffect, useCallback } from 'react';
import { S3ThemeService, S3ThemeImage } from '../services/S3ThemeService';
import { ThemeDiscoveryService, ThemeInfo } from '../services/ThemeDiscoveryService';

export type ThemeType = 'empty' | 'earth' | 'nebula' | 'oceansun' | 'foresthires' | 'mountain-snow' | 'mountain-foggy' | 'mountain-clouds' | 'mountains-lake' | 'nightmountain' | 'nightdesert' | 'ayahuasca' | 'buddha' | 'tibetan' | 'suncartoon' | 'milkyway' | 'sunsetbeach' | 'moon' | 'sun' | 'heaven' | 'sistine-chapel' | 'beatific-rivermonk' | 'beatific-borealis' | 'beatific-holymountain' | 'beatific-divinepath' | 'beatific-galaxy' | 'misc-guid1' | 'misc-guid2' | 'misc-guid3' | 'misc-guid4' | 'misc-guid5' | 'misc-guid6' | 'misc-guid7' | 'misc-guid8' | 'misc-guid9' | 'misc-guid10' | 'misc-guid11' | 'misc-guid12' | 'misc-guid13' | 'misc-guid14' | 'misc-guid15' | 'misc-guid16' | 'misc-guid17' | 'misc-guid18' | 'misc-guid19' | 'aura-orange-circle' | 'aura-pink-red-circles' | 'aura-orange-yellow' | 'aura-blue-white' | 'aura-orange-yellow-dot' | 'aura-purple-blue' | 'aura-blue-green' | 'aura-purple-strands' | 'aura-green-blob' | 'aura-pink-white' | 'aura-yellow-circle' | 'aura-purple-circle' | 'aura-yellow-green' | 'aura-orange-blue' | 'aura-white-green' | 'aura-pink-drops' | 'aura-pink-circle' | 'aura-orange-drops' | 'aura-aura' | 'aura-aura2' | 'aura-aura3' | 'aura-aura4' | 'aura-aura5' | 'galaxy' | 'astroid-belt' | 'blackhole' | 'earth-1' | 'earth-surface' | 'gods-hand' | 'jupiter-eye' | 'mars-surface' | 'mars' | 'milky-way-1' | 'moon-surface' | 'neutron-star' | 'planet-galaxy' | 'proxima' | 'saturn' | 'space' | 'supernova' | 'venus' | 'voyager' | 'beach' | 'cherry-blossoms' | 'cliff-beach' | 'lake' | 'open-road' | 'snow-mountain' | 'waterfall' | 'waves' | 'deep-ocean' | 'foggy-mountain' | 'forest-waterfall' | 'landscape' | 'misty' | 'ocean-cliffs' | 'river' | 'rocky-beach' | 'scenic-view' | 'shore' | 'stream' | 'angel' | 'buddha-png' | 'cherry-blossom' | 'gates' | 'light-1' | 'light' | 'peaceful' | 'astronaut' | 'chatgpt-image' | 'valley' | 'aurora-portal' | 'blue-crystal' | 'cave' | 'crystal-cave' | 'crystal-valley' | 'enchanted-meditation' | 'enchanted' | 'fiery-tree' | 'glowing-beach' | 'glowing-palm' | 'glowing-rock' | 'glowing-stream' | 'golden-temple' | 'mystic-forest' | 'mystic-sky' | 'mystic-volcano' | 'raining-fire' | 'spacecraft' | 'illustration' | 'illustration-beach' | 'illustration-forest' | 'illustration-10' | 'illustration-11' | 'illustration-12' | 'illustration-2' | 'illustration-3' | 'illustration-4' | 'illustration-5' | 'illustration-6' | 'illustration-8' | 'illustration-9' | 'illustration-view' | 'illustration-ocean' | 'rays' | 'shooting-star' | 'spark1' | 'spark3' | 'chatgpt-image-jul-21-2025-12-09-52-pm' | 'chatgpt-image-jun-25-2025-06-04-22-pm' | 'test-earth' | 'test1' | 'aura' | 'aura2' | 'aura3' | 'aura4' | 'aura5' | 'bluecircle-green' | 'bluecircle-white' | 'greenblob' | 'orangecircle-blue' | 'orangecircle-yellow' | 'orangecircle-yellowdot' | 'orangecircle' | 'orangedrops' | 'pinkcircle-white' | 'pinkcircle' | 'pinkdrops' | 'pinkredcircles' | 'purplecircle-blue' | 'purplecircle' | 'purplestrands' | 'whitecircle-green' | 'yellowcircle-green' | 'yellowcircle';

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
  category: 'hidden' | 'space' | 'nature' | 'spiritual' | 'illustration' | 'beatific' | 'misc' | 'aura';
  customBackgroundStyle?: React.CSSProperties;
  s3Image?: S3ThemeImage; // S3 image data
}

const defaultTheme = 'beatific-rivermonk';

// Helper function to convert ThemeInfo to ThemeConfig
const convertThemeInfoToConfig = (themeInfo: ThemeInfo): ThemeConfig => {
  return {
    name: themeInfo.name,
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
      name: themeInfo.name,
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
  earth: createS3Theme('earth', 'Earth', 'space', 'earth.png'),
  nebula: createS3Theme('nebula', 'Nebula', 'space', 'nebula.jpg', { isTransparent: true }),
  moon: createS3Theme('moon', 'Moon', 'space', 'moon.jpg'),
  sun: createS3Theme('sun', 'Sun', 'space', 'sun.jpg'),
  galaxy: createS3Theme('galaxy', 'Galaxy', 'space', 'Galaxy.png'),
  'astroid-belt': createS3Theme('astroid-belt', 'Asteroid Belt', 'space', 'astroid belt.png'),
  blackhole: createS3Theme('blackhole', 'Black Hole', 'space', 'blackhole.png'),
  bomb: createS3Theme('bomb', 'Bomb', 'space', 'bomb.png'),
  'earth-1': createS3Theme('earth-1', 'Earth 1', 'space', 'earth 1.png'),
  'earth-surface': createS3Theme('earth-surface', 'Earth Surface', 'space', 'earth surface.png'),
  'gods-hand': createS3Theme('gods-hand', 'Gods Hand', 'space', 'gods hand.png'),
  'jupiter-eye': createS3Theme('jupiter-eye', 'Jupiter Eye', 'space', 'jupiter eye.png'),
  'mars-surface': createS3Theme('mars-surface', 'Mars Surface', 'space', 'mars surface.png'),
  mars: createS3Theme('mars', 'Mars', 'space', 'mars.png'),
  'milky-way-1': createS3Theme('milky-way-1', 'Milky Way 1', 'space', 'milky way 1.png'),
  'moon-surface': createS3Theme('moon-surface', 'Moon Surface', 'space', 'moon surface.png'),
  'neutron-star': createS3Theme('neutron-star', 'Neutron Star', 'space', 'neutron star.png'),
  'planet-galaxy': createS3Theme('planet-galaxy', 'Planet Galaxy', 'space', 'planet and galaxy.png'),
  proxima: createS3Theme('proxima', 'Proxima', 'space', 'proxima.png'),
  saturn: createS3Theme('saturn', 'Saturn', 'space', 'saturn.png'),
  space: createS3Theme('space', 'Space', 'space', 'space.jpg'),
  supernova: createS3Theme('supernova', 'Supernova', 'space', 'supernova.png'),
  venus: createS3Theme('venus', 'Venus', 'space', 'venus.png'),
  voyager: createS3Theme('voyager', 'Voyager', 'space', 'voyager.png'),
  spark1: createS3Theme('spark1', 'Spark1', 'space', 'Spark1.png'),
  spark3: createS3Theme('spark3', 'Spark3', 'space', 'Spark3.png'),
  'chatgpt-image-jul-21-2025-12-09-52-pm': createS3Theme('chatgpt-image-jul-21-2025-12-09-52-pm', 'ChatGPT Image Jul 21, 2025, 12_09_52 PM', 'space', 'ChatGPT Image Jul 21, 2025, 12_09_52 PM.png'),
  'chatgpt-image-jun-25-2025-06-04-22-pm': createS3Theme('chatgpt-image-jun-25-2025-06-04-22-pm', 'ChatGPT Image Jun 25, 2025, 06_04_22 PM', 'space', 'ChatGPT Image Jun 25, 2025, 06_04_22 PM.png'),
  'test-earth': createS3Theme('test-earth', 'Test Earth', 'space', 'test-earth.png'),
  test1: createS3Theme('test1', 'Test1', 'space', 'test1.png'),
  oceansun: createS3Theme('oceansun', 'Ocean Sun', 'nature', 'oceansun.jpg'),
  foresthires: createS3Theme('foresthires', 'Forest', 'nature', 'foresthires.jpeg'),
  // Removed Mountains.png - not found in S3
  'mountain-snow': createS3Theme('mountain-snow', 'Snow Mountain', 'nature', 'Snow mountain.png'),
  'mountain-foggy': createS3Theme('mountain-foggy', 'Foggy Mountain', 'nature', 'foggy mountain.png'),
  'mountain-clouds': createS3Theme('mountain-clouds', 'Mountain and Clouds', 'nature', 'mountain and clouds.png'),
  'mountains-lake': createS3Theme('mountains-lake', 'Mountains and Lake', 'nature', 'mountains and lake.jpg'),
  nightmountain: createS3Theme('nightmountain', 'Night Mountain', 'nature', 'nightmountain.jpg'),
  nightdesert: createS3Theme('nightdesert', 'Night Desert', 'nature', 'nightdesert.jpg'),
  sunsetbeach: createS3Theme('sunsetbeach', 'Sunset Beach', 'nature', 'sunsetbeach.jpg'),
  beach: createS3Theme('beach', 'Beach', 'nature', 'Beach.png'),
  'cherry-blossoms': createS3Theme('cherry-blossoms', 'Cherry Blossoms', 'nature', 'Cherry blossoms.png'),
  'cliff-beach': createS3Theme('cliff-beach', 'Cliff and Beach', 'nature', 'Cliff and beach.png'),
  lake: createS3Theme('lake', 'Lake', 'nature', 'Lake.png'),
  'open-road': createS3Theme('open-road', 'Open Road', 'nature', 'Open road.png'),
  'snow-mountain': createS3Theme('snow-mountain', 'Snow Mountain', 'nature', 'Snow mountain.png'),
  waterfall: createS3Theme('waterfall', 'Waterfall', 'nature', 'Waterfall.png'),
  waves: createS3Theme('waves', 'Waves', 'nature', 'Waves.png'),
  'deep-ocean': createS3Theme('deep-ocean', 'Deep Ocean', 'nature', 'deep ocean.png'),
  'foggy-mountain': createS3Theme('foggy-mountain', 'Foggy Mountain', 'nature', 'foggy mountain.png'),
  'forest-waterfall': createS3Theme('forest-waterfall', 'Forest Waterfall', 'nature', 'forest waterfall.png'),
  landscape: createS3Theme('landscape', 'Landscape', 'nature', 'landscape.png'),
  misty: createS3Theme('misty', 'Misty', 'nature', 'misty.png'),
  'ocean-cliffs': createS3Theme('ocean-cliffs', 'Ocean Cliffs', 'nature', 'ocean cliffs.png'),
  river: createS3Theme('river', 'River', 'nature', 'river.png'),
  'rocky-beach': createS3Theme('rocky-beach', 'Rocky Beach', 'nature', 'rocky beach.png'),
  'scenic-view': createS3Theme('scenic-view', 'Scenic View', 'nature', 'scenic view.png'),
  stream: createS3Theme('stream', 'Stream', 'nature', 'stream.png'),
  shore: createS3Theme('shore', 'Shore', 'nature', 'shore.png'),
  ayahuasca: createS3Theme('ayahuasca', 'Ayahuasca', 'spiritual', 'ayahuasca.jpg'),
  buddha: createS3Theme('buddha', 'Buddha', 'spiritual', 'buddha.jpg'),
  tibetan: createS3Theme('tibetan', 'Tibetan', 'spiritual', 'tibetan.jpeg'),
  heaven: createS3Theme('heaven', 'Heaven', 'spiritual', 'heaven.jpg', {
    customBackgroundStyle: { filter: 'brightness(0.7)' }
  }),
  'sistine-chapel': createS3Theme('sistine-chapel', 'Sistine Chapel', 'spiritual', 'sistine-chapel.jpg'),
  angel: createS3Theme('angel', 'Angel', 'spiritual', 'angel.png'),
  'buddha-png': createS3Theme('buddha-png', 'Buddha PNG', 'spiritual', 'buddha.png'),
  'cherry-blossom': createS3Theme('cherry-blossom', 'Cherry Blossom', 'spiritual', 'cherry blossom.png'),
  gates: createS3Theme('gates', 'Gates', 'spiritual', 'gates.png'),
  'light-1': createS3Theme('light-1', 'Light 1', 'spiritual', 'light 1.png'),
  light: createS3Theme('light', 'Light', 'spiritual', 'light.png'),
  peaceful: createS3Theme('peaceful', 'Peaceful', 'spiritual', 'peaceful.png'),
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
  milkyway: createS3Theme('milkyway', 'Milky Way', 'space', 'milkyway.jpg'),
  'beatific-rivermonk': createS3Theme('beatific-rivermonk', 'River Monk', 'beatific', 'rivermonk.jpeg', { isDefault: true }),
  'beatific-borealis': createS3Theme('beatific-borealis', 'Borealis', 'beatific', 'borealis.jpeg'),
  'beatific-holymountain': createS3Theme('beatific-holymountain', 'Holy Mountain', 'beatific', 'holymountain.jpeg'),
  'beatific-divinepath': createS3Theme('beatific-divinepath', 'Divine Path', 'beatific', 'divinepath.jpeg'),
  'beatific-galaxy': createS3Theme('beatific-galaxy', 'Galaxy', 'beatific', 'galaxy.jpeg'),
  astronaut: createS3Theme('astronaut', 'Astronaut', 'beatific', 'Astronaut.png'),
  'chatgpt-image': createS3Theme('chatgpt-image', 'ChatGPT Image', 'beatific', 'ChatGPT Image Jul 30, 2025, 01_23_17 PM.png'),
  valley: createS3Theme('valley', 'The Valley', 'beatific', 'The valley.png'),
  'aurora-portal': createS3Theme('aurora-portal', 'Aurora Portal', 'beatific', 'aurora portal.png'),
  'blue-crystal': createS3Theme('blue-crystal', 'Blue Crystal', 'beatific', 'blue crystal.png'),
  cave: createS3Theme('cave', 'Cave', 'beatific', 'cave.png'),
  'crystal-cave': createS3Theme('crystal-cave', 'Crystal Cave', 'beatific', 'crystal cave.png'),
  'crystal-valley': createS3Theme('crystal-valley', 'Crystal Valley', 'beatific', 'crystal valley.png'),
  'enchanted-meditation': createS3Theme('enchanted-meditation', 'Enchanted Meditation', 'beatific', 'enchanted meditation.png'),
  enchanted: createS3Theme('enchanted', 'Enchanted', 'beatific', 'enchanted.png'),
  'fiery-tree': createS3Theme('fiery-tree', 'Fiery Tree', 'beatific', 'fiery tree.png'),
  'glowing-beach': createS3Theme('glowing-beach', 'Glowing Beach', 'beatific', 'glowing beach.png'),
  'glowing-palm': createS3Theme('glowing-palm', 'Glowing Palm', 'beatific', 'glowing palm.png'),
  'glowing-rock': createS3Theme('glowing-rock', 'Glowing Rock', 'beatific', 'glowing rock.png'),
  'glowing-stream': createS3Theme('glowing-stream', 'Glowing Stream', 'beatific', 'glowing stream.png'),
  'golden-temple': createS3Theme('golden-temple', 'Golden Temple', 'beatific', 'golden temple.png'),
  'mystic-forest': createS3Theme('mystic-forest', 'Mystic Forest', 'beatific', 'mystic forest.png'),
  'mystic-sky': createS3Theme('mystic-sky', 'Mystic Sky', 'beatific', 'mystic sky.png'),
  'mystic-volcano': createS3Theme('mystic-volcano', 'Mystic Volcano', 'beatific', 'mystic volcano.png'),
  'raining-fire': createS3Theme('raining-fire', 'Raining Fire', 'beatific', 'raining fire.png'),
  spacecraft: createS3Theme('spacecraft', 'Spacecraft', 'beatific', 'spacecraft.png'),
  'misc-guid1': createS3Theme('misc-guid1', 'Misc 1', 'misc', '91184cfe-8aa7-4310-9be8-be02261d73f0.jpeg'),
  'misc-guid2': createS3Theme('misc-guid2', 'Misc 2', 'misc', '06547a77-a041-4daf-a3a3-d6ef9ba20d09.jpeg'),
  'misc-guid3': createS3Theme('misc-guid3', 'Misc 3', 'misc', 'f0a31413-4fb9-4c3d-a41a-824fdafe36b3.jpeg'),
  'misc-guid4': createS3Theme('misc-guid4', 'Misc 4', 'misc', '2b50c1b9-6c30-4d75-b2a8-1f7aa362d7fd.jpeg'),
  'misc-guid5': createS3Theme('misc-guid5', 'Misc 5', 'misc', '42a2c881-afc8-49bd-99bd-58b3da62dcb5.jpeg'),
  'misc-guid6': createS3Theme('misc-guid6', 'Misc 6', 'misc', '90150da8-0a33-4bf2-b933-512171514ab2.jpeg'),
  'misc-guid7': createS3Theme('misc-guid7', 'Misc 7', 'misc', 'f1558d49-1c6f-4dec-9726-db5d44829c2c.jpeg'),
  'misc-guid8': createS3Theme('misc-guid8', 'Misc 8', 'misc', '8b442c63-6525-4108-a0a7-429ceed0bffa.jpeg'),
  'misc-guid9': createS3Theme('misc-guid9', 'Misc 9', 'misc', '9684d346-8592-4f2a-a634-e6da8d35eeee.jpeg'),
  'misc-guid10': createS3Theme('misc-guid10', 'Misc 10', 'misc', 'eb6e2336-9a84-465a-8b8d-c3241c109c11.jpeg'),
  'misc-guid11': createS3Theme('misc-guid11', 'Misc 11', 'misc', '2eb7c9a3-61de-4dca-b503-06b5d0d9bb54.jpeg'),
  'misc-guid12': createS3Theme('misc-guid12', 'Misc 12', 'misc', '50a28a5b-4a88-468e-91a2-8ec0ed97a5ee.jpeg'),
  'misc-guid13': createS3Theme('misc-guid13', 'Misc 13', 'misc', '58bee624-5769-4f26-84b9-10807c84b246.jpeg'),
  'misc-guid14': createS3Theme('misc-guid14', 'Misc 14', 'misc', '45ea5c46-9bc0-4eaa-9e70-d4099ca892c7.jpeg'),
  'misc-guid15': createS3Theme('misc-guid15', 'Misc 15', 'misc', '6cd09f9b-4bf7-40f3-abb0-2d1c11990d5f.jpeg'),
  'misc-guid16': createS3Theme('misc-guid16', 'Misc 16', 'misc', 'lotusmountain.jpeg'),
  'misc-guid17': createS3Theme('misc-guid17', 'Misc 17', 'misc', 'fisherman.jpeg'),
  'misc-guid18': createS3Theme('misc-guid18', 'Misc 18', 'misc', 'aitrees.png'),
  'misc-guid19': createS3Theme('misc-guid19', 'Misc 19', 'misc', 'aiblobs.png'),
  // Removed misc-guid20 - Mountains.png not found in S3
  'aura-orange-circle': createS3Theme('aura-orange-circle', 'Orange Circle', 'auras', 'orangecircle.jpeg'),
  'aura-pink-red-circles': createS3Theme('aura-pink-red-circles', 'Pink Red Circles', 'auras', 'pinkredcircles.jpeg'),
  'aura-orange-yellow': createS3Theme('aura-orange-yellow', 'Orange Yellow', 'auras', 'orangecircle-yellow.jpeg'),
  'aura-blue-white': createS3Theme('aura-blue-white', 'Blue White', 'auras', 'bluecircle-white.jpeg'),
  'aura-orange-yellow-dot': createS3Theme('aura-orange-yellow-dot', 'Orange Yellow Dot', 'auras', 'orangecircle-yellowdot.jpeg'),
  'aura-purple-blue': createS3Theme('aura-purple-blue', 'Purple Blue', 'auras', 'purplecircle-blue.jpeg'),
  'aura-blue-green': createS3Theme('aura-blue-green', 'Blue Green', 'auras', 'bluecircle-green.jpeg'),
  'aura-purple-strands': createS3Theme('aura-purple-strands', 'Purple Strands', 'auras', 'purplestrands.jpeg'),
  'aura-green-blob': createS3Theme('aura-green-blob', 'Green Blob', 'auras', 'greenblob.jpeg'),
  'aura-pink-white': createS3Theme('aura-pink-white', 'Pink White', 'auras', 'pinkcircle-white.jpeg'),
  'aura-yellow-circle': createS3Theme('aura-yellow-circle', 'Yellow Circle', 'auras', 'yellowcircle.jpeg'),
  'aura-purple-circle': createS3Theme('aura-purple-circle', 'Purple Circle', 'auras', 'purplecircle.jpeg'),
  'aura-yellow-green': createS3Theme('aura-yellow-green', 'Yellow Green', 'auras', 'yellowcircle-green.jpeg'),
  'aura-orange-blue': createS3Theme('aura-orange-blue', 'Orange Blue', 'auras', 'orangecircle-blue.jpeg'),
  'aura-white-green': createS3Theme('aura-white-green', 'White Green', 'auras', 'whitecircle-green.jpeg'),
  'aura-pink-drops': createS3Theme('aura-pink-drops', 'Pink Drops', 'auras', 'pinkdrops.jpeg'),
  'aura-pink-circle': createS3Theme('aura-pink-circle', 'Pink Circle', 'auras', 'pinkcircle.jpeg'),
  'aura-orange-drops': createS3Theme('aura-orange-drops', 'Orange Drops', 'auras', 'orangedrops.jpeg'),
  'aura-aura': createS3Theme('aura-aura', 'Aura', 'auras', 'aura.jpeg'),
  'aura-aura2': createS3Theme('aura-aura2', 'Aura 2', 'auras', 'aura2.jpeg'),
  'aura-aura3': createS3Theme('aura-aura3', 'Aura 3', 'auras', 'aura3.jpeg'),
  'aura-aura4': createS3Theme('aura-aura4', 'Aura 4', 'auras', 'aura4.jpeg'),
  'aura-aura5': createS3Theme('aura-aura5', 'Aura 5', 'auras', 'aura5.jpeg'),
  // Additional auras themes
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
  orangedrops: createS3Theme('orangedrops', 'Orangedrops', 'auras', 'orangedrops.jpeg'),
  'pinkcircle-white': createS3Theme('pinkcircle-white', 'Pinkcircle White', 'auras', 'pinkcircle-white.jpeg'),
  pinkcircle: createS3Theme('pinkcircle', 'Pinkcircle', 'auras', 'pinkcircle.jpeg'),
  pinkdrops: createS3Theme('pinkdrops', 'Pinkdrops', 'auras', 'pinkdrops.jpeg'),
  pinkredcircles: createS3Theme('pinkredcircles', 'Pinkredcircles', 'auras', 'pinkredcircles.jpeg'),
  'purplecircle-blue': createS3Theme('purplecircle-blue', 'Purplecircle Blue', 'auras', 'purplecircle-blue.jpeg'),
  purplecircle: createS3Theme('purplecircle', 'Purplecircle', 'auras', 'purplecircle.jpeg'),
  purplestrands: createS3Theme('purplestrands', 'Purplestrands', 'auras', 'purplestrands.jpeg'),
  'whitecircle-green': createS3Theme('whitecircle-green', 'Whitecircle Green', 'auras', 'whitecircle-green.jpeg'),
  'yellowcircle-green': createS3Theme('yellowcircle-green', 'Yellowcircle Green', 'auras', 'yellowcircle-green.jpeg'),
  yellowcircle: createS3Theme('yellowcircle', 'Yellowcircle', 'auras', 'yellowcircle.jpeg')
};

// Theme categories
export const themeCategories = {
  space: {
    name: 'Space',
    icon: '🌌',
    themes: ['earth', 'nebula', 'milkyway', 'moon', 'sun', 'galaxy', 'astroid-belt', 'blackhole', 'earth-1', 'earth-surface', 'gods-hand', 'jupiter-eye', 'mars-surface', 'mars', 'milky-way-1', 'moon-surface', 'neutron-star', 'planet-galaxy', 'proxima', 'saturn', 'space', 'supernova', 'venus', 'voyager'] as ThemeType[]
  },
  nature: {
    name: 'Nature',
    icon: '🌿',
    themes: ['oceansun', 'foresthires', 'mountain-snow', 'mountain-foggy', 'mountain-clouds', 'mountains-lake', 'nightmountain', 'nightdesert', 'sunsetbeach', 'beach', 'cherry-blossoms', 'cliff-beach', 'lake', 'open-road', 'snow-mountain', 'waterfall', 'waves', 'deep-ocean', 'foggy-mountain', 'forest-waterfall', 'landscape', 'misty', 'ocean-cliffs', 'river', 'rocky-beach', 'scenic-view', 'shore', 'stream'] as ThemeType[]
  },
  spiritual: {
    name: 'Spiritual',
    icon: '✨',
    themes: ['ayahuasca', 'buddha', 'tibetan', 'heaven', 'sistine-chapel', 'angel', 'buddha-png', 'cherry-blossom', 'gates', 'light-1', 'light', 'peaceful'] as ThemeType[]
  },
  illustration: {
    name: 'Illustrations',
    icon: '🎨',
    themes: ['suncartoon', 'illustration', 'illustration-beach', 'illustration-forest', 'illustration-10', 'illustration-11', 'illustration-12', 'illustration-2', 'illustration-3', 'illustration-4', 'illustration-5', 'illustration-6', 'illustration-8', 'illustration-9', 'illustration-view', 'illustration-ocean', 'rays', 'shooting-star'] as ThemeType[]
  },
  beatific: {
    name: 'Beatific',
    icon: '🕊️',
    themes: ['beatific-rivermonk', 'beatific-borealis', 'beatific-holymountain', 'beatific-divinepath', 'beatific-galaxy', 'astronaut', 'chatgpt-image', 'valley', 'aurora-portal', 'blue-crystal', 'cave', 'crystal-cave', 'crystal-valley', 'enchanted-meditation', 'enchanted', 'fiery-tree', 'glowing-beach', 'glowing-palm', 'glowing-rock', 'glowing-stream', 'golden-temple', 'mystic-forest', 'mystic-sky', 'mystic-volcano', 'raining-fire', 'spacecraft'] as ThemeType[]
  },
  misc: {
    name: 'Misc',
    icon: '🎲',
    themes: ['misc-guid1', 'misc-guid2', 'misc-guid3', 'misc-guid4', 'misc-guid5', 'misc-guid6', 'misc-guid7', 'misc-guid8', 'misc-guid9', 'misc-guid10', 'misc-guid11', 'misc-guid12', 'misc-guid13', 'misc-guid14', 'misc-guid15', 'misc-guid16', 'misc-guid17', 'misc-guid18', 'misc-guid19'] as ThemeType[]
  },
  aura: {
    name: 'Aura',
    icon: '✨',
    themes: ['aura-orange-circle', 'aura-pink-red-circles', 'aura-orange-yellow', 'aura-blue-white', 'aura-orange-yellow-dot', 'aura-purple-blue', 'aura-blue-green', 'aura-purple-strands', 'aura-green-blob', 'aura-pink-white', 'aura-yellow-circle', 'aura-purple-circle', 'aura-yellow-green', 'aura-orange-blue', 'aura-white-green', 'aura-pink-drops', 'aura-pink-circle', 'aura-orange-drops', 'aura-aura', 'aura-aura2', 'aura-aura3', 'aura-aura4', 'aura-aura5', 'aura', 'aura2', 'aura3', 'aura4', 'aura5', 'bluecircle-green', 'bluecircle-white', 'greenblob', 'orangecircle-blue', 'orangecircle-yellow', 'orangecircle-yellowdot', 'orangecircle', 'orangedrops', 'pinkcircle-white', 'pinkcircle', 'pinkdrops', 'pinkredcircles', 'purplecircle-blue', 'purplecircle', 'purplestrands', 'whitecircle-green', 'yellowcircle-green', 'yellowcircle'] as ThemeType[]
  }
};

type CategoryName = 'Space' | 'Nature' | 'Illustrations' | 'Spiritual' | 'Beatific' | 'Misc' | 'Aura';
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
            const themeConfig = convertThemeInfoToConfig(themeInfo);
            newThemes[themeInfo.name] = themeConfig;
            categoryThemes.push(themeInfo.name);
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
    // Load theme from storage on mount
    chrome.storage.sync.get(['selectedTheme'], (result) => {
      if (result.selectedTheme && themes[result.selectedTheme as keyof typeof themes]) {
        currentThemeState = result.selectedTheme as ThemeType;
        setCurrentTheme(result.selectedTheme as ThemeType);
      } else {
        // Set default theme if none is stored
        currentThemeState = defaultTheme;
        setCurrentTheme(defaultTheme);
      }
    });

    // Add Chrome storage listener for theme changes
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.selectedTheme && changes.selectedTheme.newValue) {
        const newTheme = changes.selectedTheme.newValue as ThemeType;
        console.log('🎨 Storage theme change detected:', newTheme);
        if (themes[newTheme as keyof typeof themes]) {
          currentThemeState = newTheme;
          setCurrentTheme(newTheme);
          notifyThemeChange();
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
  }, []);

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
      return themes['earth'] || themes['beatific-rivermonk'] || themes[Object.keys(themes)[0]];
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

  // Use dynamic themes if available, otherwise fall back to static themes
  const activeThemes = Object.keys(dynamicThemes).length > 0 ? dynamicThemes : themes;
  const activeCategories = Object.keys(dynamicCategories).length > 0 ? dynamicCategories : themeCategories;

  return {
    currentTheme,
    changeTheme,
    getCurrentTheme,
    getThemeColor,
    getThemeImage,
    getCurrentThemeImage,
    themes: activeThemes, // Use dynamic themes when available
    dynamicThemes,
    dynamicCategories: activeCategories, // Use dynamic categories when available
    isLoading
  };
}; 