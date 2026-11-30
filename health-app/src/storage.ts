import type {
  Account,
  CalorieGoal,
  DailyCheckIn,
  FoodItem,
  Habit,
  MealEntry,
  Profile,
  ThemeMode,
  TodoItem,
} from './types';
import { DEFAULT_HABITS } from './constants';

const KEY = 'live-easy:state:v3';
const V2_KEY = 'live-easy:state:v2';
const V1_KEY = 'live-easy:user:v1';

export interface AppState {
  account: Account | null;
  profile: Profile | null;
  theme: ThemeMode;
  calorieGoal: CalorieGoal;
  mealPlan: Record<string, MealEntry[]>;
  customFoods: FoodItem[];
  water: Record<string, number>;
  checkIns: Record<string, DailyCheckIn>;
  habits: Habit[];
  todos: TodoItem[];
  focusSessions: number;
}

export const DEFAULT_STATE: AppState = {
  account: null,
  profile: null,
  theme: 'light',
  calorieGoal: 'maintain',
  mealPlan: {},
  customFoods: [],
  water: {},
  checkIns: {},
  habits: DEFAULT_HABITS,
  todos: [],
  focusSessions: 0,
};

function normalizeMeals(
  mealPlan?: Record<string, Partial<MealEntry>[]>,
): Record<string, MealEntry[]> {
  if (!mealPlan || typeof mealPlan !== 'object') return {};
  const out: Record<string, MealEntry[]> = {};
  for (const [date, list] of Object.entries(mealPlan)) {
    if (!Array.isArray(list)) continue;
    out[date] = list.map((m, idx) => ({
      id: m.id ?? `migrated-${date}-${idx}`,
      name: m.name ?? 'Блюдо',
      emoji: m.emoji ?? '🍽️',
      slot: m.slot ?? 'lunch',
      grams: Number(m.grams ?? 100),
      kcal: Number(m.kcal ?? 0),
      protein: Number(m.protein ?? 0),
      fat: Number(m.fat ?? 0),
      carbs: Number(m.carbs ?? 0),
      eaten: Boolean(m.eaten),
    }));
  }
  return out;
}

function migrateLegacy(): AppState | null {
  try {
    const rawV2 = localStorage.getItem(V2_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<AppState> & {
        mealPlan?: Record<string, Partial<MealEntry>[]>;
      };
      return {
        ...DEFAULT_STATE,
        account: parsed.account ?? null,
        profile: parsed.profile ?? null,
        calorieGoal: parsed.calorieGoal ?? 'maintain',
        mealPlan: normalizeMeals(parsed.mealPlan),
        water: parsed.water ?? {},
      };
    }

    const rawV1 = localStorage.getItem(V1_KEY);
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as {
        account?: Account;
        profile?: Profile | null;
      };
      if (!parsed?.account) return null;
      return {
        ...DEFAULT_STATE,
        account: parsed.account,
        profile: parsed.profile ?? null,
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState> & {
        mealPlan?: Record<string, Partial<MealEntry>[]>;
      };
      return {
        ...DEFAULT_STATE,
        ...parsed,
        mealPlan: normalizeMeals(parsed.mealPlan),
        habits: Array.isArray(parsed.habits) ? parsed.habits : DEFAULT_HABITS,
        todos: Array.isArray(parsed.todos) ? parsed.todos : [],
        customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
      };
    }
  } catch {
    // fallback to migration
  }
  const migrated = migrateLegacy();
  if (migrated) {
    saveState(migrated);
    return migrated;
  }
  return DEFAULT_STATE;
}

export function saveState(state: AppState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearState(): void {
  localStorage.removeItem(KEY);
  localStorage.removeItem(V2_KEY);
  localStorage.removeItem(V1_KEY);
}

export function parseImportedState(jsonText: string): AppState | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<AppState> & {
      mealPlan?: Record<string, Partial<MealEntry>[]>;
    };
    if (!parsed || typeof parsed !== 'object' || !parsed.account || !parsed.profile) {
      return null;
    }
    return {
      ...DEFAULT_STATE,
      ...parsed,
      mealPlan: normalizeMeals(parsed.mealPlan),
      habits: Array.isArray(parsed.habits) ? parsed.habits : DEFAULT_HABITS,
      todos: Array.isArray(parsed.todos) ? parsed.todos : [],
      customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
    };
  } catch {
    return null;
  }
}
