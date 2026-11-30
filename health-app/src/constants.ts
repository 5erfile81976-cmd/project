import type {
  Gender,
  Habit,
  Lifestyle,
  MealSlot,
  TaskCategory,
} from './types';

export interface GenderOption {
  value: Gender;
  label: string;
  emoji: string;
}

export interface LifestyleOption {
  value: Lifestyle;
  label: string;
  description: string;
  emoji: string;
}

export const GENDER_OPTIONS: GenderOption[] = [
  { value: 'male', label: 'Мужской', emoji: '👨' },
  { value: 'female', label: 'Женский', emoji: '👩' },
  { value: 'other', label: 'Другой', emoji: '🧑' },
];

export const LIFESTYLE_OPTIONS: LifestyleOption[] = [
  {
    value: 'sedentary',
    label: 'Сидячий',
    description: 'Мало движения, в основном сидячая работа',
    emoji: '🪑',
  },
  {
    value: 'light',
    label: 'Лёгкая активность',
    description: 'Редкие прогулки или лёгкая зарядка',
    emoji: '🚶',
  },
  {
    value: 'moderate',
    label: 'Умеренная',
    description: 'Тренировки 2–3 раза в неделю',
    emoji: '🏃',
  },
  {
    value: 'active',
    label: 'Активная',
    description: 'Регулярные тренировки или подвижная работа',
    emoji: '🏋️',
  },
  {
    value: 'very_active',
    label: 'Очень активная',
    description: 'Интенсивные нагрузки почти каждый день',
    emoji: '🔥',
  },
];

export const MEAL_SLOTS: {
  value: MealSlot;
  label: string;
  emoji: string;
  hint: string;
}[] = [
  { value: 'breakfast', label: 'Завтрак', emoji: '🌅', hint: '07:00–10:30' },
  { value: 'lunch', label: 'Обед', emoji: '☀️', hint: '12:00–15:00' },
  { value: 'dinner', label: 'Ужин', emoji: '🌙', hint: '18:00–21:00' },
  { value: 'snack', label: 'Перекус', emoji: '🍏', hint: 'В течение дня' },
];

export const TASK_CATEGORIES: {
  value: TaskCategory;
  label: string;
  emoji: string;
}[] = [
  { value: 'health', label: 'Здоровье', emoji: '💚' },
  { value: 'work', label: 'Дела', emoji: '💼' },
  { value: 'home', label: 'Дом и быт', emoji: '🏡' },
  { value: 'personal', label: 'Личное', emoji: '✨' },
];

export const MOOD_OPTIONS: { value: number; emoji: string; label: string }[] = [
  { value: 1, emoji: '😫', label: 'Тяжело' },
  { value: 2, emoji: '😕', label: 'Так себе' },
  { value: 3, emoji: '🙂', label: 'Нормально' },
  { value: 4, emoji: '😊', label: 'Хорошо' },
  { value: 5, emoji: '🤩', label: 'Супер!' },
];

export const DEFAULT_HABITS: Habit[] = [
  {
    id: 'habit-morning-stretch',
    title: 'Утренняя разминка 10 мин',
    emoji: '🧘',
    completedDates: [],
  },
  {
    id: 'habit-walk',
    title: 'Прогулка на свежем воздухе',
    emoji: '🌳',
    completedDates: [],
  },
  {
    id: 'habit-no-screen',
    title: 'Без экрана за 40 мин до сна',
    emoji: '📵',
    completedDates: [],
  },
  {
    id: 'habit-vitamins',
    title: 'Витамины / полезный перекус',
    emoji: '💊',
    completedDates: [],
  },
];

export function genderLabel(value: Gender): string {
  return GENDER_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

export function lifestyleLabel(value: Lifestyle): string {
  return LIFESTYLE_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

export function yearsWord(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'год';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'года';
  return 'лет';
}

export function daysWord(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'день';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'дня';
  return 'дней';
}

export function greetingByHour(date = new Date()): string {
  const h = date.getHours();
  if (h >= 5 && h < 12) return 'Доброе утро';
  if (h >= 12 && h < 18) return 'Добрый день';
  if (h >= 18 && h < 23) return 'Добрый вечер';
  return 'Доброй ночи';
}
