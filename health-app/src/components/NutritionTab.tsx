import { useMemo, useState, type FormEvent } from 'react';
import { useStore } from '../store';
import { buildBalancedMeal, calcTargets, GOAL_INFO } from '../nutrition';
import { FOODS, CATEGORIES } from '../foods';
import { MEAL_SLOTS } from '../constants';
import { dateLabel, shiftKey, todayKey, weekdayShort, weekKeys } from '../dates';
import type { FoodCategory, FoodItem, MealSlot } from '../types';

const PORTION_PRESETS = [50, 100, 150, 200, 250];

export default function NutritionTab() {
  const {
    state,
    setGoal,
    addMeal,
    addMealsBatch,
    copyDayMeals,
    toggleEaten,
    removeMeal,
    addCustomFood,
    removeCustomFood,
    notify,
  } = useStore();

  const profile = state.profile!;
  const targets = calcTargets(profile, state.calorieGoal);

  const days = useMemo(() => weekKeys(), []);
  const today = todayKey();
  const [selectedDay, setSelectedDay] = useState<string>(today);
  const [activeSlot, setActiveSlot] = useState<MealSlot>('lunch');

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FoodCategory | 'all'>('all');
  const [grams, setGrams] = useState<Record<string, string>>({});

  // Форма добавления своего продукта
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmoji, setCustomEmoji] = useState('🥗');
  const [customCat, setCustomCat] = useState<FoodCategory>('dishes');
  const [customKcal, setCustomKcal] = useState('');
  const [customP, setCustomP] = useState('');
  const [customF, setCustomF] = useState('');
  const [customC, setCustomC] = useState('');

  const allFoods = useMemo(
    () => [...state.customFoods, ...FOODS],
    [state.customFoods],
  );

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

  const plannedKcal = meals.reduce((sum, m) => sum + m.kcal, 0);

  const filtered = allFoods.filter((f) => {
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
      slot: activeSlot,
      grams: g,
      kcal: Math.round(food.kcal * k),
      protein: Math.round(food.protein * k * 10) / 10,
      fat: Math.round(food.fat * k * 10) / 10,
      carbs: Math.round(food.carbs * k * 10) / 10,
    });
    const slotLabel = MEAL_SLOTS.find((s) => s.value === activeSlot)?.label ?? '';
    notify(`Добавлено в ${slotLabel.toLowerCase()}: ${food.name} (${g} г)`);
  };

  const handleAutoSuggest = () => {
    const remaining = Math.max(300, targets.kcal - plannedKcal);
    const combo = buildBalancedMeal(allFoods, activeSlot, remaining);
    if (combo.length === 0) return;
    addMealsBatch(
      selectedDay,
      combo.map(({ food, grams: g, slot }) => {
        const k = g / 100;
        return {
          name: food.name,
          emoji: food.emoji,
          slot,
          grams: g,
          kcal: Math.round(food.kcal * k),
          protein: Math.round(food.protein * k * 10) / 10,
          fat: Math.round(food.fat * k * 10) / 10,
          carbs: Math.round(food.carbs * k * 10) / 10,
        };
      }),
    );
    const slotLabel = MEAL_SLOTS.find((s) => s.value === activeSlot)?.label ?? 'приём';
    notify(`Собран сбалансированный ${slotLabel.toLowerCase()} ✨`);
  };

  const handleCopyYesterday = () => {
    const prevDay = shiftKey(selectedDay, -1);
    const count = copyDayMeals(prevDay, selectedDay);
    if (count === 0) {
      notify('В предыдущем дне пока нет блюд для копирования');
    } else {
      notify(`Скопировано блюд: ${count} 📋`);
    }
  };

  const handleCreateCustomFood = (e: FormEvent) => {
    e.preventDefault();
    const kcal = Number(customKcal);
    const p = Number(customP) || 0;
    const f = Number(customF) || 0;
    const c = Number(customC) || 0;
    if (!customName.trim() || !Number.isFinite(kcal) || kcal <= 0) return;

    addCustomFood({
      name: customName.trim(),
      emoji: customEmoji || '🍽️',
      category: customCat,
      kcal: Math.round(kcal),
      protein: Math.round(p * 10) / 10,
      fat: Math.round(f * 10) / 10,
      carbs: Math.round(c * 10) / 10,
    });
    setCustomName('');
    setCustomKcal('');
    setCustomP('');
    setCustomF('');
    setCustomC('');
    setShowCustomForm(false);
    notify('Свой продукт сохранён в каталог ✅');
  };

  const kcalPct =
    targets.kcal > 0 ? Math.min(100, Math.round((eaten.kcal / targets.kcal) * 100)) : 0;

  return (
    <div className="tab-stack">
      <section className="card">
        <h2>Цель и норма БЖУ</h2>
        <p className="lead">Выберите цель — калории и макронутриенты пересчитаются мгновенно.</p>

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
      </section>

      <section className="card">
        <div className="card-head-row">
          <div>
            <h2>План питания на неделю</h2>
            <p className="lead" style={{ marginBottom: 0 }}>
              Выбирайте день и приём пищи, отмечайте съеденное.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={handleCopyYesterday}
          >
            📋 Как вчера
          </button>
        </div>

        <div className="day-chips" style={{ marginTop: 14 }}>
          {days.map((d) => {
            const count = (state.mealPlan[d] ?? []).length;
            return (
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
                {count > 0 && <span className="day-chip-dot" />}
              </button>
            );
          })}
        </div>

        <div className="day-title">{dateLabel(selectedDay)}</div>

        <div className="day-summary">
          <span className="k">
            Съедено: <b>{Math.round(eaten.kcal)}</b> / {targets.kcal} ккал
          </span>
          <span className="v">
            В плане: {plannedKcal} ккал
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

        {/* Выбор приёма пищи */}
        <div className="slot-tabs">
          {MEAL_SLOTS.map((s) => {
            const slotCount = meals.filter((m) => m.slot === s.value).length;
            return (
              <button
                key={s.value}
                type="button"
                className={`slot-tab ${activeSlot === s.value ? 'active' : ''}`}
                onClick={() => setActiveSlot(s.value)}
              >
                <span>
                  {s.emoji} {s.label}
                </span>
                {slotCount > 0 && <span className="slot-badge">{slotCount}</span>}
              </button>
            );
          })}
        </div>

        <div className="slot-helper-bar">
          <span className="slot-hint-text">
            {MEAL_SLOTS.find((s) => s.value === activeSlot)?.emoji}{' '}
            {MEAL_SLOTS.find((s) => s.value === activeSlot)?.label} (
            {MEAL_SLOTS.find((s) => s.value === activeSlot)?.hint})
          </span>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={handleAutoSuggest}
          >
            ✨ Подобрать приём
          </button>
        </div>

        {meals.length === 0 ? (
          <p className="empty">
            Пока пусто. Нажмите «✨ Подобрать приём» или выберите продукты ниже.
          </p>
        ) : (
          <div className="slots-grouped">
            {MEAL_SLOTS.map((slotInfo) => {
              const slotMeals = meals.filter((m) => m.slot === slotInfo.value);
              if (slotMeals.length === 0) return null;
              const slotKcal = slotMeals.reduce((sum, m) => sum + m.kcal, 0);
              return (
                <div key={slotInfo.value} className="slot-group">
                  <div className="slot-group-header">
                    <span>
                      {slotInfo.emoji} {slotInfo.label}
                    </span>
                    <span className="slot-group-kcal">{slotKcal} ккал</span>
                  </div>
                  <div className="meal-list">
                    {slotMeals.map((m) => (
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
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-head-row">
          <div>
            <h2>Подбор продуктов</h2>
            <p className="lead" style={{ marginBottom: 0 }}>
              Добавляется в: <strong>{MEAL_SLOTS.find((s) => s.value === activeSlot)?.label}</strong>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setShowCustomForm((v) => !v)}
          >
            {showCustomForm ? 'Скрыть' : '＋ Свой продукт'}
          </button>
        </div>

        {showCustomForm && (
          <form className="custom-food-form" onSubmit={handleCreateCustomFood}>
            <div className="custom-food-title">Новый продукт (на 100 г)</div>
            <div className="custom-food-row">
              <input
                type="text"
                placeholder="Эмодзи"
                value={customEmoji}
                onChange={(e) => setCustomEmoji(e.target.value)}
                style={{ width: 64, textAlign: 'center' }}
              />
              <input
                type="text"
                placeholder="Название (например, Сырники)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                required
              />
              <select
                className="select-input"
                value={customCat}
                onChange={(e) => setCustomCat(e.target.value as FoodCategory)}
              >
                {CATEGORIES.filter((c) => c.value !== 'all').map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="custom-food-macros">
              <input
                type="number"
                placeholder="Ккал *"
                min={1}
                value={customKcal}
                onChange={(e) => setCustomKcal(e.target.value)}
                required
              />
              <input
                type="number"
                step={0.1}
                placeholder="Белки (г)"
                min={0}
                value={customP}
                onChange={(e) => setCustomP(e.target.value)}
              />
              <input
                type="number"
                step={0.1}
                placeholder="Жиры (г)"
                min={0}
                value={customF}
                onChange={(e) => setCustomF(e.target.value)}
              />
              <input
                type="number"
                step={0.1}
                placeholder="Углеводы (г)"
                min={0}
                value={customC}
                onChange={(e) => setCustomC(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-sm btn-primary" style={{ marginTop: 10 }}>
              Сохранить в каталог
            </button>
          </form>
        )}

        <input
          type="text"
          className="food-search"
          style={{ marginTop: 14 }}
          placeholder="Поиск продукта или блюда…"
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
          {filtered.map((f) => {
            const curG = grams[f.id] ?? '100';
            return (
              <div key={f.id} className="food-row">
                <span className="food-emoji">{f.emoji}</span>
                <div className="food-body">
                  <span className="food-name">
                    {f.name}
                    {f.custom && <span className="custom-tag">мой</span>}
                  </span>
                  <span className="food-macros">
                    {f.kcal} ккал · Б {f.protein} · Ж {f.fat} · У {f.carbs}
                  </span>
                  <div className="portion-presets">
                    {PORTION_PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={`preset-pill ${Number(curG) === p ? 'active' : ''}`}
                        onClick={() => setGrams((g) => ({ ...g, [f.id]: String(p) }))}
                      >
                        {p}г
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  className="grams-input"
                  min={1}
                  max={2000}
                  value={curG}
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
                {f.custom && (
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => removeCustomFood(f.id)}
                    title="Удалить свой продукт"
                  >
                    ✕
                  </button>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && <p className="empty">Ничего не найдено.</p>}
        </div>
      </section>
    </div>
  );
}
