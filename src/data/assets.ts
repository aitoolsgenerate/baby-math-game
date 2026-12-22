import babyMascotImg from '../assets/images/baby_mascot_1797940592693.jpg';
import heroMeadowImg from '../assets/images/hero_math_meadow_1797940592127.jpg';
import starTrophyImg from '../assets/images/badge_star_trophy_1797940594052.jpg';
import cuteFriendsImg from '../assets/images/cute_friends_banner_1797940592986.jpg';
import type { GameMeta, LearningLevel, ShapeId } from '../types/game';

export const APP_IMAGES = {
  mascot: babyMascotImg,
  meadow: heroMeadowImg,
  trophy: starTrophyImg,
  friends: cuteFriendsImg,
};

export interface MathItemType {
  id: string;
  emoji: string;
  nameEn: string;
  pluralEn: string;
  nameUr: string;
  pluralUr: string;
  bg: string;
  accent: string;
  category: 'fruit' | 'animal' | 'toy' | 'sky';
}

export const MATH_ITEMS: MathItemType[] = [
  { id: 'apple', emoji: '🍎', nameEn: 'apple', pluralEn: 'apples', nameUr: 'سیب', pluralUr: 'سیب', bg: '#FEE2E2', accent: '#EF4444', category: 'fruit' },
  { id: 'banana', emoji: '🍌', nameEn: 'banana', pluralEn: 'bananas', nameUr: 'کیلا', pluralUr: 'کیلے', bg: '#FEF3C7', accent: '#EAB308', category: 'fruit' },
  { id: 'strawberry', emoji: '🍓', nameEn: 'strawberry', pluralEn: 'strawberries', nameUr: 'اسٹرابیری', pluralUr: 'اسٹرابیریز', bg: '#FFE4E6', accent: '#F43F5E', category: 'fruit' },
  { id: 'orange', emoji: '🍊', nameEn: 'orange', pluralEn: 'oranges', nameUr: 'مالٹا', pluralUr: 'مالٹے', bg: '#FFEDD5', accent: '#F97316', category: 'fruit' },
  { id: 'star', emoji: '⭐', nameEn: 'star', pluralEn: 'stars', nameUr: 'ستارہ', pluralUr: 'ستارے', bg: '#FEF9C3', accent: '#F59E0B', category: 'sky' },
  { id: 'balloon', emoji: '🎈', nameEn: 'balloon', pluralEn: 'balloons', nameUr: 'غبارہ', pluralUr: 'غبارے', bg: '#FFE4E6', accent: '#E11D48', category: 'toy' },
  { id: 'ball', emoji: '⚽', nameEn: 'ball', pluralEn: 'balls', nameUr: 'گیند', pluralUr: 'گیندیں', bg: '#E0F2FE', accent: '#0284C7', category: 'toy' },
  { id: 'teddy', emoji: '🧸', nameEn: 'teddy bear', pluralEn: 'teddy bears', nameUr: 'ٹیڈی بیئر', pluralUr: 'ٹیڈی بیئرز', bg: '#FEF3C7', accent: '#B45309', category: 'toy' },
  { id: 'duck', emoji: '🦆', nameEn: 'duck', pluralEn: 'ducks', nameUr: 'بطخ', pluralUr: 'بطخیں', bg: '#ECFCCB', accent: '#65A30D', category: 'animal' },
  { id: 'bunny', emoji: '🐰', nameEn: 'bunny', pluralEn: 'bunnies', nameUr: 'خرگوش', pluralUr: 'خرگوش', bg: '#F3E8FF', accent: '#9333EA', category: 'animal' },
  { id: 'kitten', emoji: '🐱', nameEn: 'kitten', pluralEn: 'kittens', nameUr: 'بلی کا بچہ', pluralUr: 'بلی کے بچے', bg: '#FFEDD5', accent: '#EA580C', category: 'animal' },
  { id: 'car', emoji: '🚗', nameEn: 'toy car', pluralEn: 'toy cars', nameUr: 'کھلونا گاڑی', pluralUr: 'کھلونا گاڑیاں', bg: '#DBEAFE', accent: '#2563EB', category: 'toy' },
  { id: 'butterfly', emoji: '🦋', nameEn: 'butterfly', pluralEn: 'butterflies', nameUr: 'تتلی', pluralUr: 'تتلیاں', bg: '#E0E7FF', accent: '#4F46E5', category: 'animal' },
  { id: 'cupcake', emoji: '🧁', nameEn: 'cupcake', pluralEn: 'cupcakes', nameUr: 'کپ کیک', pluralUr: 'کپ کیکس', bg: '#FCE7F3', accent: '#DB2777', category: 'fruit' },
];

