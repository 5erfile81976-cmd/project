export type Gender = 'male' | 'female' | 'other';

export type Lifestyle =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type CalorieGoal = 'maintain' | 'gain' | 'lose';

export type Tab = 'home' | 'nutrition' | 'water' | 'life' | 'stats';

export type ThemeMode = 'light' | 'dark';

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type TaskCategory = 'health' | 'work' | 'home' | 'personal';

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
  stepGoal?: number;
  sleepGoalHours?: number;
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
  custom?: boolean;
}

export interface MealEntry {
  id: string;
  name: string;
  emoji: string;
  slot: MealSlot;
  grams: number;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  eaten: boolean;
}

export interface Habit {
  id: string;
  title: string;
  emoji: string;
  completedDates: string[];
}

export interface TodoItem {
  id: string;
  title: string;
  category: TaskCategory;
  priority: boolean;
  done: boolean;
  date: string;
}

export interface DailyCheckIn {
  mood: number; // 1..5
  energy: number; // 1..5
  sleepHours: number;
  steps: number;
  note?: string;
}
