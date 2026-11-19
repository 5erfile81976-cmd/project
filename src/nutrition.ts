import type { CalorieGoal, Gender, Lifestyle, Profile } from './types';

export interface MacroTargets {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

const ACTIVITY_FACTOR: Record<Lifestyle, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const GOAL_INFO: {
  value: CalorieGoal;
  label: string;
  emoji: string;
  description: string;
  factor: number;
}[] = [
  {
    value: 'maintain',
    label: 'Поддержание веса',
    emoji: '⚖️',
    description: 'Удержать текущий вес',
    factor: 1.0,
  },
  {
    value: 'gain',
    label: 'Набор массы',
    emoji: '💪',
    description: 'Профицит ~12% для роста мышц',
    factor: 1.12,
  },
  {
    value: 'lose',
    label: 'Похудение',
    emoji: '🔥',
    description: 'Дефицит ~15%',
    factor: 0.85,
  },
];

// Базовый обмен по формуле ВОЗ (не требует роста, только пол/вес/возраст).
function bmrByWho(gender: Gender, weightKg: number, age: number): number {
  let male = 0;
  let female = 0;
  if (age <= 30) {
    male = 15.3 * weightKg + 679;
    female = 14.7 * weightKg + 496;
  } else if (age <= 60) {
    male = 11.6 * weightKg + 879;
    female = 8.7 * weightKg + 829;
  } else {
    male = 13.5 * weightKg + 487;
    female = 10.5 * weightKg + 596;
  }
  if (gender === 'male') return male;
  if (gender === 'female') return female;
  return (male + female) / 2;
}

const PROTEIN_PER_KG: Record<CalorieGoal, number> = {
  maintain: 1.6,
  gain: 1.8,
  lose: 2.0,
};

const FAT_PER_KG: Record<CalorieGoal, number> = {
  maintain: 1.0,
  gain: 1.0,
  lose: 0.8,
};

export function calcTargets(profile: Profile, goal: CalorieGoal): MacroTargets {
  const bmr = bmrByWho(profile.gender, profile.weightKg, profile.age);
  const tdee = bmr * ACTIVITY_FACTOR[profile.lifestyle];
  const factor = GOAL_INFO.find((g) => g.value === goal)?.factor ?? 1;
  const kcal = Math.round(tdee * factor);

  const protein = Math.round(profile.weightKg * PROTEIN_PER_KG[goal]);
  const fat = Math.round(profile.weightKg * FAT_PER_KG[goal]);
  const remaining = kcal - protein * 4 - fat * 9;
  const carbs = Math.max(0, Math.round(remaining / 4));

  return { kcal, protein, fat, carbs };
}

export function goalLabel(value: CalorieGoal): string {
  return GOAL_INFO.find((g) => g.value === value)?.label ?? value;
}