export const SHAPE_LIST: {
  id: ShapeId;
  nameEn: string;
  nameUr: string;
  color: string;
  shadow: string;
}[] = [
  { id: 'circle', nameEn: 'Circle', nameUr: 'دائرہ', color: '#F43F5E', shadow: '#BE123C' },
  { id: 'square', nameEn: 'Square', nameUr: 'مربع', color: '#0EA5E9', shadow: '#0369A1' },
  { id: 'triangle', nameEn: 'Triangle', nameUr: 'مثلث', color: '#10B981', shadow: '#047857' },
  { id: 'rectangle', nameEn: 'Rectangle', nameUr: 'مستطیل', color: '#F59E0B', shadow: '#B45309' },
  { id: 'star', nameEn: 'Star', nameUr: 'ستارہ', color: '#EAB308', shadow: '#A16207' },
  { id: 'heart', nameEn: 'Heart', nameUr: 'دل', color: '#EC4899', shadow: '#BE185D' },
  { id: 'oval', nameEn: 'Oval', nameUr: 'بیضوی', color: '#8B5CF6', shadow: '#6D28D9' },
  { id: 'diamond', nameEn: 'Diamond', nameUr: 'ہیرا', color: '#06B6D4', shadow: '#0E7490' },
];

export const BLOCK_COLORS = [
  { bg: '#F43F5E', shadow: '#BE123C' },
  { bg: '#F97316', shadow: '#C2410C' },
  { bg: '#EAB308', shadow: '#A16207' },
  { bg: '#10B981', shadow: '#047857' },
  { bg: '#0EA5E9', shadow: '#0369A1' },
  { bg: '#6366F1', shadow: '#4338CA' },
  { bg: '#8B5CF6', shadow: '#6D28D9' },
  { bg: '#EC4899', shadow: '#BE185D' },
  { bg: '#14B8A6', shadow: '#0F766E' },
  { bg: '#FB7185', shadow: '#E11D48' },
];

