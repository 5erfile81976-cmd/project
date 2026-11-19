import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { calcTargets, GOAL_INFO } from '../nutrition';
import { FOODS, CATEGORIES } from '../foods';
import { dateLabel, todayKey, weekdayShort, weekKeys } from '../dates';
import type { FoodCategory, FoodItem } from '../types';

export default function NutritionTab() {
  const { state, setGoal, addMeal, toggleEaten, removeMeal } = useStore();
  const profile = state.profile!;
  const targets = calcTargets(profile, state.calorieGoal);

  const days = useMemo(() => weekKeys(), []);
  const today = todayKey();
  const [selectedDay, setSelectedDay] = useState<string>(today);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FoodCategory | 'all'>('all');
  const [grams, setGrams] = useState<Record<string, string>>({});

  const meals = state.mealPlan[selectedDay] ?? [];

  const eaten = meals
    .filter((m) => m.eaten)
    .reduce(
      (acc, m) => ({
        kcal: acc.kcal + m.kcal,
        protein: acc.protein + m.protein,
        fat: acc.fat + m.fat,
        carbs: acc.carbs + m.carbs,
      }),
      { kcal: 0, protein: 0, fat: 0, carbs: 0 },
    );

  const filtered = FOODS.filter((f) => {
    if (category !== 'all' && f.category !== category) return false;
    if (query.trim() && !f.name.toLowerCase().includes(query.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  const gramFor = (id: string): number => {
    const v = grams[id];
    if (v === undefined || v === '') return 100;
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : 100;
  };

  const handleAdd = (food: FoodItem) => {
    const g = gramFor(food.id);
    const k = g / 100;
    addMeal(selectedDay, {
      name: food.name,
      emoji: food.emoji,
      grams: g,
      kcal: Math.round(food.kcal * k),
      protein: Math.round(food.protein * k * 10) / 10,
      fat: Math.round(food.fat * k * 10) / 10,
      carbs: Math.round(food.carbs * k * 10) / 10,
    });
  };

  const kcalPct =
    targets.kcal > 0 ? Math.min(100, Math.round((eaten.kcal / targets.kcal) * 100)) : 0;

  return (
    <div className="tab-stack">
      <section className="card">
        <h2>Цель и норма БЖУ</h2>
        <p className="lead">Выберите цель — нормы пересчитаются автоматически.</p>

        <div className="option-grid cols-3">
          {GOAL_INFO.map((g) => (
            <button
              key={g.value}
              type="button"
              className={`option-card ${state.calorieGoal === g.value ? 'selected' : ''}`}
              onClick={() => setGoal(g.value)}
            >
              <span className="emoji">{g.emoji}</span>
              <span className="title">{g.label}</span>
              <span className="desc">{g.description}</span>
            </button>
          ))}
        </div>

        <div className="target-kcal">
          <span className="target-kcal-num">{targets.kcal}</span>
          <span className="target-kcal-unit">ккал / день</span>
        </div>

        <div className="macro-chips">
          <div className="macro-chip">
            <span className="macro-label">Белки</span>
            <span className="macro-value">{targets.protein} г</span>
            <span className="macro-sub">{targets.protein * 4} ккал</span>
          </div>
          <div className="macro-chip">
            <span className="macro-label">Жиры</span>
            <span className="macro-value">{targets.fat} г</span>
            <span className="macro-sub">{targets.fat * 9} ккал</span>
          </div>
          <div className="macro-chip">
            <span className="macro-label">Углеводы</span>
            <span className="macro-value">{targets.carbs} г</span>
            <span className="macro-sub">{targets.carbs * 4} ккал</span>
          </div>
        </div>

        <p className="disclaimer">
          Расчёт приблизительный (формула ВОЗ + коэффициент активности). Это
          ориентир, а не медицинская рекомендация.
        </p>
      </section>

      <section className="card">
        <h2>План питания на неделю</h2>
        <p className="lead">Добавляйте блюда и отмечайте, что съели.</p>

        <div className="day-chips">
          {days.map((d) => (
            <button
              key={d}
              type="button"
              className={`day-chip ${selectedDay === d ? 'active' : ''} ${
                d === today ? 'today' : ''
              }`}
              onClick={() => setSelectedDay(d)}
            >
              <span className="day-chip-name">
                {d === today ? 'Сегодня' : weekdayShort(d)}
              </span>
              <span className="day-chip-date">{d.slice(8)}</span>
            </button>
          ))}
        </div>

        <div className="day-title">{dateLabel(selectedDay)}</div>

        <div className="day-summary">
          <span className="k">Съедено:</span>
          <span className="v">
            {Math.round(eaten.kcal)} / {targets.kcal} ккал
          </span>
        </div>
        <div className="progress">
          <div className="progress-fill" style={{ width: `${kcalPct}%` }} />
        </div>
        <div className="day-summary small">
          Б {Math.round(eaten.protein)}/{targets.protein} г · Ж{' '}
          {Math.round(eaten.fat)}/{targets.fat} г · У {Math.round(eaten.carbs)}/
          {targets.carbs} г
        </div>

        {meals.length === 0 ? (
          <p className="empty">Пока пусто. Добавьте первое блюдо из каталога ниже.</p>
        ) : (
          <div className="meal-list">
            {meals.map((m) => (
              <div key={m.id} className={`meal ${m.eaten ? 'eaten' : ''}`}>
                <div className="meal-info">
                  <span className="meal-emoji">{m.emoji}</span>
                  <div className="meal-body">
                    <span className="meal-name">{m.name}</span>
                    <span className="meal-meta">
                      {m.grams} г · {m.kcal} ккал · Б {m.protein} · Ж {m.fat} · У{' '}
                      {m.carbs}
                    </span>
                  </div>
                </div>
                <div className="meal-actions">
                  <button
                    type="button"
                    className={`btn btn-sm ${m.eaten ? 'eaten' : 'btn-ghost'}`}
                    onClick={() => toggleEaten(selectedDay, m.id)}
                  >
                    {m.eaten ? '✓ Съедено' : 'Съел(а)'}
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => removeMeal(selectedDay, m.id)}
                    aria-label="Удалить"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h2>Подбор еды</h2>
        <p className="lead">
          Значения примерные, на 100 г. Укажите порцию и добавьте в выбранный день.
        </p>

        <input
          type="text"
          className="food-search"
          placeholder="Поиск продукта…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="category-chips">
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              className={`chip ${category === c.value ? 'active' : ''}`}
              onClick={() => setCategory(c.value)}
            >
              {c.emoji} {c.label}
            </button>
          ))}
        </div>

        <div className="food-list">
          {filtered.map((f) => (
            <div key={f.id} className="food-row">
              <span className="food-emoji">{f.emoji}</span>
              <div className="food-body">
                <span className="food-name">{f.name}</span>
                <span className="food-macros">
                  {f.kcal} ккал · Б {f.protein} · Ж {f.fat} · У {f.carbs}
                </span>
              </div>
              <input
                type="number"
                className="grams-input"
                min={1}
                max={2000}
                value={grams[f.id] ?? '100'}
                onChange={(e) => setGrams((g) => ({ ...g, [f.id]: e.target.value }))}
                aria-label={`Граммы: ${f.name}`}
              />
              <span className="grams-unit">г</span>
              <button
                type="button"
                className="btn-add"
                onClick={() => handleAdd(f)}
                aria-label={`Добавить ${f.name}`}
              >
                ＋
              </button>
            </div>
          ))}
          {filtered.length === 0 && <p className="empty">Ничего не найдено.</p>}
        </div>
      </section>
    </div>
  );
}
