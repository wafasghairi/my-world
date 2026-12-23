import type { Lang } from '../state/types';

export interface Word {
  id: string;
  art: string;
  word: Record<Lang, string>;
  meaning: Record<Lang, string>;
  /** The target word is wrapped in {braces} so games can blank it out. */
  example: Record<Lang, string>;
}

type Row = [art: string, en: [string, string, string], fr: [string, string, string], ar: [string, string, string]];

const ROWS: Row[] = [
  ['🤩', ['amazing', 'something wonderful or surprising', 'The magic show was {amazing}!'], ['incroyable', 'très étonnant et merveilleux', 'Le spectacle de magie est {incroyable} !'], ['مدهش', 'شيء رائع يثير العجب', 'هذا العرض السحري {مدهش}!']],
  ['🧭', ['adventure', 'an exciting trip or experience', 'We went on an {adventure} in the forest.'], ['aventure', 'un voyage ou une expérience passionnante', 'Nous vivons une {aventure} dans la forêt.'], ['مغامرة', 'رحلة أو تجربة مثيرة', 'عشنا {مغامرة} في الغابة.']],
  ['🦁', ['brave', 'not afraid to do hard things', 'The {brave} lion protected its family.'], ['courageux', 'qui n’a pas peur des choses difficiles', 'Le lion {courageux} protège sa famille.'], ['شجاع', 'لا يخاف من الأمور الصعبة', 'الأسد {شجاع} ويحمي عائلته.']],
  ['🗝️', ['secret', 'something only a few people know', 'I will tell you a {secret}.'], ['secret', 'une chose que peu de gens savent', 'Je vais te dire un {secret}.'], ['سر', 'شيء لا يعرفه إلا القليل من الناس', 'هذا {سر} بيني وبينك.']],
  ['🌉', ['bridge', 'a road built over water or a valley', 'The {bridge} goes over the river.'], ['pont', 'un passage construit au-dessus de l’eau', 'Le {pont} passe au-dessus de la rivière.'], ['جسر', 'طريق مبني فوق الماء', 'عبرنا النهر فوق {جسر} طويل.']],

  ['🧐', ['curious', 'wanting to know and learn more', 'The {curious} cat looked inside the box.'], ['curieux', 'qui veut savoir et apprendre', 'Le chat {curieux} regarde dans la boîte.'], ['فضولي', 'يحب أن يعرف ويتعلم', 'القط {فضولي} وينظر داخل الصندوق.']],
  ['🏝️', ['island', 'land with water all around it', 'We sailed to a small {island}.'], ['île', 'une terre entourée d’eau', 'Le bateau arrive sur une petite {île}.'], ['جزيرة', 'أرض يحيط بها الماء', 'وصل القارب إلى {جزيرة} صغيرة.']],
  ['💎', ['treasure', 'gold, jewels or very special things', 'The pirates found a {treasure}.'], ['trésor', 'de l’or, des bijoux ou des choses précieuses', 'Les pirates trouvent un {trésor}.'], ['كنز', 'ذهب وجواهر أو أشياء ثمينة', 'وجد القراصنة {كنز} الملك.']],
  ['🤝', ['promise', 'words that say you will surely do something', 'I made a {promise} to help my friend.'], ['promesse', 'des mots pour dire qu’on fera vraiment quelque chose', 'Je fais une {promesse} à mon ami.'], ['وعد', 'كلام نقول به إننا سنفعل شيئا بالتأكيد', 'هذا {وعد} مني لصديقي.']],
  ['⛈️', ['storm', 'very bad weather with wind and rain', 'The {storm} shook the trees.'], ['tempête', 'un très mauvais temps avec du vent et de la pluie', 'La {tempête} secoue les arbres.'], ['عاصفة', 'طقس سيئ فيه ريح قوية ومطر', 'هبت {عاصفة} قوية في الليل.']],

  ['🐢', ['patient', 'able to wait without getting upset', 'Be {patient}, the cake is almost ready.'], ['patient', 'qui sait attendre sans s’énerver', 'Sois {patient}, le gâteau est presque prêt.'], ['صبور', 'يستطيع الانتظار دون غضب', 'أنا {صبور} وأنتظر دوري.']],
  ['🔭', ['discover', 'to find something for the first time', 'Scientists {discover} new stars.'], ['découvrir', 'trouver quelque chose pour la première fois', 'Je veux {découvrir} une nouvelle étoile.'], ['يكتشف', 'يجد شيئا لأول مرة', 'العالم {يكتشف} نجما جديدا.']],
  ['🏰', ['castle', 'a big strong building for kings and queens', 'The queen lives in a {castle}.'], ['château', 'une grande maison de rois et de reines', 'La reine habite dans un {château}.'], ['قلعة', 'بناء كبير وقوي للملوك', 'يعيش الملك في {قلعة} عالية.']],
  ['🎁', ['generous', 'happy to share and give to others', 'My {generous} sister shares her toys.'], ['généreux', 'qui aime partager et donner', 'Mon frère {généreux} partage ses jouets.'], ['كريم', 'يحب أن يعطي ويشارك الآخرين', 'أخي {كريم} ويشارك ألعابه.']],
  ['🌋', ['volcano', 'a mountain that can pour out hot lava', 'Smoke came out of the {volcano}.'], ['volcan', 'une montagne qui peut cracher de la lave', 'De la fumée sort du {volcan}.'], ['بركان', 'جبل يمكن أن تخرج منه حمم ساخنة', 'خرج الدخان من {بركان} كبير.']],

  ['🪶', ['light', 'easy to lift, not heavy', 'A feather is very {light}.'], ['léger', 'facile à porter, pas lourd', 'Un ballon est très {léger}.'], ['خفيف', 'سهل الحمل وليس ثقيلا', 'الريش {خفيف} جدا.']],
  ['🧗', ['climb', 'to go up using hands and feet', 'Monkeys {climb} tall trees.'], ['grimper', 'monter avec les mains et les pieds', 'Le singe aime {grimper} aux arbres.'], ['يتسلق', 'يصعد بيديه وقدميه', 'القرد {يتسلق} الشجرة.']],
  ['🏜️', ['desert', 'a very dry place with little rain', 'Camels live in the {desert}.'], ['désert', 'un endroit très sec où il pleut peu', 'Le chameau vit dans le {désert}.'], ['صحراء', 'مكان جاف جدا قليل المطر', 'يعيش الجمل في {صحراء} واسعة.']],
  ['🌙', ['quiet', 'with very little noise', 'The house is {quiet} at night.'], ['silencieux', 'sans aucun bruit', 'La nuit, le jardin est {silencieux}.'], ['هادئ', 'ليس فيه ضجيج', 'البيت {هادئ} في الليل.']],
  ['🛠️', ['repair', 'to fix something that is broken', 'Dad will {repair} my bike.'], ['réparer', 'remettre en bon état une chose cassée', 'Papa va {réparer} mon vélo.'], ['يصلح', 'يعيد الشيء المكسور كما كان', 'أبي {يصلح} دراجتي.']],

  ['🏆', ['victory', 'when you win something', 'The team danced after their {victory}.'], ['victoire', 'quand on gagne', 'L’équipe fête sa {victoire}.'], ['فوز', 'عندما نربح', 'احتفل الفريق بعد {فوز} جميل.']],
  ['🌊', ['wave', 'water that rises and rolls in the sea', 'A big {wave} splashed the boat.'], ['vague', 'de l’eau qui se lève et roule dans la mer', 'Une grande {vague} mouille le bateau.'], ['موجة', 'ماء يرتفع ويتحرك في البحر', 'ضربت القارب {موجة} كبيرة.']],
  ['🐜', ['tiny', 'very, very small', 'An ant is {tiny}.'], ['minuscule', 'très, très petit', 'Un grain de sable est {minuscule}.'], ['ضئيل', 'صغير جدا جدا', 'حجم النملة {ضئيل} جدا.']],
  ['🐘', ['enormous', 'very, very big', 'The elephant is {enormous}.'], ['énorme', 'très, très grand', 'L’éléphant est {énorme}.'], ['ضخم', 'كبير جدا جدا', 'الفيل حيوان {ضخم}.']],
  ['🗺️', ['map', 'a drawing that shows where places are', 'The {map} shows the way home.'], ['carte', 'un dessin qui montre où sont les lieux', 'La {carte} montre le chemin.'], ['خريطة', 'رسم يبين أماكن الأشياء', 'معي {خريطة} تدلنا على الطريق.']],

  ['🫶', ['kind', 'caring and nice to others', 'It is {kind} to help people.'], ['gentil', 'doux et bon avec les autres', 'Mon voisin est très {gentil}.'], ['لطيف', 'طيب مع الآخرين', 'جارنا رجل {لطيف}.']],
  ['🌾', ['harvest', 'collecting food that has grown', 'Farmers are busy during the {harvest}.'], ['récolte', 'le moment où l’on ramasse ce qui a poussé', 'La {récolte} des olives commence.'], ['حصاد', 'جمع ما نما في الحقل', 'هذا وقت {حصاد} القمح.']],
  ['👤', ['shadow', 'the dark shape made when you block light', 'My {shadow} follows me in the sun.'], ['ombre', 'la forme sombre quand on bloque la lumière', 'Mon {ombre} me suit au soleil.'], ['ظل', 'شكل داكن يظهر عندما نحجب الضوء', 'للشجرة {ظل} كبير.']],
  ['🎶', ['melody', 'a tune made of musical notes', 'She sang a sweet {melody}.'], ['mélodie', 'une suite de notes de musique', 'Elle chante une jolie {mélodie}.'], ['لحن', 'أنغام موسيقية جميلة', 'سمعنا {لحن} العود الجميل.']],
  ['🕳️', ['deep', 'going a long way down', 'The ocean is very {deep}.'], ['profond', 'qui descend très bas', 'Le puits est {profond}.'], ['عميق', 'ينزل بعيدا إلى الأسفل', 'البحر {عميق} جدا.']],

  ['🧠', ['imagine', 'to make a picture in your mind', '{Imagine} a dragon made of candy.'], ['imaginer', 'créer une image dans sa tête', 'Je peux {imaginer} un dragon en sucre.'], ['يتخيل', 'يرسم صورة في عقله', 'الطفل {يتخيل} تنينا من الحلوى.']],
  ['🚢', ['journey', 'travelling from one place to another', 'The {journey} by ship took three days.'], ['voyage', 'aller d’un endroit à un autre', 'Le {voyage} en bateau dure trois jours.'], ['رحلة', 'الانتقال من مكان إلى آخر', 'كانت {رحلة} السفينة طويلة.']],
  ['🧊', ['freeze', 'to turn into ice', 'Water will {freeze} when it is very cold.'], ['geler', 'se changer en glace', 'L’eau va {geler} cette nuit.'], ['يتجمد', 'يصير جليدا', 'الماء {يتجمد} في البرد الشديد.']],
  ['🐺', ['wild', 'living free in nature', 'Wolves are {wild} animals.'], ['sauvage', 'qui vit libre dans la nature', 'Le loup est un animal {sauvage}.'], ['بري', 'يعيش حرا في الطبيعة', 'الذئب حيوان {بري}.']],
  ['🏠', ['neighbour', 'a person who lives near you', 'Our {neighbour} gave us oranges.'], ['voisin', 'une personne qui habite près de chez toi', 'Notre {voisin} nous donne des oranges.'], ['جار', 'شخص يسكن قربك', 'لنا {جار} طيب.']],

  ['🔥', ['danger', 'something that could hurt you', 'Fire can be a {danger}.'], ['danger', 'une chose qui peut faire mal', 'Attention, il y a un {danger} !'], ['خطر', 'شيء قد يؤذيك', 'انتبه، النار {خطر}!']],
  ['🪞', ['reflection', 'the picture you see in a mirror or water', 'I saw my {reflection} in the lake.'], ['reflet', 'l’image qu’on voit dans un miroir ou dans l’eau', 'Je vois mon {reflet} dans le lac.'], ['انعكاس', 'الصورة التي نراها في المرآة أو الماء', 'رأيت {انعكاس} القمر في البحيرة.']],
  ['🧺', ['gather', 'to bring things together', 'We {gather} flowers in a basket.'], ['ramasser', 'prendre des choses et les mettre ensemble', 'On va {ramasser} des fleurs.'], ['يجمع', 'يضع الأشياء معا', 'الولد {يجمع} الزهور في السلة.']],
  ['🏛️', ['ancient', 'very, very old', 'We visited an {ancient} temple.'], ['ancien', 'très vieux', 'Nous visitons un temple {ancien}.'], ['قديم', 'مر عليه زمن طويل', 'هذا البيت {قديم} جدا.']],
  ['😌', ['proud', 'happy about something good you did', 'I am {proud} of my drawing.'], ['fier', 'content de ce qu’on a réussi', 'Je suis {fier} de mon dessin.'], ['فخور', 'سعيد بما أنجزه', 'أنا {فخور} برسمي.']],

  ['🌱', ['grow', 'to become bigger', 'Plants {grow} in the sun.'], ['grandir', 'devenir plus grand', 'La plante va {grandir} au soleil.'], ['ينمو', 'يصير أكبر', 'النبات {ينمو} تحت الشمس.']],
  ['🧳', ['traveller', 'a person who goes to many places', 'The {traveller} carried a big bag.'], ['voyageur', 'une personne qui visite beaucoup de lieux', 'Le {voyageur} porte un grand sac.'], ['مسافر', 'شخص يذهب إلى أماكن كثيرة', 'وصل {مسافر} يحمل حقيبة.']],
  ['🐝', ['busy', 'having a lot to do', 'The {busy} bees make honey.'], ['occupé', 'qui a beaucoup de choses à faire', 'Papa est {occupé} dans la cuisine.'], ['مشغول', 'عنده أعمال كثيرة', 'أبي {مشغول} في المطبخ.']],
  ['🌈', ['colourful', 'having many colours', 'The parrot has {colourful} feathers.'], ['coloré', 'qui a beaucoup de couleurs', 'Le perroquet est très {coloré}.'], ['ملون', 'فيه ألوان كثيرة', 'الببغاء طائر {ملون}.']],
  ['🧩', ['solve', 'to find the answer', 'Can you {solve} this puzzle?'], ['résoudre', 'trouver la réponse', 'Peux-tu {résoudre} cette énigme ?'], ['يحل', 'يجد الجواب', 'أحمد {يحل} اللغز بسرعة.']],

  ['🏔️', ['peak', 'the very top of a mountain', 'Snow covers the {peak}.'], ['sommet', 'le point le plus haut d’une montagne', 'La neige couvre le {sommet}.'], ['قمة', 'أعلى نقطة في الجبل', 'وصلنا إلى {قمة} الجبل.']],
  ['🤫', ['whisper', 'to speak very softly', 'We {whisper} in the library.'], ['chuchoter', 'parler tout doucement', 'Il faut {chuchoter} à la bibliothèque.'], ['يهمس', 'يتكلم بصوت منخفض جدا', 'الولد {يهمس} في المكتبة.']],
  ['🛡️', ['protect', 'to keep safe from harm', 'A helmet will {protect} your head.'], ['protéger', 'garder à l’abri du mal', 'Le casque sert à {protéger} la tête.'], ['يحمي', 'يبعد الأذى', 'هذا القناع {يحمي} الوجه.']],
  ['🌅', ['horizon', 'the line where the sky meets the sea', 'The sun sets on the {horizon}.'], ['horizon', 'la ligne où le ciel touche la mer', 'Le soleil descend à l’{horizon}.'], ['أفق', 'الخط الذي تلتقي فيه السماء بالبحر', 'غابت الشمس وراء {أفق} البحر.']],
  ['🎨', ['create', 'to make something new', 'Artists {create} beautiful pictures.'], ['créer', 'faire quelque chose de nouveau', 'J’aime {créer} des dessins.'], ['يبدع', 'يصنع شيئا جديدا وجميلا', 'الرسام {يبدع} لوحات جميلة.']],

  ['🦉', ['wise', 'knowing a lot and making good choices', 'The {wise} owl gave good advice.'], ['sage', 'qui sait beaucoup et choisit bien', 'Le vieux {sage} donne de bons conseils.'], ['حكيم', 'يعرف الكثير ويحسن الاختيار', 'جدي رجل {حكيم}.']],
  ['🧲', ['attract', 'to pull something closer', 'Magnets {attract} iron.'], ['attirer', 'faire venir vers soi', 'L’aimant peut {attirer} le fer.'], ['يجذب', 'يسحب الشيء نحوه', 'المغناطيس {يجذب} الحديد.']],
  ['🌳', ['forest', 'a large place full of trees', 'Deer live in the {forest}.'], ['forêt', 'un grand lieu plein d’arbres', 'Le cerf vit dans la {forêt}.'], ['غابة', 'مكان كبير مليء بالأشجار', 'يعيش الغزال في {غابة} خضراء.']],
  ['🙏', ['grateful', 'feeling thankful', 'I am {grateful} for my family.'], ['reconnaissant', 'qui veut dire merci', 'Je suis {reconnaissant} envers mes parents.'], ['ممتن', 'يشعر بالشكر', 'أنا {ممتن} لعائلتي.']],
  ['⚖️', ['fair', 'treating everyone the same way', 'Taking turns is {fair}.'], ['juste', 'qui traite tout le monde pareil', 'Partager en deux, c’est {juste}.'], ['عادل', 'يعامل الجميع بالتساوي', 'الحكم {عادل} مع الفريقين.']],

  ['🕯️', ['glow', 'to give a soft light', 'Fireflies {glow} in the dark.'], ['briller', 'donner de la lumière', 'Les étoiles vont {briller} ce soir.'], ['يتوهج', 'يعطي ضوءا ناعما', 'الفانوس {يتوهج} في الظلام.']],
  ['🐙', ['clever', 'quick to learn and understand', 'The {clever} octopus opened the jar.'], ['malin', 'qui comprend vite et trouve des idées', 'Le renard {malin} trouve une idée.'], ['ذكي', 'يفهم ويتعلم بسرعة', 'الأخطبوط حيوان {ذكي}.']],
  ['🏺', ['fragile', 'easy to break', 'Be careful, the vase is {fragile}.'], ['fragile', 'qui se casse facilement', 'Attention, ce vase est {fragile}.'], ['هش', 'سهل الكسر', 'انتبه، هذا الإناء {هش}.']],
  ['🌬️', ['breeze', 'a soft, gentle wind', 'A cool {breeze} came from the sea.'], ['brise', 'un petit vent doux', 'Une {brise} fraîche vient de la mer.'], ['نسيم', 'ريح خفيفة ولطيفة', 'هب {نسيم} البحر علينا.']],
  ['🎯', ['goal', 'something you want to reach', 'My {goal} is to read ten books.'], ['objectif', 'une chose que l’on veut atteindre', 'Mon {objectif} est de lire dix livres.'], ['هدف', 'شيء نريد أن نصل إليه', 'عندي {هدف} وهو قراءة عشرة كتب.']],
];

export const WORDS: Word[] = ROWS.map(([art, en, fr, ar]) => ({
  id: en[0], art,
  word: { en: en[0], fr: fr[0], ar: ar[0] },
  meaning: { en: en[1], fr: fr[1], ar: ar[1] },
  example: { en: en[2], fr: fr[2], ar: ar[2] },
}));
export const wordById = (id: string) => WORDS.find((w) => w.id === id);
export const plainExample = (s: string) => s.replace(/[{}]/g, '');

export { LANG_NAMES } from '../i18n';
