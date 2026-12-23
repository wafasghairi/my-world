import { loc } from '../i18n';
import type { Question } from './quiz';
export interface Planet { id: string; name: string; color: string; color2: string; r: number; orbit: number; days: number; ring?: boolean; facts: string[]; clue: string }
/** Sizes and orbits are drawn to be readable, not to scale; the screen tells the child so. */
export const PLANETS: Planet[] = loc([
  { id: 'mercury', name: 'Mercury', color: '#B8A99A', color2: '#8C7C6D', r: 9, orbit: 62, days: 8, facts: ['Mercury is the smallest planet and the closest to the sun.', 'A year there lasts only 88 Earth days.'], clue: 'I am the smallest planet and the closest to the sun.' },
  { id: 'venus', name: 'Venus', color: '#F0C36B', color2: '#D99A3C', r: 13, orbit: 92, days: 13, facts: ['Venus is the hottest planet, even hotter than Mercury.', 'Thick clouds trap the heat like a blanket.'], clue: 'Thick clouds make me the hottest planet.' },
  { id: 'earth', name: 'Earth', color: '#3D9BE0', color2: '#4DB36A', r: 14, orbit: 124, days: 18, facts: ['Earth is our home, and the only place where we know there is life.', 'Most of its surface is covered by water.'], clue: 'I have oceans, forests and you!' },
  { id: 'mars', name: 'Mars', color: '#D9603B', color2: '#A8432A', r: 11, orbit: 156, days: 25, facts: ['Mars is red because its soil is full of rust.', 'It has the tallest volcano we know: Olympus Mons.'], clue: 'I am the red planet, and robots drive on me.' },
  { id: 'jupiter', name: 'Jupiter', color: '#E2B486', color2: '#B97E54', r: 29, orbit: 208, days: 36, facts: ['Jupiter is the biggest planet. All the others could fit inside it!', 'Its Great Red Spot is a storm bigger than Earth.'], clue: 'I am the biggest planet, with a giant red storm.' },
  { id: 'saturn', name: 'Saturn', color: '#EBD191', color2: '#C7A55B', r: 24, orbit: 268, days: 48, ring: true, facts: ['Saturn’s rings are made of ice and rock.', 'Saturn is so light for its size that it could float in water.'], clue: 'Everyone loves my beautiful rings of ice and rock.' },
  { id: 'uranus', name: 'Uranus', color: '#9FE3E6', color2: '#6BC2C9', r: 18, orbit: 318, days: 62, facts: ['Uranus spins on its side, like a rolling ball.', 'It is an ice giant, and very windy.'], clue: 'I spin lying on my side.' },
  { id: 'neptune', name: 'Neptune', color: '#4468E0', color2: '#2E48AC', r: 18, orbit: 362, days: 80, facts: ['Neptune is the farthest planet from the sun.', 'It has the fastest winds in the solar system.'], clue: 'I am the farthest planet, dark blue and very windy.' },
]);
export const SPACE_TOPICS: { id: string; title: string; art: string; keys: string[]; facts: string[] }[] = loc([
  { id: 'sun', title: 'The sun and stars', art: '⭐', keys: ['sun', 'star', 'stars', 'soleil', 'etoile', 'etoiles', 'شمس', 'نجم', 'نجمة', 'نجوم'], facts: ['The sun is a star! It looks big because it is close to us.', 'Stars are giant balls of very hot, glowing gas.', 'About one million Earths could fit inside the sun.', 'Blue stars are the hottest. Red stars are cooler.', 'Groups of stars that make pictures are called constellations.'] },
  { id: 'moon', title: 'The moon', art: '🌕', keys: ['moon', 'lune', 'قمر'], facts: ['The moon goes around the Earth in about 27 days.', 'It does not make light. It shines because the sun lights it.', 'The moon seems to change shape because we see different parts of its sunny side.', 'There is no wind there, so footprints can stay for millions of years.', 'You could jump about six times higher on the moon.'] },
  { id: 'astronauts', title: 'Astronauts', art: '👩‍🚀', keys: ['astronaut', 'astronauts', 'astronaute', 'astronautes', 'رائد فضاء', 'رواد فضاء', 'رواد الفضاء', 'رائد الفضاء'], facts: ['Astronauts float in the space station, so they sleep in bags tied to a wall.', 'They exercise about two hours a day to keep their muscles strong.', 'They see about 16 sunrises every day, because they circle the Earth so fast.', 'A spacesuit gives air, and protects from extreme heat and cold.'] },
  { id: 'exploration', title: 'Space exploration', art: '🚀', keys: ['rocket', 'rockets', 'space', 'satellite', 'fusee', 'fusees', 'espace', 'صاروخ', 'صواريخ', 'فضاء', 'قمر صناعي'], facts: ['In 1957, Sputnik became the first satellite in space.', 'In 1961, Yuri Gagarin was the first person in space.', 'In 1969, Neil Armstrong was the first person to walk on the moon.', 'Robots called rovers explore Mars and send us photos.', 'The James Webb telescope sees light from very old, faraway galaxies.'] },
]);
export const SPACE_QUIZ: Question[] = loc([
  { q: 'What is the sun?', a: ['A star', 'A planet', 'A moon'], why: 'The sun is our nearest star.' },
  { q: 'Why does the moon shine?', a: ['The sun lights it', 'It is on fire', 'It has lamps'], why: 'The moon reflects light from the sun, like a mirror.' },
  { q: 'Which planet is the biggest?', a: ['Jupiter', 'Earth', 'Mars'], why: 'All the other planets could fit inside Jupiter.' },
  { q: 'What are Saturn’s rings made of?', a: ['Ice and rock', 'Gold', 'Clouds'], why: 'They are billions of pieces of ice and rock.' },
  { q: 'Who first walked on the moon?', a: ['Neil Armstrong', 'Yuri Gagarin', 'A robot dog'], why: 'Neil Armstrong stepped onto the moon in 1969.' },
  { q: 'Why is Mars red?', a: ['Its soil is rusty', 'It is very hot', 'It is painted'], why: 'Iron in the soil of Mars has rusted.' },
  { q: 'How do astronauts sleep?', a: ['In sleeping bags tied to a wall', 'In hammocks outside', 'They never sleep'], why: 'If they were not tied, they would float around!' },
  { q: 'Which planet is the hottest?', a: ['Venus', 'Neptune', 'Saturn'], why: 'Venus has thick clouds that trap heat.' },
  { q: 'What is the farthest planet from the sun?', a: ['Neptune', 'Mercury', 'Venus'], why: 'Neptune is the eighth planet, very far from the sun.' },
  { q: 'What is a group of stars that makes a picture?', a: ['A constellation', 'A comet', 'A crater'], why: 'People have imagined pictures in the stars for thousands of years.' },
]);
