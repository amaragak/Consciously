import { useState, useEffect, useCallback } from 'react';

export type ThemeType = 'empty' | 'earth' | 'nebula' | 'oceansun' | 'foresthires' | 'mountains' | 'nightmountain' | 'nightdesert' | 'ayahuasca' | 'buddha' | 'tibetan' | 'suncartoon' | 'milkyway' | 'sunsetbeach' | 'moon' | 'sun' | 'heaven' | 'sistine-chapel' | 'beatific-rivermonk' | 'beatific-borealis' | 'beatific-holymountain' | 'beatific-divinepath' | 'beatific-galaxy' | 'misc-guid1' | 'misc-guid2' | 'misc-guid3' | 'misc-guid4' | 'misc-guid5' | 'misc-guid6' | 'misc-guid7' | 'misc-guid8' | 'misc-guid9' | 'misc-guid10' | 'misc-guid11' | 'misc-guid12' | 'misc-guid13' | 'misc-guid14' | 'misc-guid15' | 'misc-guid16' | 'misc-guid17' | 'misc-guid18' | 'misc-guid19' | 'misc-guid20' | 'aura-orange-circle' | 'aura-pink-red-circles' | 'aura-orange-yellow' | 'aura-blue-white' | 'aura-orange-yellow-dot' | 'aura-purple-blue' | 'aura-blue-green' | 'aura-purple-strands' | 'aura-green-blob' | 'aura-pink-white' | 'aura-yellow-circle' | 'aura-purple-circle' | 'aura-yellow-green' | 'aura-orange-blue' | 'aura-white-green' | 'aura-pink-drops' | 'aura-pink-circle' | 'aura-orange-drops' | 'aura-aura' | 'aura-aura2' | 'aura-aura3' | 'aura-aura4' | 'aura-aura5';

export interface ThemeConfig {
  name: string;
  displayName: string;
  backgroundImage?: string;
  headerGradient: string;
  buttonGradient: string;
  accentColor: string;
  isDefault?: boolean;
  isTransparent?: boolean;
  category: 'hidden' | 'space' | 'nature' | 'spiritual' | 'illustration' | 'beatific' | 'misc' | 'aura';
  customBackgroundStyle?: React.CSSProperties;
}

const defaultTheme = 'beatific-rivermonk';

