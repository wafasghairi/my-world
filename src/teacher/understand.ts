/** What a child's message is about, in English, French or Arabic. All three always work, because children mix them. */
export const normalise = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/(^|[^\p{L}])([ldjmtscn]|qu)[’'](?=\p{L})/gu, '$1$2 ') // l'eau -> l eau
    .replace(/[’'`]/g, '').replace(/œ/g, 'oe').replace(/(\p{L})-(?=\p{L})/gu, '$1 ').replace(/[^\p{L}\p{N}+\-*x\s]/gu, ' ').replace(/\s+/g, ' ').trim();

const PREFIX = ['', 'ال', 'وال', 'بال', 'لل', 'و', 'ب', 'ل'];
/** Whole words only. Arabic words are also found behind "the", "and", "in the"... */
export const has = (t: string, keys: readonly string[]) => keys.some((k) => {
  const n = normalise(k);
  if (!n) return false;
  if (!/[\u0600-\u06FF]/.test(n)) return ` ${t} `.includes(` ${n} `);
  const bare = n.replace(/^ال/, '');
  return PREFIX.some((p) => ` ${t} `.includes(` ${p}${bare} `));
});

export type Topic = 'danger' | 'sad' | 'loss' | 'next' | 'joke' | 'hello' | 'how' | 'myName' | 'words' | 'yourName' | 'thanks' | 'bye' | 'ask' | 'meaning';
const LATIN: Record<Topic, RegExp> = {
  danger: /\b(hurts? me|hit me|hits me|touch(ed|es)? me|scared|afraid|kill me|kill myself|bully|bullied|bullying|want to die|me (fait|font|fais) (du |tres |trop )?mal|m a fait (du )?mal|me frappe(nt|s)?|m a frappe|me tape(nt|s)?|me poussent?|me pousse|m embete(nt)?|me menace(nt)?|m a tape|me touche(nt)?|m a touche|j ai (tres |trop |si )?peur|harcele\w*|harcelement|(envie de|veux) mourir|me tuer|se moque(nt)? de moi)\b/,
  sad: /\b(i am|im|i feel|feeling|je suis|je me sens) (so |very |a bit |a little |si |tres |un peu |trop )?(sad|angry|lonely|tired|upset|bored|triste|en colere|fachee?|seule?|fatiguee?|enervee?)\b|\bje m ennuie\b/,
  loss: /\b(my|our|mon|ma|notre) .*\b(died|is dead|est morte?|est decedee?)\b/,
  next: /^(next|skip|next word|another word|continue|suivant|mot suivant|un autre mot|passer|passe|continuer|on continue)$/,
  joke: /\b(joke|funny|blague|blagues|rigolo|drole)\b/,
  hello: /^(hi|hello|hey|good morning|salut|bonjour|bonsoir|coucou|salam|marhaba|aslema)\b/,
  how: /\b(how are you|comment vas tu|comment tu vas|comment ca va|ca va)\b/,
  myName: /\b(what is|whats|do you know|remember) my name\b|\bwho am i\b|\bcomment je m appelle\b|\b(mon prenom|qui suis je)\b/,
  words: /\b(teach|learn|give|new|today|apprend\w*|donne|nouveaux?|aujourd ?hui)\b.*\b(words?|mots?)\b/,
  yourName: /\b(your name|who are you|comment tu t appelles|comment t appelles|ton nom|qui es tu|tu es qui)\b/,
  thanks: /\b(thank you|thanks|merci|choukran)\b/,
  bye: /^(bye|goodbye|see you|au revoir|a bientot|a demain)\b/,
  ask: /^(what|why|how|where|who|when|which|tell me|do|does|is|are|can|quoi|pourquoi|comment|ou|qui|quand|combien|quel\w*|qu|c est quoi|parle moi|dis moi|raconte|est ce|peux tu|tu connais)\b/,
  meaning: /\b(mean|means|meaning|what|define|veut dire|signifie|le sens|c est quoi)\b/,
};
const ARABIC: Record<Topic, string[]> = {
  danger: ['يضربني', 'ضربني', 'يضربونني', 'ضربوني', 'تضربني', 'ضربتني', 'يؤذيني', 'يؤذونني', 'آذاني', 'يلمسني', 'لمسني', 'خائف', 'خائفة', 'خايف', 'خايفة', 'أخاف', 'يتنمر', 'يتنمرون', 'التنمر', 'أريد أن أموت', 'أقتل نفسي', 'يقتلني', 'يسخرون مني', 'يسخر مني', 'يدفعني', 'يهددني', 'يهددونني'],
  sad: ['أنا حزين', 'أنا حزينة', 'حزين جدا', 'حزينة جدا', 'أشعر بالحزن', 'أنا غاضب', 'أنا غاضبة', 'أنا متعب', 'أنا متعبة', 'أشعر بالملل', 'أشعر بالوحدة', 'أنا وحيد', 'أنا وحيدة'],
  loss: ['مات', 'ماتت', 'توفي', 'توفيت'],
  next: [], joke: ['نكتة', 'نكت', 'أضحكني'], hello: [], how: ['كيف حالك', 'كيف أنت', 'شنو أحوالك'],
  myName: ['ما اسمي', 'من أنا', 'ما هو اسمي', 'هل تعرف اسمي'], words: ['كلمات جديدة', 'كلمة جديدة', 'كلمات اليوم', 'علمني كلمات', 'علمني كلمة'],
  yourName: ['ما اسمك', 'من أنت', 'ما هو اسمك'], thanks: ['شكرا'], bye: ['مع السلامة', 'إلى اللقاء', 'وداعا'],
  ask: [], meaning: ['معنى', 'تعني', 'يعني', 'ما'],
};
const ARABIC_START: Partial<Record<Topic, RegExp>> = {
  next: /^(التالي|التاليه|الكلمه التاليه|كلمه اخري|اكمل|نكمل)$/,
  hello: /^(مرحبا|اهلا|السلام عليكم|سلام|صباح الخير|مساء الخير|عسلامه)( |$)/,
  ask: /^(ما|ماذا|لماذا|لم|كيف|اين|من|متي|هل|كم|اي|اخبرني|حدثني|احك لي|قل لي)( |$)/,
};
/** `t` must already be normalised. */
export const about = (t: string, topic: Topic) => LATIN[topic].test(t) || !!ARABIC_START[topic]?.test(t) || has(t, ARABIC[topic]);

/** Phone numbers, addresses and passwords stay private: checked on the device, before anything could be sent. */
export function isPrivate(text: string): boolean {
  const t = normalise(text);
  return /(\p{Nd}[\s.-]?){7,}/u.test(text) || /\S+@\S+\.\S+/.test(text)
    || /\bmy (phone|address|password|email|phone number)\b|\bi live (at|on)\b/.test(t)
    || /\b(mon|mes) (numero|telephone|adresse|mot de passe|email|mail|code)\b|\bj habite (au|rue|dans la rue|\d)/.test(t)
    || has(t, ['رقمي', 'رقم هاتفي', 'هاتفي', 'عنواني', 'كلمة السر', 'كلمة المرور', 'أسكن في شارع', 'بريدي']);
}
