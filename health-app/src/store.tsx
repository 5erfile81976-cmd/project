import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type {
  Account,
  CalorieGoal,
  DailyCheckIn,
  FoodItem,
  MealEntry,
  MealSlot,
  Profile,
  TaskCategory,
  ThemeMode,
} from './types';
import {
  loadState,
  saveState,
  clearState,
  DEFAULT_STATE,
  type AppState,
} from './storage';
import { todayKey } from './dates';

interface StoreContextValue {
  state: AppState;
  toast: string | null;
  notify: (msg: string) => void;
  setAccount: (account: Account) => void;
  setProfile: (profile: Profile) => void;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  setGoal: (goal: CalorieGoal) => void;
  addWater: (ml: number, date?: string) => void;
  resetWater: (date?: string) => void;
  addMeal: (date: string, meal: Omit<MealEntry, 'id' | 'eaten'>) => void;
  addMealsBatch: (date: string, meals: Omit<MealEntry, 'id' | 'eaten'>[]) => void;
  copyDayMeals: (fromDate: string, toDate: string) => number;
  toggleEaten: (date: string, id: string) => void;
  removeMeal: (date: string, id: string) => void;
  addCustomFood: (food: Omit<FoodItem, 'id' | 'custom'>) => void;
  removeCustomFood: (id: string) => void;
  updateCheckIn: (date: string, patch: Partial<DailyCheckIn>) => void;
  toggleHabit: (habitId: string, date?: string) => void;
  addHabit: (title: string, emoji: string) => void;
  removeHabit: (habitId: string) => void;
  addTodo: (title: string, category: TaskCategory, priority: boolean, date?: string) => void;
  toggleTodo: (id: string) => void;
  toggleTodoPriority: (id: string) => void;
  removeTodo: (id: string) => void;
  incrementFocusSessions: () => void;
  replaceAllState: (next: AppState) => void;
  resetAll: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

const DEFAULT_CHECKIN: DailyCheckIn = {
  mood: 4,
  energy: 3,
  sleepHours: 7.5,
  steps: 0,
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const value: StoreContextValue = {
    state,
    toast,
    notify,
    setAccount: (account) => setState((s) => ({ ...s, account })),
    setProfile: (profile) => setState((s) => ({ ...s, profile })),
    toggleTheme: () =>
      setState((s) => ({
        ...s,
        theme: s.theme === 'light' ? 'dark' : 'light',
      })),
    setTheme: (theme) => setState((s) => ({ ...s, theme })),
    setGoal: (goal) => setState((s) => ({ ...s, calorieGoal: goal })),
    addWater: (ml, date = todayKey()) =>
      setState((s) => {
        const nextVal = Math.max(0, (s.water[date] ?? 0) + ml);
        return {
          ...s,
          water: { ...s.water, [date]: nextVal },
        };
      }),
    resetWater: (date = todayKey()) =>
      setState((s) => ({ ...s, water: { ...s.water, [date]: 0 } })),
    addMeal: (date, meal) =>
      setState((s) => {
        const entry: MealEntry = {
          ...meal,
          slot: (meal.slot ?? 'lunch') as MealSlot,
          id: uid(),
          eaten: false,
        };
        const meals = s.mealPlan[date] ?? [];
        return { ...s, mealPlan: { ...s.mealPlan, [date]: [...meals, entry] } };
      }),
    addMealsBatch: (date, mealsToAdd) =>
      setState((s) => {
        const created: MealEntry[] = mealsToAdd.map((m) => ({
          ...m,
          id: uid(),
          eaten: false,
        }));
        const existing = s.mealPlan[date] ?? [];
        return {
          ...s,
          mealPlan: { ...s.mealPlan, [date]: [...existing, ...created] },
        };
      }),
    copyDayMeals: (fromDate, toDate) => {
      const source = state.mealPlan[fromDate] ?? [];
      if (source.length === 0) return 0;
      setState((s) => {
        const cloned: MealEntry[] = (s.mealPlan[fromDate] ?? []).map((m) => ({
          ...m,
          id: uid(),
          eaten: false,
        }));
        const existing = s.mealPlan[toDate] ?? [];
        return {
          ...s,
          mealPlan: { ...s.mealPlan, [toDate]: [...existing, ...cloned] },
        };
      });
      return source.length;
    },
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
    addCustomFood: (food) =>
      setState((s) => ({
        ...s,
        customFoods: [{ ...food, id: `custom-${uid()}`, custom: true }, ...s.customFoods],
      })),
    removeCustomFood: (id) =>
      setState((s) => ({
        ...s,
        customFoods: s.customFoods.filter((f) => f.id !== id),
      })),
    updateCheckIn: (date, patch) =>
      setState((s) => {
        const prev = s.checkIns[date] ?? DEFAULT_CHECKIN;
        return {
          ...s,
          checkIns: {
            ...s.checkIns,
            [date]: { ...prev, ...patch },
          },
        };
      }),
    toggleHabit: (habitId, date = todayKey()) =>
      setState((s) => ({
        ...s,
        habits: s.habits.map((h) => {
          if (h.id !== habitId) return h;
          const exists = h.completedDates.includes(date);
          return {
            ...h,
            completedDates: exists
              ? h.completedDates.filter((d) => d !== date)
              : [...h.completedDates, date],
          };
        }),
      })),
    addHabit: (title, emoji) =>
      setState((s) => ({
        ...s,
        habits: [
          ...s.habits,
          { id: `habit-${uid()}`, title: title.trim(), emoji, completedDates: [] },
        ],
      })),
    removeHabit: (habitId) =>
      setState((s) => ({
        ...s,
        habits: s.habits.filter((h) => h.id !== habitId),
      })),
    addTodo: (title, category, priority, date = todayKey()) =>
      setState((s) => ({
        ...s,
        todos: [
          {
            id: `todo-${uid()}`,
            title: title.trim(),
            category,
            priority,
            done: false,
            date,
          },
          ...s.todos,
        ],
      })),
    toggleTodo: (id) =>
      setState((s) => ({
        ...s,
        todos: s.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      })),
    toggleTodoPriority: (id) =>
      setState((s) => ({
        ...s,
        todos: s.todos.map((t) =>
          t.id === id ? { ...t, priority: !t.priority } : t,
        ),
      })),
    removeTodo: (id) =>
      setState((s) => ({
        ...s,
        todos: s.todos.filter((t) => t.id !== id),
      })),
    incrementFocusSessions: () =>
      setState((s) => ({ ...s, focusSessions: s.focusSessions + 1 })),
    replaceAllState: (next) => setState(next),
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