export const themes: Record<ThemeType, ThemeConfig> = {
  empty: {
    name: 'empty',
    displayName: 'Empty',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'hidden'
  },
  earth: {
    name: 'earth',
    displayName: 'Earth',
    backgroundImage: '/themes/space/earth.png',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'space'
  },
  nebula: {
    name: 'nebula',
    displayName: 'Nebula',
    backgroundImage: '/themes/space/nebula.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    isTransparent: true,
    category: 'space'
  },
  moon: {
    name: 'moon',
    displayName: 'Moon',
    backgroundImage: '/themes/space/moon.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'space'
  },
  sun: {
    name: 'sun',
    displayName: 'Sun',
    backgroundImage: '/themes/space/sun.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'space'
  },
  oceansun: {
    name: 'oceansun',
    displayName: 'Ocean Sun',
    backgroundImage: '/themes/nature/oceansun.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  foresthires: {
    name: 'foresthires',
    displayName: 'Forest',
    backgroundImage: '/themes/nature/foresthires.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  mountains: {
    name: 'mountains',
    displayName: 'Mountains',
    backgroundImage: '/themes/nature/Mountains.png',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  nightmountain: {
    name: 'nightmountain',
    displayName: 'Night Mountain',
    backgroundImage: '/themes/nature/nightmountain.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  nightdesert: {
    name: 'nightdesert',
    displayName: 'Night Desert',
    backgroundImage: '/themes/nature/nightdesert.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  sunsetbeach: {
    name: 'sunsetbeach',
    displayName: 'Sunset Beach',
    backgroundImage: '/themes/nature/sunsetbeach.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'nature'
  },
  ayahuasca: {
    name: 'ayahuasca',
    displayName: 'Ayahuasca',
    backgroundImage: '/themes/spiritual/ayahuasca.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'spiritual'
  },
  buddha: {
    name: 'buddha',
    displayName: 'Buddha',
    backgroundImage: '/themes/spiritual/buddha.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'spiritual'
  },
  tibetan: {
    name: 'tibetan',
    displayName: 'Tibetan',
    backgroundImage: '/themes/spiritual/tibetan.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'spiritual'
  },
  heaven: {
    name: 'heaven',
    displayName: 'Heaven',
    backgroundImage: '/themes/spiritual/heaven.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'spiritual',
    customBackgroundStyle: {
      filter: 'brightness(0.7)'
    }
  },
  'sistine-chapel': {
    name: 'sistine-chapel',
    displayName: 'Sistine Chapel',
    backgroundImage: '/themes/spiritual/sistine-chapel.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'spiritual'
  },
  suncartoon: {
    name: 'suncartoon',
    displayName: 'Sun Cartoon',
    backgroundImage: '/themes/illustration/suncartoon.png',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'illustration'
  },
  milkyway: {
    name: 'milkyway',
    displayName: 'Milky Way',
    backgroundImage: '/themes/space/milkyway.jpg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'space'
  },
  'beatific-rivermonk': {
    name: 'beatific-rivermonk',
    displayName: 'River Monk',
    backgroundImage: '/themes/beatific/rivermonk.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'beatific',
    isDefault: true
  },
  'beatific-borealis': {
    name: 'beatific-borealis',
    displayName: 'Borealis',
    backgroundImage: '/themes/beatific/borealis.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'beatific'
  },
  'beatific-holymountain': {
    name: 'beatific-holymountain',
    displayName: 'Holy Mountain',
    backgroundImage: '/themes/beatific/holymountain.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'beatific'
  },
  'beatific-divinepath': {
    name: 'beatific-divinepath',
    displayName: 'Divine Path',
    backgroundImage: '/themes/beatific/divinepath.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'beatific'
  },
  'beatific-galaxy': {
    name: 'beatific-galaxy',
    displayName: 'Galaxy',
    backgroundImage: '/themes/beatific/galaxy.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'beatific'
  },
  'misc-guid1': {
    name: 'misc-guid1',
    displayName: 'Misc 1',
    backgroundImage: '/themes/misc/91184cfe-8aa7-4310-9be8-be02261d73f0.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid2': {
    name: 'misc-guid2',
    displayName: 'Misc 2',
    backgroundImage: '/themes/misc/06547a77-a041-4daf-a3a3-d6ef9ba20d09.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid3': {
    name: 'misc-guid3',
    displayName: 'Misc 3',
    backgroundImage: '/themes/misc/f0a31413-4fb9-4c3d-a41a-824fdafe36b3.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid4': {
    name: 'misc-guid4',
    displayName: 'Misc 4',
    backgroundImage: '/themes/misc/2b50c1b9-6c30-4d75-b2a8-1f7aa362d7fd.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid5': {
    name: 'misc-guid5',
    displayName: 'Misc 5',
    backgroundImage: '/themes/misc/42a2c881-afc8-49bd-99bd-58b3da62dcb5.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid6': {
    name: 'misc-guid6',
    displayName: 'Misc 6',
    backgroundImage: '/themes/misc/90150da8-0a33-4bf2-b933-512171514ab2.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid7': {
    name: 'misc-guid7',
    displayName: 'Misc 7',
    backgroundImage: '/themes/misc/f1558d49-1c6f-4dec-9726-db5d44829c2c.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid8': {
    name: 'misc-guid8',
    displayName: 'Misc 8',
    backgroundImage: '/themes/misc/8b442c63-6525-4108-a0a7-429ceed0bffa.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid9': {
    name: 'misc-guid9',
    displayName: 'Misc 9',
    backgroundImage: '/themes/misc/9684d346-8592-4f2a-a634-e6da8d35eeee.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid10': {
    name: 'misc-guid10',
    displayName: 'Misc 10',
    backgroundImage: '/themes/misc/eb6e2336-9a84-465a-8b8d-c3241c109c11.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid11': {
    name: 'misc-guid11',
    displayName: 'Misc 11',
    backgroundImage: '/themes/misc/2eb7c9a3-61de-4dca-b503-06b5d0d9bb54.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid12': {
    name: 'misc-guid12',
    displayName: 'Misc 12',
    backgroundImage: '/themes/misc/50a28a5b-4a88-468e-91a2-8ec0ed97a5ee.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid13': {
    name: 'misc-guid13',
    displayName: 'Misc 13',
    backgroundImage: '/themes/misc/58bee624-5769-4f26-84b9-10807c84b246.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid14': {
    name: 'misc-guid14',
    displayName: 'Misc 14',
    backgroundImage: '/themes/misc/45ea5c46-9bc0-4eaa-9e70-d4099ca892c7.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid15': {
    name: 'misc-guid15',
    displayName: 'Misc 15',
    backgroundImage: '/themes/misc/6cd09f9b-4bf7-40f3-abb0-2d1c11990d5f.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid16': {
    name: 'misc-guid16',
    displayName: 'Misc 16',
    backgroundImage: '/themes/misc/lotusmountain.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid17': {
    name: 'misc-guid17',
    displayName: 'Misc 17',
    backgroundImage: '/themes/misc/fisherman.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid18': {
    name: 'misc-guid18',
    displayName: 'Misc 18',
    backgroundImage: '/themes/misc/aitrees.png',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid19': {
    name: 'misc-guid19',
    displayName: 'Misc 19',
    backgroundImage: '/themes/misc/aiblobs.png',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'misc-guid20': {
    name: 'misc-guid20',
    displayName: 'Misc 20',
    backgroundImage: '/themes/misc/Mountains.png',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'misc'
  },
  'aura-orange-circle': {
    name: 'aura-orange-circle',
    displayName: 'Orange Circle',
    backgroundImage: '/themes/auras/orangecircle.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-pink-red-circles': {
    name: 'aura-pink-red-circles',
    displayName: 'Pink Red Circles',
    backgroundImage: '/themes/auras/pinkredcircles.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-orange-yellow': {
    name: 'aura-orange-yellow',
    displayName: 'Orange Yellow',
    backgroundImage: '/themes/auras/orangecircle-yellow.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-blue-white': {
    name: 'aura-blue-white',
    displayName: 'Blue White',
    backgroundImage: '/themes/auras/bluecircle-white.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-orange-yellow-dot': {
    name: 'aura-orange-yellow-dot',
    displayName: 'Orange Yellow Dot',
    backgroundImage: '/themes/auras/orangecircle-yellowdot.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-purple-blue': {
    name: 'aura-purple-blue',
    displayName: 'Purple Blue',
    backgroundImage: '/themes/auras/purplecircle-blue.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-blue-green': {
    name: 'aura-blue-green',
    displayName: 'Blue Green',
    backgroundImage: '/themes/auras/bluecircle-green.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-purple-strands': {
    name: 'aura-purple-strands',
    displayName: 'Purple Strands',
    backgroundImage: '/themes/auras/purplestrands.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-green-blob': {
    name: 'aura-green-blob',
    displayName: 'Green Blob',
    backgroundImage: '/themes/auras/greenblob.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-pink-white': {
    name: 'aura-pink-white',
    displayName: 'Pink White',
    backgroundImage: '/themes/auras/pinkcircle-white.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-yellow-circle': {
    name: 'aura-yellow-circle',
    displayName: 'Yellow Circle',
    backgroundImage: '/themes/auras/yellowcircle.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-purple-circle': {
    name: 'aura-purple-circle',
    displayName: 'Purple Circle',
    backgroundImage: '/themes/auras/purplecircle.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-yellow-green': {
    name: 'aura-yellow-green',
    displayName: 'Yellow Green',
    backgroundImage: '/themes/auras/yellowcircle-green.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-orange-blue': {
    name: 'aura-orange-blue',
    displayName: 'Orange Blue',
    backgroundImage: '/themes/auras/orangecircle-blue.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-white-green': {
    name: 'aura-white-green',
    displayName: 'White Green',
    backgroundImage: '/themes/auras/whitecircle-green.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-pink-drops': {
    name: 'aura-pink-drops',
    displayName: 'Pink Drops',
    backgroundImage: '/themes/auras/pinkdrops.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-pink-circle': {
    name: 'aura-pink-circle',
    displayName: 'Pink Circle',
    backgroundImage: '/themes/auras/pinkcircle.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-orange-drops': {
    name: 'aura-orange-drops',
    displayName: 'Orange Drops',
    backgroundImage: '/themes/auras/orangedrops.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-aura': {
    name: 'aura-aura',
    displayName: 'Aura',
    backgroundImage: '/themes/auras/aura.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-aura2': {
    name: 'aura-aura2',
    displayName: 'Aura 2',
    backgroundImage: '/themes/auras/aura2.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-aura3': {
    name: 'aura-aura3',
    displayName: 'Aura 3',
    backgroundImage: '/themes/auras/aura3.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-aura4': {
    name: 'aura-aura4',
    displayName: 'Aura 4',
    backgroundImage: '/themes/auras/aura4.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  },
  'aura-aura5': {
    name: 'aura-aura5',
    displayName: 'Aura 5',
    backgroundImage: '/themes/auras/aura5.jpeg',
    headerGradient: 'from-black/40 to-black/20',
    buttonGradient: 'from-gray-800 to-gray-700',
    accentColor: 'gray',
    category: 'aura'
  }
};

// Theme categories
export const themeCategories = {
  space: {
    name: 'Space',
    icon: '🌌',
    themes: ['earth', 'nebula', 'milkyway', 'moon', 'sun'] as ThemeType[]
  },
  nature: {
    name: 'Nature',
    icon: '🌿',
    themes: ['oceansun', 'foresthires', 'mountains', 'nightmountain', 'nightdesert', 'sunsetbeach'] as ThemeType[]
  },
  spiritual: {
    name: 'Spiritual',
    icon: '✨',
    themes: ['ayahuasca', 'buddha', 'tibetan', 'heaven', 'sistine-chapel'] as ThemeType[]
  },
  illustration: {
    name: 'Illustrations',
    icon: '🎨',
    themes: ['suncartoon'] as ThemeType[]
  },
  beatific: {
    name: 'Beatific',
    icon: '🕊️',
    themes: ['beatific-rivermonk', 'beatific-borealis', 'beatific-holymountain', 'beatific-divinepath', 'beatific-galaxy'] as ThemeType[]
  },
  misc: {
    name: 'Misc',
    icon: '🎲',
    themes: ['misc-guid1', 'misc-guid2', 'misc-guid3', 'misc-guid4', 'misc-guid5', 'misc-guid6', 'misc-guid7', 'misc-guid8', 'misc-guid9', 'misc-guid10', 'misc-guid11', 'misc-guid12', 'misc-guid13', 'misc-guid14', 'misc-guid15', 'misc-guid16', 'misc-guid17', 'misc-guid18', 'misc-guid19', 'misc-guid20'] as ThemeType[]
  },
  aura: {
    name: 'Aura',
    icon: '✨',
    themes: ['aura-orange-circle', 'aura-pink-red-circles', 'aura-orange-yellow', 'aura-blue-white', 'aura-orange-yellow-dot', 'aura-purple-blue', 'aura-blue-green', 'aura-purple-strands', 'aura-green-blob', 'aura-pink-white', 'aura-yellow-circle', 'aura-purple-circle', 'aura-yellow-green', 'aura-orange-blue', 'aura-white-green', 'aura-pink-drops', 'aura-pink-circle', 'aura-orange-drops', 'aura-aura', 'aura-aura2', 'aura-aura3', 'aura-aura4', 'aura-aura5'] as ThemeType[]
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
    if (themes[theme] && theme !== currentThemeState) {
      console.log('🎨 Theme changing from', currentThemeState, 'to', theme);
      currentThemeState = theme;
      setCurrentTheme(theme);
      // Save theme to storage
      chrome.storage.sync.set({ selectedTheme: theme });
      // Notify all listeners
      notifyThemeChange();
    }
  }, [currentThemeState]);

  const getCurrentTheme = useCallback(() => {
    return themes[currentTheme];
  }, [currentTheme]);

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

  return {
    currentTheme,
    changeTheme,
    getCurrentTheme,
    getThemeColor,
    themes
  };
}; 