export const GAMES_META: GameMeta[] = [
  {
    id: 'counting',
    titleEn: 'Counting Objects',
    titleUr: 'چیزیں گنیں',
    subtitleEn: 'Count fruits, toys & animals 1–10',
    subtitleUr: 'پھل، کھلونے اور جانور گنیں',
    color: '#F43F5E',
    shadowColor: '#BE123C',
    softBg: '#FFF1F2',
    textColor: '#9F1239',
    recommendedLevel: 'beginner',
    minUnlockStars: 0,
    iconKey: 'counting',
  },
  {
    id: 'numbers',
    titleEn: 'Number Recognition',
    titleUr: 'نمبر پہچان',
    subtitleEn: 'Flashcards, matching & 1–20',
    subtitleUr: 'فلیش کارڈز اور 1 سے 20 تک نمبر',
    color: '#0EA5E9',
    shadowColor: '#0369A1',
    softBg: '#F0F9FF',
    textColor: '#075985',
    recommendedLevel: 'beginner',
    minUnlockStars: 0,
    iconKey: 'numbers',
  },
  {
    id: 'addition',
    titleEn: 'Baby Addition',
    titleUr: 'آسان جمع',
    subtitleEn: 'Join groups together to add',
    subtitleUr: 'چیزیں ملا کر جمع کرنا سیکھیں',
    color: '#10B981',
    shadowColor: '#047857',
    softBg: '#ECFDF5',
    textColor: '#065F46',
    recommendedLevel: 'intermediate',
    minUnlockStars: 0,
    iconKey: 'addition',
  },
  {
    id: 'subtraction',
    titleEn: 'Baby Subtraction',
    titleUr: 'آسان تفریق',
    subtitleEn: 'Watch items fly away & count left',
    subtitleUr: 'کم ہونے والی چیزیں دیکھ کر گنیں',
    color: '#F97316',
    shadowColor: '#C2410C',
    softBg: '#FFF7ED',
    textColor: '#9A3412',
    recommendedLevel: 'advanced',
    minUnlockStars: 0,
    iconKey: 'subtraction',
  },
  {
    id: 'shapes',
    titleEn: 'Shape Matching',
    titleUr: 'اشکال ملائیں',
    subtitleEn: 'Drag & match 8 bright shapes',
    subtitleUr: '8 رنگین اشکال کو جگہ پر رکھیں',
    color: '#8B5CF6',
    shadowColor: '#6D28D9',
    softBg: '#F5F3FF',
    textColor: '#5B21B6',
    recommendedLevel: 'beginner',
    minUnlockStars: 0,
    iconKey: 'shapes',
  },
  {
    id: 'big-small',
    titleEn: 'Big and Small',
    titleUr: 'بڑا اور چھوٹا',
    subtitleEn: 'Compare sizes by drag or tap',
    subtitleUr: 'بڑی اور چھوٹی چیز پہچانیں',
    color: '#EC4899',
    shadowColor: '#BE185D',
    softBg: '#FDF2F8',
    textColor: '#9D174D',
    recommendedLevel: 'beginner',
    minUnlockStars: 0,
    iconKey: 'big-small',
  },
  {
    id: 'missing-numbers',
    titleEn: 'Missing Numbers',
    titleUr: 'غائب نمبر',
    subtitleEn: 'Fill in the missing spot 1–20',
    subtitleUr: 'ترتیب میں غائب نمبر بھریں',
    color: '#EAB308',
    shadowColor: '#A16207',
    softBg: '#FEFCE8',
    textColor: '#854D0E',
    recommendedLevel: 'intermediate',
    minUnlockStars: 0,
    iconKey: 'missing-numbers',
  },
  {
    id: 'number-puzzle',
    titleEn: 'Number Puzzle',
    titleUr: 'نمبر پزل',
    subtitleEn: 'Put scrambled numbers in order',
    subtitleUr: 'بکھرے ہوئے نمبروں کو ترتیب دیں',
    color: '#14B8A6',
    shadowColor: '#0F766E',
    softBg: '#F0FDFA',
    textColor: '#115E59',
    recommendedLevel: 'intermediate',
    minUnlockStars: 0,
    iconKey: 'number-puzzle',
  },
  {
    id: 'count-match',
    titleEn: 'Count & Match',
    titleUr: 'گنیں اور ملائیں',
    subtitleEn: 'Connect object groups to numbers',
    subtitleUr: 'گروپ کو صحیح نمبر سے ملائیں',
    color: '#6366F1',
    shadowColor: '#4338CA',
    softBg: '#EEF2FF',
    textColor: '#3730A3',
    recommendedLevel: 'intermediate',
    minUnlockStars: 0,
    iconKey: 'count-match',
  },
  {
    id: 'more-less',
    titleEn: 'More or Less',
    titleUr: 'زیادہ یا کم',
    subtitleEn: 'Compare more, fewer & equal',
    subtitleUr: 'زیادہ، کم اور برابر کی پہچان',
    color: '#06B6D4',
    shadowColor: '#0E7490',
    softBg: '#ECFEFF',
    textColor: '#155E75',
    recommendedLevel: 'intermediate',
    minUnlockStars: 0,
    iconKey: 'more-less',
  },
  {
    id: 'number-tracing',
    titleEn: 'Number Tracing',
    titleUr: 'نمبر لکھنا سیکھیں',
    subtitleEn: 'Trace dotted numbers 0 to 9',
    subtitleUr: '0 سے 9 تک نقطوں پر لکھیں',
    color: '#D946EF',
    shadowColor: '#A21CAF',
    softBg: '#FDF4FF',
    textColor: '#86198F',
    recommendedLevel: 'beginner',
    minUnlockStars: 0,
    iconKey: 'number-tracing',
  },
  {
    id: 'math-quiz',
    titleEn: 'Math Quiz',
    titleUr: 'ریاضی کوئز',
    subtitleEn: '5 or 10 fun mixed challenges',
    subtitleUr: '5 یا 10 مزے دار سوالات',
    color: '#F59E0B',
    shadowColor: '#B45309',
    softBg: '#FFFBEB',
    textColor: '#92400E',
    recommendedLevel: 'advanced',
    minUnlockStars: 0,
    iconKey: 'math-quiz',
  },
];

export interface BadgeDef {
  id: string;
  titleEn: string;
  titleUr: string;
  descEn: string;
  descUr: string;
  emoji: string;
  color: string;
}

