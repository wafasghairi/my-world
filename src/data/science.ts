import { loc } from '../i18n';
import type { Question } from './quiz';
export interface Topic { id: string; question: string; art: string; keys: string[]; short: string; play: string; steps: string[]; quiz: Question[] }

export const TOPICS: Topic[] = loc([
  { id: 'rain', question: 'How does rain form?', art: '🌧️', keys: ['rain', 'cloud', 'clouds', 'evaporate', 'raining', 'pluie', 'nuage', 'nuages', 'pleut', 'مطر', 'غيوم', 'سحاب', 'غيمة', 'تمطر'],
    short: 'The sun warms the sea, and some water turns into invisible vapour that floats up. High in the cold sky it becomes tiny drops that make clouds. When the drops get big and heavy, they fall as rain!',
    play: 'Slide the sun to make it hotter and watch the water travel.',
    steps: ['The sun warms the sea. A little water turns into an invisible gas called water vapour and floats up.', 'High in the sky it is cold. The vapour turns back into tiny drops, and billions of drops together make a cloud.', 'The little drops bump and join together. When they are too heavy to float, they fall: it is raining!', 'Rain runs into rivers and back to the sea. Then the trip starts again. We call it the water cycle.'],
    quiz: [
      { q: 'What makes sea water rise into the sky?', a: ['Heat from the sun', 'Big fish', 'The moon pulling it'], why: 'The sun warms the water, so some of it turns into vapour and rises.' },
      { q: 'What are clouds made of?', a: ['Tiny drops of water or ice', 'Cotton', 'Smoke'], why: 'A cloud is billions of tiny water drops or ice crystals floating together.' },
      { q: 'When does rain fall?', a: ['When the drops get too heavy', 'When clouds get tired', 'When it is Monday'], why: 'Little drops join up until they are too heavy to float.' }] },
  { id: 'planes', question: 'How do airplanes fly?', art: '✈️', keys: ['plane', 'planes', 'airplane', 'airplanes', 'fly', 'wing', 'wings', 'avion', 'avions', 'vole', 'volent', 'ailes', 'aile', 'طائرة', 'طائرات', 'تطير', 'أجنحة', 'جناح'],
    short: 'Engines push a plane forward very fast. Air rushes past the wings, and the wings push that air down, so the air pushes the plane up. That push is called lift!',
    play: 'Push the speed up until there is enough lift to take off.',
    steps: ['The engines push the plane forward. This push is called thrust.', 'The wings are curved and a little tilted. As the plane speeds up, they push lots of air downwards.', 'When the wings push air down, the air pushes the wings up. This is called lift.', 'When lift is stronger than the weight of the plane, the plane leaves the ground. Up we go!'],
    quiz: [
      { q: 'What do we call the push that lifts a plane up?', a: ['Lift', 'Gravity', 'Magic'], why: 'Lift is the upward push the air gives the wings.' },
      { q: 'Why must a plane go fast before it takes off?', a: ['So enough air moves past the wings', 'To warm the seats', 'To wake the pilot'], why: 'More speed means more air pushed down, and that means more lift.' },
      { q: 'What pushes the plane forward?', a: ['Its engines', 'Its windows', 'The clouds'], why: 'Engines make thrust, which is the push forward.' }] },
  { id: 'sky', question: 'Why is the sky blue?', art: '🌤️', keys: ['sky', 'blue', 'sunset', 'ciel', 'bleu', 'bleue', 'coucher de soleil', 'سماء', 'زرقاء', 'أزرق', 'غروب'],
    short: 'Sunlight looks white, but it hides all the colours of the rainbow. When it goes through the air, blue light bounces around much more than the other colours, so we see blue everywhere!',
    play: 'Move the sun from noon to sunset and watch the light change.',
    steps: ['Sunlight looks white, but it is really a mix of all the rainbow colours.', 'The air around Earth is made of tiny bits of gas, much too small to see.', 'When sunlight hits the air, blue light bounces in every direction more than red light. So blue comes to our eyes from the whole sky.', 'At sunset the light crosses much more air. Most of the blue has bounced away, so orange and red are left.'],
    quiz: [
      { q: 'What colours are hidden in sunlight?', a: ['All the rainbow colours', 'Only yellow', 'Only blue'], why: 'White sunlight is a mix of every rainbow colour. A rainbow splits them apart!' },
      { q: 'Which colour bounces around the sky more?', a: ['Blue', 'Red', 'Orange'], why: 'The air scatters blue light much more than red light.' },
      { q: 'Why is a sunset orange?', a: ['The light crosses more air and the blue bounces away', 'The sun gets hungry', 'The sea paints it'], why: 'After a long trip through the air, mostly orange and red light is left.' }] },
  { id: 'plants', question: 'How do plants grow?', art: '🌱', keys: ['plant', 'plants', 'seed', 'seeds', 'flower', 'tree', 'trees', 'leaf', 'leaves', 'roots', 'plante', 'plantes', 'graine', 'graines', 'fleur', 'arbre', 'arbres', 'feuille', 'feuilles', 'racines', 'نبات', 'نباتات', 'بذرة', 'بذور', 'زهرة', 'شجرة', 'أشجار', 'أوراق', 'جذور'],
    short: 'A seed wakes up when it gets water and warmth. Roots drink water from the soil, and green leaves use sunlight, water and air to make food. That trick is called photosynthesis!',
    play: 'Give the seed water and sunshine. It needs both!',
    steps: ['Inside every seed sleeps a baby plant with a small packed lunch.', 'With water and warmth the seed wakes up. First a root grows down to drink.', 'Then a stem pushes up to find the light, and the leaves open.', 'Leaves use sunlight, water and air to make sugar, the plant’s food. This is photosynthesis. It also gives us oxygen to breathe!'],
    quiz: [
      { q: 'What grows first from most seeds?', a: ['The root', 'The flower', 'The fruit'], why: 'The root goes first, so the baby plant can drink.' },
      { q: 'What do leaves use to make food?', a: ['Sunlight, water and air', 'Sand and salt', 'Milk'], why: 'Leaves mix sunlight, water and air to make sugar.' },
      { q: 'What useful gas do plants give us?', a: ['Oxygen', 'Smoke', 'Steam'], why: 'Plants let out oxygen, and we need it to breathe.' }] },
  { id: 'body', question: 'How does the human body work?', art: '🫀', keys: ['body', 'heart', 'brain', 'lungs', 'stomach', 'bones', 'blood', 'breathe', 'muscle', 'muscles', 'corps', 'coeur', 'cerveau', 'poumons', 'estomac', 'os', 'sang', 'respire', 'muscles', 'جسم', 'قلب', 'دماغ', 'رئتان', 'رئة', 'معدة', 'عظام', 'دم', 'أتنفس', 'عضلات'],
    short: 'Your body is a team! The brain is the boss, the heart pumps blood, the lungs bring in air, the stomach mixes food, and the bones hold you up.',
    play: 'Tap each part of the body to find out its job.',
    steps: ['Your body is a team, and every part has a job. Your brain is the captain: it thinks, remembers and sends messages.', 'Your heart is a strong muscle, about as big as your fist. It pumps blood all around, day and night.', 'Your lungs fill with air like two balloons and give oxygen to your blood.', 'Your stomach turns food into a soft soup, so your body can take the energy. And your bones hold everything up!'],
    quiz: [
      { q: 'Which part pumps blood around the body?', a: ['The heart', 'The stomach', 'The nose'], why: 'The heart is a pump that never stops working.' },
      { q: 'About how big is your heart?', a: ['As big as your fist', 'As big as a football', 'As small as a pea'], why: 'Close your hand: your heart is about that size.' },
      { q: 'What do your lungs do?', a: ['Take oxygen from the air', 'Mix your food', 'Help you hear'], why: 'Lungs pass oxygen from the air into your blood.' }] },
  { id: 'magnets', question: 'How do magnets work?', art: '🧲', keys: ['magnet', 'magnets', 'magnetic', 'iron', 'pole', 'poles', 'aimant', 'aimants', 'magnetique', 'fer', 'مغناطيس', 'مغانط', 'حديد', 'قطب'],
    short: 'Every magnet has a north pole and a south pole. Different poles pull together, and same poles push apart. Magnets also pull things made of iron.',
    play: 'Flip the magnet, then slide it closer. Pull or push?',
    steps: ['A magnet has an invisible force around it. We call it a magnetic field.', 'Every magnet has two ends: a north pole and a south pole.', 'North and south pull together. Two norths, or two souths, push each other away!', 'Magnets pull things with iron in them, like paper clips. They do not pull wood, plastic or gold. And the Earth is a giant magnet: that is why a compass works.'],
    quiz: [
      { q: 'What happens when north meets south?', a: ['They pull together', 'They push apart', 'They fall asleep'], why: 'Opposite poles attract each other.' },
      { q: 'Which one will stick to a magnet?', a: ['An iron nail', 'A wooden spoon', 'A plastic cup'], why: 'Magnets attract iron, not wood or plastic.' },
      { q: 'Why does a compass point north?', a: ['Because Earth is like a big magnet', 'Because north is cold', 'Because of the wind'], why: 'The compass needle is a tiny magnet that lines up with Earth’s magnetic field.' }] },
]);
