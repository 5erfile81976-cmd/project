import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Account, CalorieGoal, MealEntry, Profile } from './types';
import {
  loadState,
  saveState,
  clearState,
  DEFAULT_STATE,
  type AppState,
} from './storage';

interface StoreContextValue {
  state: AppState;
  setAccount: (account: Account) => void;
  setProfile: (profile: Profile) => void;
  setGoal: (goal: CalorieGoal) => void;
  addWater: (ml: number, date: string) => void;
  resetWater: (date: string) => void;
  addMeal: (date: string, meal: Omit<MealEntry, 'id' | 'eaten'>) => void;
  toggleEaten: (date: string, id: string) => void;
  removeMeal: (date: string, id: string) => void;
  resetAll: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  const value: StoreContextValue = {
    state,
    setAccount: (account) => setState((s) => ({ ...s, account })),
    setProfile: (profile) => setState((s) => ({ ...s, profile })),
    setGoal: (goal) => setState((s) => ({ ...s, calorieGoal: goal })),
    addWater: (ml, date) =>
      setState((s) => ({
        ...s,
        water: { ...s.water, [date]: (s.water[date] ?? 0) + ml },
      })),
    resetWater: (date) =>
      setState((s) => ({ ...s, water: { ...s.water, [date]: 0 } })),
    addMeal: (date, meal) =>
      setState((s) => {
        const entry: MealEntry = { ...meal, id: uid(), eaten: false };
        const meals = s.mealPlan[date] ?? [];
        return { ...s, mealPlan: { ...s.mealPlan, [date]: [...meals, entry] } };
      }),
    toggleEaten: (date, id) =>
      setState((s) => {
        const meals = s.mealPlan[date] ?? [];
        return {
          ...s,
          mealPlan: {
            ...s.mealPlan,
            [date]: meals.map((m) =>
              m.id === id ? { ...m, eaten: !m.eaten } : m,
            ),
          },
        };
      }),
    removeMeal: (date, id) =>
      setState((s) => {
        const meals = s.mealPlan[date] ?? [];
        return {
          ...s,
          mealPlan: { ...s.mealPlan, [date]: meals.filter((m) => m.id !== id) },
        };
      }),
    resetAll: () => {
      clearState();
      setState(DEFAULT_STATE);
    },
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
