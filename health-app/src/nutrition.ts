import type { CalorieGoal, FoodItem, Gender, Lifestyle, MealSlot, Profile } from './types';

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
    value: 'lose',
    label: 'Похудение',
    emoji: '🔥',
    description: 'Мягкий дефицит ~15%',
    factor: 0.85,
  },
  {
    value: 'maintain',
    label: 'Поддержание',
    emoji: '⚖️',
    description: 'Баланс энергии и веса',
    factor: 1.0,
  },
  {
    value: 'gain',
    label: 'Набор массы',
    emoji: '💪',
    description: 'Профицит ~12% для роста',
    factor: 1.12,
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

export function calcWaterTarget(profile: Profile): number {
  const base = profile.weightKg * 30;
  const activityBonus =
    profile.lifestyle === 'active'
      ? 350
      : profile.lifestyle === 'very_active'
        ? 550
        : profile.lifestyle === 'moderate'
          ? 200
          : 0;
  return Math.round((base + activityBonus) / 50) * 50;
}

export function goalLabel(value: CalorieGoal): string {
  return GOAL_INFO.find((g) => g.value === value)?.label ?? value;
}

export interface SuggestedComboItem {
  food: FoodItem;
  grams: number;
  slot: MealSlot;
}

/** Подбирает сбалансированный приём пищи из каталога под указанный слот. */
export function buildBalancedMeal(
  foods: FoodItem[],
  slot: MealSlot,
  remainingKcal: number,
): SuggestedComboItem[] {
  const byId = (id: string) => foods.find((f) => f.id === id);

  if (slot === 'breakfast') {
    const oats = byId('oatmeal');
    const eggs = byId('egg');
    const banana = byId('banana');
    const items: SuggestedComboItem[] = [];
    if (oats) items.push({ food: oats, grams: 220, slot });
    if (eggs) items.push({ food: eggs, grams: 110, slot });
    if (banana && remainingKcal > 450) items.push({ food: banana, grams: 100, slot });
    return items;
  }

  if (slot === 'lunch') {
    const chicken = byId('chicken-breast');
    const buckwheat = byId('buckwheat');
    const salad = byId('veg-salad');
    const items: SuggestedComboItem[] = [];
    if (chicken) items.push({ food: chicken, grams: 160, slot });
    if (buckwheat) items.push({ food: buckwheat, grams: 180, slot });
    if (salad) items.push({ food: salad, grams: 150, slot });
    return items;
  }

  if (slot === 'dinner') {
    const salmon = byId('salmon') ?? byId('turkey');
    const broccoli = byId('broccoli');
    const cucumber = byId('cucumber');
    const items: SuggestedComboItem[] = [];
    if (salmon) items.push({ food: salmon, grams: 150, slot });
    if (broccoli) items.push({ food: broccoli, grams: 180, slot });
    if (cucumber) items.push({ food: cucumber, grams: 120, slot });
    return items;
  }

  const yogurt = byId('greek-yogurt') ?? byId('cottage-5');
  const apple = byId('apple');
  const almond = byId('almond');
  const items: SuggestedComboItem[] = [];
  if (yogurt) items.push({ food: yogurt, grams: 150, slot });
  if (apple) items.push({ food: apple, grams: 130, slot });
  if (almond && remainingKcal > 350) items.push({ food: almond, grams: 20, slot });
  return items;
}
