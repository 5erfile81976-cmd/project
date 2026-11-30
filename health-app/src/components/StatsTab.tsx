import { useStore } from '../store';
import { calcTargets, calcWaterTarget } from '../nutrition';
import { lastNDays, shortDateLabel, weekdayShort } from '../dates';

export default function StatsTab() {
  const { state } = useStore();
  const profile = state.profile!;

  const targets = calcTargets(profile, state.calorieGoal);
  const waterTarget = calcWaterTarget(profile);
  const days = lastNDays(7);

  const dailyStats = days.map((d) => {
    const meals = state.mealPlan[d] ?? [];
    const kcal = meals
      .filter((m) => m.eaten)
      .reduce((sum, m) => sum + m.kcal, 0);
    const protein = meals
      .filter((m) => m.eaten)
      .reduce((sum, m) => sum + m.protein, 0);
    const water = state.water[d] ?? 0;
    const habitsDone = state.habits.filter((h) =>
      h.completedDates.includes(d),
    ).length;
    const habitPct =
      state.habits.length > 0
        ? Math.round((habitsDone / state.habits.length) * 100)
        : 0;
    const checkIn = state.checkIns[d];
    return {
      date: d,
      label: weekdayShort(d),
      shortDate: shortDateLabel(d),
      kcal: Math.round(kcal),
      protein: Math.round(protein),
      water,
      habitPct,
      mood: checkIn?.mood ?? null,
      sleep: checkIn?.sleepHours ?? null,
    };
  });

  const activeCalDays = dailyStats.filter((d) => d.kcal > 0);
  const avgKcal =
    activeCalDays.length > 0
      ? Math.round(
          activeCalDays.reduce((s, d) => s + d.kcal, 0) / activeCalDays.length,
        )
      : 0;

  const activeWaterDays = dailyStats.filter((d) => d.water > 0);
  const avgWater =
    activeWaterDays.length > 0
      ? Math.round(
          activeWaterDays.reduce((s, d) => s + d.water, 0) /
            activeWaterDays.length,
        )
      : 0;

  const avgHabitPct = Math.round(
    dailyStats.reduce((s, d) => s + d.habitPct, 0) / dailyStats.length,
  );

  const moodDays = dailyStats.filter((d) => d.mood !== null);
  const avgMood =
    moodDays.length > 0
      ? (
          moodDays.reduce((s, d) => s + (d.mood ?? 0), 0) / moodDays.length
        ).toFixed(1)
      : '—';

  const maxKcalScale = Math.max(
    targets.kcal * 1.25,
    ...dailyStats.map((d) => d.kcal),
    1000,
  );
  const maxWaterScale = Math.max(
    waterTarget * 1.25,
    ...dailyStats.map((d) => d.water),
    1000,
  );

  return (
    <div className="tab-stack">
      <section className="card">
        <h2>Сводка за 7 дней</h2>
        <p className="lead">
          {dailyStats[0].shortDate} — {dailyStats[dailyStats.length - 1].shortDate}
        </p>

        <div className="stats-kpi-grid">
          <div className="stat-box">
            <span className="stat-box-label">Ср. калорийность</span>
            <span className="stat-box-val">{avgKcal || '—'}</span>
            <span className="stat-box-sub">цель {targets.kcal} ккал</span>
          </div>
          <div className="stat-box">
            <span className="stat-box-label">Ср. вода в день</span>
            <span className="stat-box-val">
              {avgWater ? `${avgWater} мл` : '—'}
            </span>
            <span className="stat-box-sub">цель {waterTarget} мл</span>
          </div>
          <div className="stat-box">
            <span className="stat-box-label">Привычки</span>
            <span className="stat-box-val">{avgHabitPct}%</span>
            <span className="stat-box-sub">регулярность</span>
          </div>
          <div className="stat-box">
            <span className="stat-box-label">Настроение</span>
            <span className="stat-box-val">{avgMood} / 5</span>
            <span className="stat-box-sub">средний балл</span>
          </div>
        </div>
      </section>

      {/* График калорий */}
      <section className="card">
        <div className="card-head-row">
          <div>
            <h2>🔥 Калории за неделю</h2>
            <p className="lead" style={{ marginBottom: 0 }}>
              Пунктирная линия — ваша дневная норма ({targets.kcal} ккал)
            </p>
          </div>
        </div>

        <div className="svg-chart-wrap">
          <svg viewBox="0 0 420 170" className="svg-chart" role="img" aria-label="График калорий">
            {/* Target line */}
            {(() => {
              const targetY = 140 - (targets.kcal / maxKcalScale) * 115;
              return (
                <line
                  x1={16}
                  y1={targetY}
                  x2={404}
                  y2={targetY}
                  stroke="var(--primary)"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                  opacity="0.7"
                />
              );
            })()}

            {dailyStats.map((d, i) => {
              const barW = 32;
              const gap = 22;
              const x = 26 + i * (barW + gap);
              const h = Math.max(4, (d.kcal / maxKcalScale) * 115);
              const y = 140 - h;
              return (
                <g key={d.date}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx={8}
                    fill={d.kcal > 0 ? 'var(--primary)' : 'var(--border)'}
                  />
                  {d.kcal > 0 && (
                    <text
                      x={x + barW / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fill="var(--text-muted)"
                    >
                      {d.kcal}
                    </text>
                  )}
                  <text
                    x={x + barW / 2}
                    y={158}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="var(--text-muted)"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* График воды */}
      <section className="card">
        <div className="card-head-row">
          <div>
            <h2>💧 Водный баланс за неделю</h2>
            <p className="lead" style={{ marginBottom: 0 }}>
              Ориентир: {waterTarget} мл в день
            </p>
          </div>
        </div>

        <div className="svg-chart-wrap">
          <svg viewBox="0 0 420 170" className="svg-chart" role="img" aria-label="График воды">
            {(() => {
              const targetY = 140 - (waterTarget / maxWaterScale) * 115;
              return (
                <line
                  x1={16}
                  y1={targetY}
                  x2={404}
                  y2={targetY}
                  stroke="#0ea5e9"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                  opacity="0.75"
                />
              );
            })()}

            {dailyStats.map((d, i) => {
              const barW = 32;
              const gap = 22;
              const x = 26 + i * (barW + gap);
              const h = Math.max(4, (d.water / maxWaterScale) * 115);
              const y = 140 - h;
              return (
                <g key={d.date}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx={8}
                    fill={d.water > 0 ? '#0ea5e9' : 'var(--border)'}
                  />
                  {d.water > 0 && (
                    <text
                      x={x + barW / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fill="var(--text-muted)"
                    >
                      {(d.water / 1000).toFixed(1)}л
                    </text>
                  )}
                  <text
                    x={x + barW / 2}
                    y={158}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="var(--text-muted)"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Умные выводы */}
      <section className="card">
        <h2>💡 Выводы и рекомендации</h2>
        <div className="insights-list">
          <div className="tip">
            <span className="icon">💧</span>
            <span>
              {avgWater >= waterTarget * 0.9
                ? 'Вы стабильно поддерживаете водный баланс — отличный результат!'
                : 'Попробуйте выпивать стакан воды сразу после пробуждения — это добавит +250 мл к дневному среднему.'}
            </span>
          </div>
          <div className="tip">
            <span className="icon">🌱</span>
            <span>
              {avgHabitPct >= 70
                ? `Регулярность привычек ${avgHabitPct}% — вы формируете устойчивый здоровый ритм.`
                : 'Не старайтесь выполнить всё сразу: выберите 2 ключевые привычки и удерживайте их 5 дней подряд.'}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
