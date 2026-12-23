import { loc } from '../i18n';
import type { Emotion, Look } from '../state/types';

export interface Option { id: string; name: string; needs?: number }
export const SKINS = ['#FBDCC4', '#F2C29B', '#E0A47C', '#C98A5E', '#A96C43', '#8A5433', '#653B24', '#46291B'];
export const EYE_COLORS = ['#6B3F1D', '#2A1A12', '#3E7CB1', '#3F8F5B', '#7A8794', '#8A5BB5', '#C2842D'];
export const HAIR_COLORS = ['#2B1B14', '#4A2D1C', '#7A4A25', '#B9702F', '#E3B04B', '#C4472B', '#8D8F98', '#E8378C', '#3D7BE0', '#7B4FC9', '#2BA58B'];
export const CLOTH_COLORS = ['#1F86C9', '#E8378C', '#FFC530', '#3DAA5C', '#F2703D', '#7B4FC9', '#17A2A6', '#D93A3A', '#FFFDF7', '#28335A'];

export const FACES: Option[] = loc([{ id: 'round', name: 'Round' }, { id: 'oval', name: 'Oval' }, { id: 'square', name: 'Square' }, { id: 'heart', name: 'Heart shape' }, { id: 'wide', name: 'Wide' }]);
export const EYES: Option[] = loc([{ id: 'round', name: 'Round eyes' }, { id: 'big', name: 'Big' }, { id: 'almond', name: 'Almond' }, { id: 'sleepy', name: 'Dreamy' }, { id: 'lash', name: 'Lashes' }, { id: 'dot', name: 'Button' }]);
export const BROWS: Option[] = loc([{ id: 'soft', name: 'Soft' }, { id: 'thick', name: 'Thick' }, { id: 'arched', name: 'Arched' }, { id: 'straight', name: 'Straight' }, { id: 'short', name: 'Short brows' }]);
export const HAIRS: Option[] = loc([
  { id: 'curly', name: 'Curly' }, { id: 'short', name: 'Short' }, { id: 'spiky', name: 'Spiky' }, { id: 'fade', name: 'Buzz' },
  { id: 'side', name: 'Side sweep' }, { id: 'afro', name: 'Afro' }, { id: 'bob', name: 'Bob' }, { id: 'long', name: 'Long' },
  { id: 'wavy', name: 'Long waves' }, { id: 'ponytail', name: 'Ponytail' }, { id: 'braids', name: 'Braids' }, { id: 'buns', name: 'Buns' },
  { id: 'hijab', name: 'Hijab' }, { id: 'none', name: 'No hair' },
]);
export const OUTFITS: Option[] = loc([
  { id: 'explorer', name: 'Explorer' }, { id: 'tshirt', name: 'T-shirt' }, { id: 'hoodie', name: 'Hoodie' }, { id: 'dress', name: 'Dress' },
  { id: 'football', name: 'Football kit' }, { id: 'scientist', name: 'Scientist' }, { id: 'jebba', name: 'Jebba' },
  { id: 'astronaut', name: 'Astronaut', needs: 15 }, { id: 'hero', name: 'Superhero', needs: 30 }, { id: 'wizard', name: 'Wizard', needs: 50 },
]);
export const SHOES: Option[] = loc([{ id: 'sneakers', name: 'Sneakers' }, { id: 'boots', name: 'Boots' }, { id: 'sandals', name: 'Sandals' }, { id: 'rocket', name: 'Rocket boots', needs: 25 }]);
export const HEADWEAR: Option[] = loc([{ id: 'none', name: 'None' }, { id: 'cap', name: 'Cap' }, { id: 'chechia', name: 'Chechia' }, { id: 'headphones', name: 'Headphones' }, { id: 'bow', name: 'Bow' }, { id: 'flower', name: 'Flower' }, { id: 'sunhat', name: 'Sun hat' }, { id: 'wizardhat', name: 'Wizard hat', needs: 40 }, { id: 'crown', name: 'Crown', needs: 60 }]);
export const EYEWEAR: Option[] = loc([{ id: 'none', name: 'None' }, { id: 'glasses', name: 'Round glasses' }, { id: 'square', name: 'Square glasses' }, { id: 'sunglasses', name: 'Sunglasses' }, { id: 'goggles', name: 'Goggles', needs: 20 }]);
export const EXTRAS: Option[] = loc([{ id: 'none', name: 'None' }, { id: 'backpack', name: 'Backpack' }, { id: 'scarf', name: 'Scarf' }, { id: 'medal', name: 'Medal' }, { id: 'bowtie', name: 'Bow tie' }, { id: 'cape', name: 'Cape', needs: 35 }, { id: 'wings', name: 'Wings', needs: 80 }]);
export const EXPRESSIONS = loc<{ id: Emotion; name: string }[]>([{ id: 'happy', name: 'Happy' }, { id: 'excited', name: 'Excited' }, { id: 'cool', name: 'Confident' }, { id: 'calm', name: 'Calm' }, { id: 'cheeky', name: 'Cheeky' }]);
export const VOICES: (Option & { pitch: number; rate: number })[] = loc([
  { id: 'bright', name: 'Bright', pitch: 1.1, rate: 0.95 },
  { id: 'calm', name: 'Calm', pitch: 1.0, rate: 0.85 },
  { id: 'deep', name: 'Deep', pitch: 0.85, rate: 0.9 },
  { id: 'tiny', name: 'Tiny', pitch: 1.4, rate: 1.0 },
]);

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export function randomLook(stars: number, base: Look): Look {
  const open = (o: Option[]) => pick(o.filter((x) => (x.needs ?? 0) <= stars)).id;
  return {
    ...base, face: open(FACES), skin: pick(SKINS), eyes: open(EYES), eyeColor: pick(EYE_COLORS), brows: open(BROWS),
    hair: open(HAIRS), hairColor: pick(HAIR_COLORS), outfit: open(OUTFITS), outfitColor: pick(CLOTH_COLORS),
    shoes: open(SHOES), shoeColor: pick(CLOTH_COLORS), headwear: open(HEADWEAR), eyewear: open(EYEWEAR), extra: open(EXTRAS),
    expression: pick(EXPRESSIONS).id,
  };
}
