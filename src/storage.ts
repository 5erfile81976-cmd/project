import type { Account, CalorieGoal, MealEntry, Profile } from './types';

const KEY = 'live-easy:state:v2';
const OLD_KEY = 'live-easy:user:v1';

export interface AppState {
  account: Account | null;
  profile: Profile | null;
  calorieGoal: CalorieGoal;
  mealPlan: Record<string, MealEntry[]>;
  water: Record<string, number>;
}

export const DEFAULT_STATE: AppState = {
  account: null,
  profile: null,
  calorieGoal: 'maintain',
  mealPlan: {},
  water: {},
};

function migrateOld(): AppState | null {
  try {
    const raw = localStorage.getItem(OLD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { account?: Account; profile?: Profile | null };
    localStorage.removeItem(OLD_KEY);
    if (!parsed?.account) return null;
    return {
      ...DEFAULT_STATE,
      account: parsed.account,
      profile: parsed.profile ?? null,
    };
  } catch {
    return null;
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      return { ...DEFAULT_STATE, ...parsed };
    }
  } catch {
    // переходим к миграции / значениям по умолчанию
  }
  return migrateOld() ?? DEFAULT_STATE;
}

export function saveState(state: AppState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearState(): void {
  localStorage.removeItem(KEY);
  localStorage.removeItem(OLD_KEY);
}
