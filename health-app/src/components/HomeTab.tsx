import { useStore } from '../store';
import { calcTargets, calcWaterTarget, goalLabel } from '../nutrition';
import {
  genderLabel,
  greetingByHour,
  lifestyleLabel,
  MOOD_OPTIONS,
  yearsWord,
} from '../constants';
import { dateLabel, todayKey } from '../dates';
import type { Tab } from '../types';
import ProgressRing from './ProgressRing';

interface Props {
  onNavigate: (tab: Tab) => void;
  onOpenProfile: () => void;
}

export default function HomeTab({ onNavigate, onOpenProfile }: Props) {
  const {
    state,
    addWater,
    updateCheckIn,
    toggleHabit,
    toggleTodo,
    notify,
  } = useStore();

  const profile = state.profile!;
  const account = state.account!;
  const today = todayKey();

  const targets = calcTargets(profile, state.calorieGoal);
  const waterTarget = calcWaterTarget(profile);
  const waterNow = state.water[today] ?? 0;

  const mealsToday = state.mealPlan[today] ?? [];
  const eaten = mealsToday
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

  const checkIn = state.checkIns[today] ?? {
    mood: 4,
    energy: 3,
    sleepHours: 7.5,
    steps: 0,
  };

  const stepGoal = profile.stepGoal ?? 8500;
  const sleepGoal = profile.sleepGoalHours ?? 8;

  const habitsDoneCount = state.habits.filter((h) =>
    h.completedDates.includes(today),
  ).length;
  const habitsTotal = state.habits.length;

  const todayTodos = state.todos.filter((t) => t.date === today);
  const priorityTodos = todayTodos.filter((t) => t.priority || !t.done).slice(0, 4);

  // Расчёт общего индекса баланса дня (0–100)
  const kcalRatio = targets.kcal > 0 ? Math.min(1, eaten.kcal / targets.kcal) : 0;
  const waterRatio = waterTarget > 0 ? Math.min(1, waterNow / waterTarget) : 0;
  const habitRatio = habitsTotal > 0 ? habitsDoneCount / habitsTotal : 1;
  const stepRatio = stepGoal > 0 ? Math.min(1, checkIn.steps / stepGoal) : 0;
  const balanceScore = Math.round(
    (kcalRatio * 0.3 + waterRatio * 0.3 + habitRatio * 0.25 + stepRatio * 0.15) * 100,
  );

  const waterPct =
    waterTarget > 0 ? Math.min(100, Math.round((waterNow / waterTarget) * 100)) : 0;
  const kcalPct =
    targets.kcal > 0 ? Math.min(100, Math.round((eaten.kcal / targets.kcal) * 100)) : 0;
  const stepPct =
    stepGoal > 0 ? Math.min(100, Math.round((checkIn.steps / stepGoal) * 100)) : 0;

  const handleQuickWater = (ml: number) => {
    addWater(ml, today);
    const next = waterNow + ml;
    if (waterNow < waterTarget && next >= waterTarget) {
      notify('Дневная норма воды выполнена! 💧🎉');
    } else {
      notify(`+${ml} мл воды добавлено`);
    }
  };

  const smartTip = (() => {
    if (waterPct < 40) {
      return 'Выпейте стакан воды сейчас — это мягко повысит концентрацию и тонус.';
    }
    if (checkIn.sleepHours < 6.5) {
      return 'Сна было немного меньше нормы — запланируйте 15 минут отдыха днём и не перегружайте вечер.';
    }
    if (checkIn.energy <= 2) {
      return 'Низкий уровень энергии: сделайте 2-минутную дыхательную паузу во вкладке «Жизнь».';
    }
    if (eaten.protein < targets.protein * 0.5 && eaten.kcal > 0) {
      return 'Обратите внимание на белок сегодня — он помогает дольше сохранять сытость.';
    }
    return 'Отличный темп! Держите фокус на 2–3 главных задачах дня без спешки.';
  })();

  return (
    <div className="tab-stack">
      {/* Hero Banner */}
      <section className="card hero-dashboard">
        <div className="hero-dash-main">
          <div>
            <div className="date-pill">{dateLabel(today)}</div>
            <h1 className="dash-greeting">
              {greetingByHour()}, {account.name}! 👋
            </h1>
            <p className="lead" style={{ marginBottom: 14 }}>
              Цель: <strong>{goalLabel(state.calorieGoal)}</strong> ·{' '}
              {profile.weightKg} кг · {lifestyleLabel(profile.lifestyle)}
            </p>
            <div className="tip compact-tip">
              <span className="icon">✨</span>
              <span>{smartTip}</span>
            </div>
          </div>

          <div className="hero-ring-box">
            <ProgressRing
              percent={balanceScore}
              size={128}
              stroke={11}
              color="var(--primary)"
              label={`${balanceScore}%`}
              sublabel="баланс дня"
            />
          </div>
        </div>
      </section>

      {/* Bento Grid: Nutrition & Water */}
      <div className="bento-grid">
        <section className="card bento-card">
          <div className="card-head-row">
            <div>
              <h2>🥗 Питание</h2>
              <p className="lead" style={{ marginBottom: 0 }}>
                Осталось {Math.max(0, targets.kcal - Math.round(eaten.kcal))} ккал
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => onNavigate('nutrition')}
            >
              Рацион →
            </button>
          </div>

          <div className="kpi-inline">
            <span className="kpi-big">{Math.round(eaten.kcal)}</span>
            <span className="kpi-of">/ {targets.kcal} ккал</span>
          </div>

          <div className="progress" style={{ margin: '10px 0 12px' }}>
            <div className="progress-fill" style={{ width: `${kcalPct}%` }} />
          </div>

          <div className="mini-macros">
            <span>
              Б: <b>{Math.round(eaten.protein)}</b>/{targets.protein}г
            </span>
            <span>
              Ж: <b>{Math.round(eaten.fat)}</b>/{targets.fat}г
            </span>
            <span>
              У: <b>{Math.round(eaten.carbs)}</b>/{targets.carbs}г
            </span>
          </div>
        </section>

        <section className="card bento-card">
          <div className="card-head-row">
            <div>
              <h2>💧 Вода</h2>
              <p className="lead" style={{ marginBottom: 0 }}>
                Цель {waterTarget} мл ({waterPct}%)
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => onNavigate('water')}
            >
              Подробнее →
            </button>
          </div>

          <div className="kpi-inline">
            <span className="kpi-big water-text">{waterNow}</span>
            <span className="kpi-of">/ {waterTarget} мл</span>
          </div>

          <div className="progress" style={{ margin: '10px 0 12px' }}>
            <div className="progress-fill water" style={{ width: `${waterPct}%` }} />
          </div>

          <div className="quick-water-row">
            <button
              type="button"
              className="btn btn-sm water-add"
              onClick={() => handleQuickWater(250)}
            >
              + 250 мл
            </button>
            <button
              type="button"
              className="btn btn-sm water-add"
              onClick={() => handleQuickWater(500)}
            >
              + 500 мл
            </button>
          </div>
        </section>
      </div>

      {/* Bento Grid: Check-in & Activity/Sleep */}
      <div className="bento-grid">
        <section className="card bento-card">
          <h2>😊 Настроение и энергия</h2>
          <p className="lead" style={{ marginBottom: 12 }}>
            Отметьте состояние — это поможет отследить ритм недели.
          </p>

          <div className="mood-row">
            {MOOD_OPTIONS.map((m) => (
              <button
                key={m.value}
                type="button"
                className={`mood-btn ${checkIn.mood === m.value ? 'active' : ''}`}
                onClick={() => updateCheckIn(today, { mood: m.value })}
                title={m.label}
              >
                <span className="mood-emoji">{m.emoji}</span>
                <span className="mood-lbl">{m.label}</span>
              </button>
            ))}
          </div>

          <div className="energy-bar-wrap">
            <span className="energy-label">⚡ Энергия:</span>
            <div className="energy-pills">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={`energy-pill ${checkIn.energy >= lvl ? 'filled' : ''}`}
                  onClick={() => updateCheckIn(today, { energy: lvl })}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="card bento-card">
          <h2>🏃 Движение и сон</h2>
          <p className="lead" style={{ marginBottom: 12 }}>
            Шаги: {checkIn.steps.toLocaleString('ru-RU')} / {stepGoal.toLocaleString('ru-RU')} · Сон:{' '}
            {checkIn.sleepHours} / {sleepGoal} ч
          </p>

          <div className="progress" style={{ marginBottom: 10 }}>
            <div className="progress-fill steps" style={{ width: `${stepPct}%` }} />
          </div>

          <div className="quick-chip-group">
            <button
              type="button"
              className="chip"
              onClick={() =>
                updateCheckIn(today, { steps: checkIn.steps + 2000 })
              }
            >
              👟 +2 000 шагов
            </button>
            <button
              type="button"
              className="chip"
              onClick={() =>
                updateCheckIn(today, { steps: checkIn.steps + 5000 })
              }
            >
              🚶 +5 000 шагов
            </button>
          </div>

          <div className="quick-chip-group" style={{ marginTop: 8 }}>
            {[6.5, 7.5, 8, 9].map((hrs) => (
              <button
                key={hrs}
                type="button"
                className={`chip ${checkIn.sleepHours === hrs ? 'active' : ''}`}
                onClick={() => updateCheckIn(today, { sleepHours: hrs })}
              >
                😴 Сон {hrs} ч
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Habits & Focus Preview */}
      <section className="card">
        <div className="card-head-row">
          <div>
            <h2>⚡ Привычки и задачи на сегодня</h2>
            <p className="lead" style={{ marginBottom: 0 }}>
              Привычки: {habitsDoneCount} из {habitsTotal} · Задачи:{' '}
              {todayTodos.filter((t) => t.done).length} из {todayTodos.length}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => onNavigate('life')}
          >
            Все дела и фокус →
          </button>
        </div>

        <div className="home-checklist">
          {state.habits.map((h) => {
            const done = h.completedDates.includes(today);
            return (
              <button
                key={h.id}
                type="button"
                className={`check-pill ${done ? 'done' : ''}`}
                onClick={() => toggleHabit(h.id, today)}
              >
                <span>{done ? '✅' : h.emoji}</span>
                <span>{h.title}</span>
              </button>
            );
          })}
        </div>

        {priorityTodos.length > 0 && (
          <div className="home-todos">
            {priorityTodos.map((t) => (
              <div key={t.id} className={`todo-mini ${t.done ? 'done' : ''}`}>
                <button
                  type="button"
                  className="todo-check"
                  onClick={() => toggleTodo(t.id)}
                  aria-label="Отметить задачу"
                >
                  {t.done ? '✓' : ''}
                </button>
                <span className="todo-mini-title">
                  {t.priority && '⭐ '}
                  {t.title}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Compact Profile Strip */}
      <section className="card profile-strip">
        <div className="profile-strip-info">
          <div className="profile-strip-title">
            Параметры профиля: {genderLabel(profile.gender)}, {profile.age}{' '}
            {yearsWord(profile.age)}, {profile.weightKg} кг
          </div>
          <div className="profile-strip-sub">
            {account.email} · {lifestyleLabel(profile.lifestyle)}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={onOpenProfile}
        >
          ✏️ Изменить профиль
        </button>
      </section>
    </div>
  );
}
