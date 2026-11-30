import { useEffect, useState, type FormEvent } from 'react';
import { useStore } from '../store';
import { TASK_CATEGORIES } from '../constants';
import { lastNDays, todayKey, weekdayShort } from '../dates';
import type { TaskCategory } from '../types';
import ProgressRing from './ProgressRing';

const HABIT_EMOJIS = ['🧘', '🚶', '📚', '💧', '📵', '💊', '🥗', '🌿', '✍️', '💪'];

type TimerMode = 'focus' | 'short' | 'long';

const TIMER_PRESETS: Record<TimerMode, { label: string; seconds: number }> = {
  focus: { label: 'Фокус 25 мин', seconds: 25 * 60 },
  short: { label: 'Пауза 5 мин', seconds: 5 * 60 },
  long: { label: 'Отдых 15 мин', seconds: 15 * 60 },
};

const BREATH_PHASES = [
  { label: 'Вдохните носом', duration: 4, scale: 1.25 },
  { label: 'Задержите дыхание', duration: 4, scale: 1.25 },
  { label: 'Медленный выдох', duration: 4, scale: 0.85 },
  { label: 'Спокойная пауза', duration: 4, scale: 0.85 },
];

export default function LifeTab() {
  const {
    state,
    toggleHabit,
    addHabit,
    removeHabit,
    addTodo,
    toggleTodo,
    toggleTodoPriority,
    removeTodo,
    incrementFocusSessions,
    notify,
  } = useStore();

  const today = todayKey();
  const week7 = lastNDays(7);

  // Задачи дня
  const [todoText, setTodoText] = useState('');
  const [todoCat, setTodoCat] = useState<TaskCategory>('health');
  const [todoPriority, setTodoPriority] = useState(true);

  // Новая привычка
  const [habitTitle, setHabitTitle] = useState('');
  const [habitEmoji, setHabitEmoji] = useState('🌿');
  const [showHabitForm, setShowHabitForm] = useState(false);

  // Фокус-таймер
  const [timerMode, setTimerMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(TIMER_PRESETS.focus.seconds);
  const [timerRunning, setTimerRunning] = useState(false);

  // Дыхательный тренажёр
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhaseIdx, setBreathPhaseIdx] = useState(0);
  const [breathTick, setBreathTick] = useState(4);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (timerMode === 'focus') {
            incrementFocusSessions();
            notify('Фокус-сессия завершена! Сделайте короткий перерыв 🎉');
          } else {
            notify('Перерыв окончен — можно вернуться к делам ✨');
          }
          return TIMER_PRESETS[timerMode].seconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerMode, incrementFocusSessions, notify]);

  useEffect(() => {
    if (!breathingActive) return;
    const id = window.setInterval(() => {
      setBreathTick((prev) => {
        if (prev <= 1) {
          setBreathPhaseIdx((idx) => (idx + 1) % BREATH_PHASES.length);
          return 4;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathingActive]);

  const switchTimerMode = (mode: TimerMode) => {
    setTimerRunning(false);
    setTimerMode(mode);
    setSecondsLeft(TIMER_PRESETS[mode].seconds);
  };

  const handleAddTodo = (e: FormEvent) => {
    e.preventDefault();
    if (!todoText.trim()) return;
    addTodo(todoText, todoCat, todoPriority, today);
    setTodoText('');
    notify('Задача добавлена в план дня ✅');
  };

  const handleAddHabit = (e: FormEvent) => {
    e.preventDefault();
    if (!habitTitle.trim()) return;
    addHabit(habitTitle, habitEmoji);
    setHabitTitle('');
    setShowHabitForm(false);
    notify('Новая привычка добавлена 🌱');
  };

  const todayTodos = state.todos.filter((t) => t.date === today);
  const sortedTodos = [...todayTodos].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.priority !== b.priority) return a.priority ? -1 : 1;
    return 0;
  });

  const totalSeconds = TIMER_PRESETS[timerMode].seconds;
  const timerPct = Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const currentBreath = BREATH_PHASES[breathPhaseIdx];

  return (
    <div className="tab-stack">
      {/* Главные дела дня */}
      <section className="card">
        <h2>🎯 Главные дела дня</h2>
        <p className="lead">
          Держите 1–3 приоритетных дела (⭐), чтобы не перегружать день и всё успевать.
        </p>

        <form className="todo-form" onSubmit={handleAddTodo}>
          <input
            type="text"
            placeholder="Что упростит или улучшит ваш день сегодня?"
            value={todoText}
            onChange={(e) => setTodoText(e.target.value)}
          />
          <div className="todo-form-controls">
            <div className="todo-cats">
              {TASK_CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  className={`chip ${todoCat === c.value ? 'active' : ''}`}
                  onClick={() => setTodoCat(c.value)}
                >
                  {c.emoji} {c.label}
                </button>
              ))}
            </div>
            <div className="todo-submit-row">
              <button
                type="button"
                className={`chip ${todoPriority ? 'active' : ''}`}
                onClick={() => setTodoPriority((p) => !p)}
              >
                {todoPriority ? '⭐ Важное' : '☆ Обычное'}
              </button>
              <button type="submit" className="btn btn-sm btn-primary">
                Добавить
              </button>
            </div>
          </div>
        </form>

        {sortedTodos.length === 0 ? (
          <p className="empty">Список задач чист. Добавьте 1–3 важных шага на сегодня.</p>
        ) : (
          <div className="todo-list">
            {sortedTodos.map((t) => {
              const catInfo = TASK_CATEGORIES.find((c) => c.value === t.category);
              return (
                <div key={t.id} className={`todo-item ${t.done ? 'done' : ''}`}>
                  <button
                    type="button"
                    className={`todo-check ${t.done ? 'checked' : ''}`}
                    onClick={() => toggleTodo(t.id)}
                    aria-label="Выполнить задачу"
                  >
                    {t.done ? '✓' : ''}
                  </button>
                  <div className="todo-body">
                    <span className="todo-title">{t.title}</span>
                    <span className="todo-meta">
                      {catInfo?.emoji} {catInfo?.label}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`btn-icon ${t.priority ? 'star-on' : ''}`}
                    onClick={() => toggleTodoPriority(t.id)}
                    title="Приоритет"
                  >
                    {t.priority ? '⭐' : '☆'}
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => removeTodo(t.id)}
                    aria-label="Удалить"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Ежедневные привычки */}
      <section className="card">
        <div className="card-head-row">
          <div>
            <h2>🌱 Трекер привычек</h2>
            <p className="lead" style={{ marginBottom: 0 }}>
              Маленькие регулярные шаги формируют стабильное здоровье.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setShowHabitForm((v) => !v)}
          >
            {showHabitForm ? 'Закрыть' : '＋ Привычка'}
          </button>
        </div>

        {showHabitForm && (
          <form className="habit-form" onSubmit={handleAddHabit}>
            <div className="emoji-picker-row">
              {HABIT_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  className={`emoji-opt ${habitEmoji === em ? 'active' : ''}`}
                  onClick={() => setHabitEmoji(em)}
                >
                  {em}
                </button>
              ))}
            </div>
            <div className="habit-form-row">
              <input
                type="text"
                placeholder="Название привычки (например, Зарядка 15 мин)"
                value={habitTitle}
                onChange={(e) => setHabitTitle(e.target.value)}
              />
              <button type="submit" className="btn btn-sm btn-primary">
                Создать
              </button>
            </div>
          </form>
        )}

        <div className="habit-list" style={{ marginTop: 14 }}>
          {state.habits.map((h) => {
            const doneToday = h.completedDates.includes(today);
            return (
              <div key={h.id} className={`habit-card ${doneToday ? 'done' : ''}`}>
                <div className="habit-top">
                  <button
                    type="button"
                    className="habit-toggle-main"
                    onClick={() => toggleHabit(h.id, today)}
                  >
                    <span className="habit-emoji">{doneToday ? '✅' : h.emoji}</span>
                    <span className="habit-title">{h.title}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => removeHabit(h.id)}
                    title="Удалить привычку"
                  >
                    ✕
                  </button>
                </div>

                <div className="habit-week-dots">
                  {week7.map((d) => {
                    const checked = h.completedDates.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        className={`h-dot ${checked ? 'checked' : ''} ${
                          d === today ? 'today' : ''
                        }`}
                        onClick={() => toggleHabit(h.id, d)}
                        title={d}
                      >
                        {weekdayShort(d)}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Фокус-таймер и Дыхание */}
      <div className="bento-grid">
        <section className="card bento-card">
          <h2>⏱️ Фокус-таймер</h2>
          <p className="lead" style={{ marginBottom: 10 }}>
            Завершено сессий: <strong>{state.focusSessions}</strong>
          </p>

          <div className="quick-chip-group" style={{ marginBottom: 14 }}>
            {(Object.keys(TIMER_PRESETS) as TimerMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`chip ${timerMode === m ? 'active' : ''}`}
                onClick={() => switchTimerMode(m)}
              >
                {TIMER_PRESETS[m].label}
              </button>
            ))}
          </div>

          <div className="timer-center">
            <ProgressRing
              percent={timerPct}
              size={146}
              stroke={10}
              color="#f59e0b"
              label={`${mins}:${secs}`}
              sublabel={timerRunning ? 'идёт сессия' : 'готово'}
            />
          </div>

          <div className="btn-row" style={{ marginTop: 14 }}>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => setTimerRunning((r) => !r)}
            >
              {timerRunning ? '⏸ Пауза' : '▶ Старт'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => switchTimerMode(timerMode)}
            >
              ↺ Сброс
            </button>
          </div>
        </section>

        <section className="card bento-card">
          <h2>🌬️ Дыхание 4-4-4-4</h2>
          <p className="lead" style={{ marginBottom: 10 }}>
            Квадратное дыхание за 1 минуту снимает напряжение и стресс.
          </p>

          <div className="breath-stage">
            <div
              className={`breath-orb ${breathingActive ? 'active' : ''}`}
              style={{
                transform: breathingActive
                  ? `scale(${currentBreath.scale})`
                  : 'scale(1)',
              }}
            >
              <span className="breath-sec">
                {breathingActive ? `${breathTick}с` : '4×4'}
              </span>
            </div>
            <div className="breath-label">
              {breathingActive ? currentBreath.label : 'Нажмите «Начать практику»'}
            </div>
          </div>

          <button
            type="button"
            className={`btn btn-sm ${breathingActive ? 'btn-ghost' : 'btn-primary'}`}
            style={{ marginTop: 14 }}
            onClick={() => {
              if (!breathingActive) {
                setBreathPhaseIdx(0);
                setBreathTick(4);
              }
              setBreathingActive((a) => !a);
            }}
          >
            {breathingActive ? 'Остановить' : 'Начать практику'}
          </button>
        </section>
      </div>
    </div>
  );
}
