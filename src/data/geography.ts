import { loc } from '../i18n';
import type { Question } from './quiz';
export type Continent = 'Africa' | 'Europe' | 'Asia' | 'North America' | 'South America' | 'Oceania' | 'Antarctica';
/** id is the ISO numeric code used by the map; code is the two-letter code used by the flags. */
export interface Country { id: string; code: string; name: string; capital: string; continent: Continent; landmark: string; art: string; culture: string; at: [number, number] }
export const COUNTRIES: Country[] = loc([
  { id: '788', code: 'tn', name: 'Tunisia', capital: 'Tunis', continent: 'Africa', landmark: 'the amphitheatre of El Jem', art: '🏟️', culture: 'Families share couscous, and jasmine flowers smell sweet on summer evenings.', at: [9.5, 34] },
  { id: '012', code: 'dz', name: 'Algeria', capital: 'Algiers', continent: 'Africa', landmark: 'the Tassili rock paintings', art: '🎨', culture: 'Algeria is the largest country in Africa, and most of it is Sahara desert.', at: [2.6, 28] },
  { id: '504', code: 'ma', name: 'Morocco', capital: 'Rabat', continent: 'Africa', landmark: 'the blue city of Chefchaouen', art: '💙', culture: 'People welcome guests with sweet mint tea.', at: [-6, 32] },
  { id: '818', code: 'eg', name: 'Egypt', capital: 'Cairo', continent: 'Africa', landmark: 'the Pyramids of Giza', art: '🔺', culture: 'Ancient Egyptians wrote with little pictures called hieroglyphs.', at: [30, 26.5] },
  { id: '686', code: 'sn', name: 'Senegal', capital: 'Dakar', continent: 'Africa', landmark: 'the pink Lake Retba', art: '🌸', culture: 'Drum music and wrestling are very popular.', at: [-14.5, 14.5] },
  { id: '404', code: 'ke', name: 'Kenya', capital: 'Nairobi', continent: 'Africa', landmark: 'the Maasai Mara reserve', art: '🦓', culture: 'Maasai people are known for red clothes and high jumping dances.', at: [38, 0.5] },
  { id: '710', code: 'za', name: 'South Africa', capital: 'Pretoria', continent: 'Africa', landmark: 'Table Mountain', art: '⛰️', culture: 'It has three capital cities and twelve official languages.', at: [24, -29] },
  { id: '450', code: 'mg', name: 'Madagascar', capital: 'Antananarivo', continent: 'Africa', landmark: 'the Avenue of the Baobabs', art: '🌳', culture: 'Wild lemurs live only on this island and its small neighbours.', at: [46.7, -19.5] },
  { id: '250', code: 'fr', name: 'France', capital: 'Paris', continent: 'Europe', landmark: 'the Eiffel Tower', art: '🗼', culture: 'France is famous for its bread, cheese and paintings.', at: [2.5, 46.6] },
  { id: '380', code: 'it', name: 'Italy', capital: 'Rome', continent: 'Europe', landmark: 'the Colosseum', art: '🍕', culture: 'Pizza was born in Naples. And Italy is shaped like a boot!', at: [12.8, 42.8] },
  { id: '724', code: 'es', name: 'Spain', capital: 'Madrid', continent: 'Europe', landmark: 'the Alhambra palace', art: '💃', culture: 'Flamenco mixes singing, guitar and dancing.', at: [-3.7, 40.2] },
  { id: '826', code: 'gb', name: 'United Kingdom', capital: 'London', continent: 'Europe', landmark: 'the Big Ben clock tower', art: '🕰️', culture: 'Red double-decker buses drive around London.', at: [-1.8, 53] },
  { id: '276', code: 'de', name: 'Germany', capital: 'Berlin', continent: 'Europe', landmark: 'the Brandenburg Gate', art: '🏛️', culture: 'Children get a big paper cone of treats on their first school day.', at: [10.3, 51] },
  { id: '300', code: 'gr', name: 'Greece', capital: 'Athens', continent: 'Europe', landmark: 'the Parthenon', art: '🏺', culture: 'The Olympic Games began here long ago.', at: [22, 39.5] },
  { id: '792', code: 'tr', name: 'Turkey', capital: 'Ankara', continent: 'Asia', landmark: 'the hot-air balloons of Cappadocia', art: '🎈', culture: 'The city of Istanbul sits on two continents.', at: [35, 39] },
  { id: '682', code: 'sa', name: 'Saudi Arabia', capital: 'Riyadh', continent: 'Asia', landmark: 'the holy city of Mecca', art: '🕋', culture: 'Millions of Muslims travel here for the pilgrimage called Hajj.', at: [45, 24] },
  { id: '356', code: 'in', name: 'India', capital: 'New Delhi', continent: 'Asia', landmark: 'the Taj Mahal', art: '🕌', culture: 'At the Holi festival, people throw bright coloured powder.', at: [79, 22] },
  { id: '156', code: 'cn', name: 'China', capital: 'Beijing', continent: 'Asia', landmark: 'the Great Wall', art: '🐉', culture: 'New Year is celebrated with lanterns and dragon dances.', at: [104, 35.5] },
  { id: '392', code: 'jp', name: 'Japan', capital: 'Tokyo', continent: 'Asia', landmark: 'Mount Fuji', art: '🗻', culture: 'In spring, families picnic under pink cherry trees.', at: [138, 36.5] },
  { id: '360', code: 'id', name: 'Indonesia', capital: 'Jakarta', continent: 'Asia', landmark: 'the Borobudur temple', art: '🛕', culture: 'Indonesia is made of more than 17,000 islands.', at: [113.5, -1] },
  { id: '036', code: 'au', name: 'Australia', capital: 'Canberra', continent: 'Oceania', landmark: 'the Great Barrier Reef', art: '🪸', culture: 'Aboriginal people have told stories with dot paintings and song.', at: [134, -25] },
  { id: '840', code: 'us', name: 'United States', capital: 'Washington, D.C.', continent: 'North America', landmark: 'the Statue of Liberty', art: '🗽', culture: 'Jazz music and basketball were both born here.', at: [-98, 39.5] },
  { id: '124', code: 'ca', name: 'Canada', capital: 'Ottawa', continent: 'North America', landmark: 'Niagara Falls', art: '🍁', culture: 'People make sweet syrup from maple trees.', at: [-105, 58] },
  { id: '484', code: 'mx', name: 'Mexico', capital: 'Mexico City', continent: 'North America', landmark: 'the pyramid of Chichén Itzá', art: '🌮', culture: 'On the Day of the Dead, families remember loved ones with flowers.', at: [-102, 23.7] },
  { id: '076', code: 'br', name: 'Brazil', capital: 'Brasília', continent: 'South America', landmark: 'the Amazon rainforest', art: '🌴', culture: 'The Rio Carnival is a giant party with samba dancing.', at: [-53, -10] },
  { id: '604', code: 'pe', name: 'Peru', capital: 'Lima', continent: 'South America', landmark: 'Machu Picchu', art: '🦙', culture: 'People weave colourful clothes from llama and alpaca wool.', at: [-75, -10] },
  { id: '032', code: 'ar', name: 'Argentina', capital: 'Buenos Aires', continent: 'South America', landmark: 'the Perito Moreno glacier', art: '🧊', culture: 'The tango dance started in the streets of Buenos Aires.', at: [-65, -35] },
]);
export const CONTINENTS: { name: Continent; at: [number, number]; fact: string }[] = loc([
  { name: 'Africa', at: [20, 5], fact: 'Africa has 54 countries and the largest hot desert, the Sahara.' },
  { name: 'Europe', at: [18, 52], fact: 'Europe is small but has more than 40 countries.' },
  { name: 'Asia', at: [90, 48], fact: 'Asia is the biggest continent, with the most people.' },
  { name: 'North America', at: [-102, 48], fact: 'North America goes from icy Greenland to warm Panama.' },
  { name: 'South America', at: [-60, -14], fact: 'South America has the Amazon, the biggest rainforest.' },
  { name: 'Oceania', at: [134, -25], fact: 'Oceania is Australia, New Zealand and thousands of islands.' },
  { name: 'Antarctica', at: [20, -80], fact: 'Antarctica is the coldest continent. Penguins live there, and scientists visit.' },
]);
export const OCEANS: { name: string; at: [number, number]; fact: string }[] = loc([
  { name: 'Atlantic Ocean', at: [-35, 22], fact: 'The Atlantic lies between the Americas, Europe and Africa.' },
  { name: 'Pacific Ocean', at: [-150, 5], fact: 'The Pacific is the biggest and deepest ocean.' },
  { name: 'Indian Ocean', at: [78, -22], fact: 'The Indian Ocean is the warmest ocean.' },
  { name: 'Southern Ocean', at: [-110, -62], fact: 'The Southern Ocean goes all the way around Antarctica.' },
  { name: 'Arctic Ocean', at: [0, 80], fact: 'The Arctic is the smallest ocean, partly covered with ice.' },
]);
export const GEO_QUIZ: Question[] = loc([
  { q: 'How many continents are there?', a: ['Seven', 'Three', 'Twenty'], why: 'Africa, Europe, Asia, North America, South America, Oceania and Antarctica.' },
  { q: 'Which ocean is the biggest?', a: ['The Pacific', 'The Arctic', 'The Indian'], why: 'The Pacific covers about a third of our planet.' },
  { q: 'What does a compass help you find?', a: ['Directions', 'The time', 'The weather'], why: 'A compass needle points north, so you can find your way.' },
]);
