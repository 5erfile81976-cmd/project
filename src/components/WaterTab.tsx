import { useStore } from '../store';
import { lastNDays, todayKey, weekdayShort } from '../dates';

export default function WaterTab() {
  const { state, addWater, resetWater } = useStore();
  const profile = state.profile!;

  const target = Math.round(profile.weightKg * 30);
  const today = todayKey();
  const now = state.water[today] ?? 0;
  const pct = target > 0 ? Math.min(100, Math.round((now / target) * 100)) : 0;

  const days = lastNDays(7);

  return (
    <div className="tab-stack">
      <section className="card">
        <h2>Вода на сегодня</h2>
        <p className="lead">Цель ≈ {target} мл (30 мл на кг веса)</p>

        <div className="water-big">
          <span className="water-amount">{now}</span>
          <span className="water-unit"> / {target} мл</span>
        </div>

        <div className="progress">
          <div className="progress-fill water" style={{ width: `${pct}%` }} />
        </div>
        <div className="water-pct">{pct}%</div>

        <div className="water-buttons">
          <button className="btn water-add" onClick={() => addWater(250, today)}>
            ＋ 250 мл
          </button>
          <button className="btn water-add" onClick={() => addWater(100, today)}>
            ＋ 100 мл
          </button>
        </div>

        {now > 0 && (
          <button className="btn btn-ghost" onClick={() => resetWater(today)}>
            Сбросить день
          </button>
        )}
      </section>

      <section className="card">
        <h2>Последние 7 дней</h2>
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