export const BADGE_DEFS: BadgeDef[] = [
  { id: 'first-star', titleEn: 'First Star', titleUr: 'پہلا ستارہ', descEn: 'Finish your first game', descUr: 'پہلا کھیل مکمل کریں', emoji: '🌟', color: '#F59E0B' },
  { id: 'counter-pro', titleEn: 'Happy Counter', titleUr: 'ماہر گننے والا', descEn: 'Collect 10 stars', descUr: '10 ستارے حاصل کریں', emoji: '🍎', color: '#F43F5E' },
  { id: 'shape-finder', titleEn: 'Shape Explorer', titleUr: 'اشکال کا دوست', descEn: 'Complete Shape Matching', descUr: 'اشکال والا کھیل مکمل کریں', emoji: '🔷', color: '#8B5CF6' },
  { id: 'writer-star', titleEn: 'Little Writer', titleUr: 'ننھا لکھاری', descEn: 'Trace 3 different numbers', descUr: '3 نمبر ٹریس کریں', emoji: '✏️', color: '#D946EF' },
  { id: 'math-hero', titleEn: 'Math Explorer', titleUr: 'ریاضی ہیرو', descEn: 'Play 5 different games', descUr: '5 مختلف کھیل کھیلیں', emoji: '🏆', color: '#10B981' },
  { id: 'quiz-champ', titleEn: 'Quiz Star', titleUr: 'کوئز چیمپئن', descEn: 'Finish the Math Quiz', descUr: 'ریاضی کوئز مکمل کریں', emoji: '🎓', color: '#0EA5E9' },
  { id: 'super-collector', titleEn: 'Gold Collector', titleUr: 'سونے کے سکے', descEn: 'Earn 100 coins', descUr: '100 سکے جمع کریں', emoji: '🪙', color: '#EAB308' },
  { id: 'daily-winner', titleEn: 'Daily Star', titleUr: 'روزانہ کی جیت', descEn: 'Finish a daily challenge', descUr: 'روزانہ چیلنج پورا کریں', emoji: '🌈', color: '#EC4899' },
];

export const LEVEL_INFO: Record<
  LearningLevel,
  {
    labelEn: string;
    labelUr: string;
    ageEn: string;
    ageUr: string;
    rangeEn: string;
    maxNum: number;
    descEn: string;
    descUr: string;
    color: string;
  }
> = {
  beginner: {
    labelEn: 'Beginner',
    labelUr: 'ابتدائی',
    ageEn: 'Age 2–3',
    ageUr: 'عمر 2–3 سال',
    rangeEn: 'Numbers 1–5',
    maxNum: 5,
    descEn: 'Gentle counting, basic shapes & big/small',
    descUr: 'آسان گنتی، بنیادی اشکال اور بڑا چھوٹا',
    color: '#10B981',
  },
  intermediate: {
    labelEn: 'Intermediate',
    labelUr: 'درمیانہ',
    ageEn: 'Age 3–4',
    ageUr: 'عمر 3–4 سال',
    rangeEn: 'Numbers 1–10',
    maxNum: 10,
    descEn: 'Counting, matching, simple addition & sequences',
    descUr: 'گننا، ملانا، آسان جمع اور ترتیب',
    color: '#0EA5E9',
  },
  advanced: {
    labelEn: 'Advanced',
    labelUr: 'اعلیٰ',
    ageEn: 'Age 4–6',
    ageUr: 'عمر 4–6 سال',
    rangeEn: 'Numbers 1–20',
    maxNum: 20,
    descEn: 'Addition, subtraction, sequences 1–20 & quiz',
    descUr: 'جمع، تفریق، 1 سے 20 ترتیب اور کوئز',
    color: '#8B5CF6',
  },
};

export const PRAISE_PHRASES_EN = [
  'Awesome job!',
  'Yay! You did it!',
  'Super smart!',
  'Wonderful!',
  'High five, superstar!',
  'Brilliant!',
];

export const PRAISE_PHRASES_UR = [
  'شاباش! بہت اچھے!',
  'زبردست! آپ نے کر دکھایا!',
  'بہت خوب!',
  'واہ! کمال کر دیا!',
];

export const GENTLE_TRY_AGAIN_EN = [
  'Nice try! Count again!',
  'Almost! Let us try one more time!',
  'You are doing great! Try another one.',
];

export const GENTLE_TRY_AGAIN_UR = [
  'دوبارہ کوشش کریں!',
  'کوئی بات نہیں، ایک بار پھر گنیں!',
  'تقریباً ٹھیک تھا! دوبارہ دیکھیں۔',
];
