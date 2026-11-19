export type Gender = 'male' | 'female' | 'other';

export type Lifestyle =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type CalorieGoal = 'maintain' | 'gain' | 'lose';

export type Tab = 'home' | 'nutrition' | 'water';

export type FoodCategory =
  | 'protein'
  | 'carbs'
  | 'vegetables'
  | 'fruits'
  | 'dairy'
  | 'snacks'
  | 'dishes';

export interface Account {
  name: string;
  email: string;
}

export interface Profile {
  gender: Gender;
  weightKg: number;
  age: number;
  lifestyle: Lifestyle;
}

export interface FoodItem {
  id: string;
  name: string;
  emoji: string;
  category: FoodCategory;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface MealEntry {
  id: string;
  name: string;
  emoji: string;
  grams: number;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  eaten: boolean;
}
