import type { Gender, Lifestyle } from './types';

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
