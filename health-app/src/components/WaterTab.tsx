import { useStore } from '../store';
import { calcWaterTarget } from '../nutrition';
import { lastNDays, todayKey, weekdayShort } from '../dates';
import ProgressRing from './ProgressRing';

export default function WaterTab() {
  const { state, addWater, resetWater, updateCheckIn, notify } = useStore();
  const profile = state.profile!;

  const target = calcWaterTarget(profile);
  const sleepGoal = profile.sleepGoalHours ?? 8;
  const today = todayKey();
  const now = state.water[today] ?? 0;
  const pct = target > 0 ? Math.min(100, Math.round((now / target) * 100)) : 0;

  const checkIn = state.checkIns[today] ?? {
    mood: 4,
    energy: 3,
    sleepHours: 7.5,
    steps: 0,
  };

  const days = lastNDays(7);

  const handleDrink = (ml: number, label: string) => {
    addWater(ml, today);
    const next = now + ml;
    if (now < target && next >= target) {
      notify('Поздравляем! Дневная цель по воде достигнута 💧🎉');
    } else {
      notify(`${label}: +${ml} мл`);
    }
  };

  return (
    <div className="tab-stack">
      <section className="card">
        <h2>Водный баланс сегодня</h2>
        <p className="lead">
          Рекомендуемая норма: {target} мл (учтены вес и уровень активности)
        </p>

        <div className="water-hero">
          <ProgressRing
            percent={pct}
            size={156}
            stroke={13}
            color="#0ea5e9"
            label={`${pct}%`}
            sublabel={`${now} мл`}
          />

          <div className="water-hero-info">
            <div className="water-big left">
              <span className="water-amount">{now}</span>
              <span className="water-unit"> / {target} мл</span>
            </div>
            <p className="water-remaining">
              {now >= target
                ? '✨ Отлично! Норма на сегодня выполнена.'
                : `Осталось выпить ещё ${target - now} мл`}
            </p>
            <div className="water-buttons compact">
              <button
                type="button"
                className="btn water-add"
                onClick={() => handleDrink(150, 'Чашка')}
              >
                ☕ +150 мл
              </button>
              <button
                type="button"
                className="btn water-add"
                onClick={() => handleDrink(250, 'Стакан')}
              >
                🥛 +250 мл
              </button>
              <button
                type="button"
                className="btn water-add"
                onClick={() => handleDrink(500, 'Бутылка')}
              >
                🧴 +500 мл
              </button>
            </div>
          </div>
        </div>

        {now > 0 && (
          <div className="water-footer-actions">
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => addWater(-100, today)}
            >
              ↩ −100 мл
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => resetWater(today)}
            >
              Сбросить день
            </button>
          </div>
        )}
      </section>

      {/* Сон и восстановление */}
      <section className="card">
        <h2>😴 Сон и восстановление</h2>
        <p className="lead">
          Качественный сон упрощает контроль аппетита и повышает фокус днём.
        </p>

        <div className="sleep-control">
          <div className="sleep-readout">
            <span className="sleep-num">{checkIn.sleepHours} ч</span>
            <span className="sleep-goal-badge">
              {checkIn.sleepHours >= sleepGoal
                ? '✅ Цель выполнена'
                : `Цель: ${sleepGoal} ч`}
            </span>
          </div>

          <input
            type="range"
            className="range-slider"
            min={4}
            max={12}
            step={0.5}
            value={checkIn.sleepHours}
            onChange={(e) =>
              updateCheckIn(today, { sleepHours: Number(e.target.value) })
            }
          />

          <div className="quick-chip-group" style={{ marginTop: 10 }}>
            {[6, 7, 7.5, 8, 8.5, 9].map((h) => (
              <button
                key={h}
                type="button"
                className={`chip ${checkIn.sleepHours === h ? 'active' : ''}`}
                onClick={() => updateCheckIn(today, { sleepHours: h })}
              >
                {h} ч
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Вода за последние 7 дней</h2>
        <div className="water-history">
          {days.map((d) => {
            const v = state.water[d] ?? 0;
            const dpct = target > 0 ? Math.min(100, Math.round((v / target) * 100)) : 0;
            const isToday = d === today;
            return (
              <div className="water-day" key={d}>
                <span className={`water-day-label ${isToday ? 'today' : ''}`}>
                  {isToday ? 'Сегодня' : weekdayShort(d)}
                </span>
                <div className="progress water-day-bar">
                  <div className="progress-fill water" style={{ width: `${dpct}%` }} />
                </div>
                <span className="water-day-value">{v ? `${v} мл` : '—'}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
