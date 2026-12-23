import { loc } from '../i18n';
export const HEROES = loc(['a curious dragon', 'a tiny robot', 'a brave fennec fox', 'a singing camel', 'a sleepy astronaut', 'a shy ghost']);
export const PLACES = loc(['a floating island', 'a city under the sea', 'a forest of giant mushrooms', 'a castle made of clouds', 'the far side of the moon', 'a market full of magic lamps']);
export const OBJECTS = loc(['a key that hums', 'a map that changes', 'a door with no wall', 'a jar of starlight', 'a talking umbrella', 'a book with one empty page']);
export const PROBLEMS = loc(['all the colours have disappeared', 'nobody can remember how to laugh', 'the moon is stuck in a tree', 'a storm has stolen the music', 'everything is slowly shrinking', 'the bridge home has vanished']);
export const CHALLENGES = loc([
  { art: '🐘🦋', text: 'Invent a new animal by mixing two animals. What is its name, and what does it eat?' },
  { art: '🏫', text: 'Design a school of the future. What is the most fun room?' },
  { art: '🥪', text: 'Invent the strangest sandwich in the world. Would you try it?' },
  { art: '🚲', text: 'A bicycle has a secret button. What happens when you press it?' },
  { art: '☁️', text: 'You can walk on clouds for one day. Where do you go first?' },
  { art: '🎵', text: 'Invent a holiday that does not exist. How do people celebrate it?' },
  { art: '👟', text: 'Your shoes can talk! What do they complain about?' },
  { art: '📦', text: 'You have only a cardboard box and some string. What will you build?' },
]);
/** Scenes to describe. `words` are the things in the picture that the teacher can recognise in the child's text. */
export const PICTURES = [
  { id: 'beach', title: 'A day at the beach', words: { sun: ['sun', 'sunny', 'soleil', 'شمس', 'الشمس'], sea: ['sea', 'water', 'ocean', 'wave', 'waves', 'mer', 'eau', 'vague', 'vagues', 'بحر', 'ماء', 'موج', 'أمواج'], boat: ['boat', 'ship', 'sailboat', 'bateau', 'voilier', 'قارب', 'سفينة', 'مركب'], umbrella: ['umbrella', 'parasol', 'parasol', 'مظلة', 'شمسية'], crab: ['crab', 'crabe', 'سلطعون', 'سرطان'], ball: ['ball', 'ballon', 'balle', 'كرة'], sand: ['sand', 'beach', 'sable', 'plage', 'رمل', 'رمال', 'شاطئ'] } },
  { id: 'forest', title: 'Night in the forest', words: { moon: ['moon', 'lune', 'قمر'], owl: ['owl', 'bird', 'hibou', 'chouette', 'oiseau', 'بومة', 'طائر'], tent: ['tent', 'camping', 'tente', 'camping', 'خيمة', 'تخييم'], fire: ['fire', 'campfire', 'flames', 'feu', 'flammes', 'نار', 'لهب'], trees: ['tree', 'trees', 'forest', 'arbre', 'arbres', 'foret', 'شجرة', 'أشجار', 'شجر', 'غابة'], fox: ['fox', 'renard', 'ثعلب'], stars: ['star', 'stars', 'etoile', 'etoiles', 'نجمة', 'نجوم', 'نجم'] } },
  { id: 'market', title: 'The busy market', words: { oranges: ['orange', 'oranges', 'fruit', 'fruits', 'orange', 'fruits', 'برتقال', 'فواكه', 'فاكهة'], cat: ['cat', 'kitten', 'chat', 'chaton', 'قط', 'قطة'], lamps: ['lamp', 'lamps', 'lantern', 'lanterns', 'lampe', 'lampes', 'lanterne', 'lanternes', 'مصباح', 'مصابيح', 'فانوس', 'فوانيس'], flowers: ['flower', 'flowers', 'fleur', 'fleurs', 'زهرة', 'زهور', 'ورد', 'وردة'], fish: ['fish', 'poisson', 'poissons', 'سمك', 'سمكة', 'أسماك'], bread: ['bread', 'baguette', 'pain', 'خبز'], carpet: ['carpet', 'rug', 'tapis', 'سجادة', 'زربية', 'سجاد'] } },
] as const;
