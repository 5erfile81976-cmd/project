import { useStore } from '../store';
import { calcTargets, goalLabel } from '../nutrition';
import { genderLabel, lifestyleLabel, yearsWord } from '../constants';
import { todayKey } from '../dates';
import type { Tab } from '../types';

interface Props {
  onNavigate: (tab: Tab) => void;
  onReset: () => void;
}

export default function HomeTab({ onNavigate, onReset }: Props) {
  const { state } = useStore();
  const profile = state.profile!;
  const account = state.account!;

  const targets = calcTargets(profile, state.calorieGoal);
  const waterTarget = Math.round(profile.weightKg * 30);
  const today = todayKey();
  const waterNow = state.water[today] ?? 0;
  const waterPct =
    waterTarget > 0 ? Math.min(100, Math.round((waterNow / waterTarget) * 100)) : 0;

  return (
    <div className="tab-stack">
      <section className="card">
        <h2>Привет, {account.name}! 👋</h2>
        <p className="lead">Ваш профиль</p>

        <div className="summary-grid">
          <div className="summary-row">
            <span className="k">Пол</span>
            <span className="v">{genderLabel(profile.gender)}</span>
          </div>
          <div className="summary-row">
            <span className="k">Вес</span>
            <span className="v">{profile.weightKg} кг</span>
          </div>
          <div className="summary-row">
            <span className="k">Возраст</span>
            <span className="v">
              {profile.age} {yearsWord(profile.age)}
            </span>
          </div>
          <div className="summary-row">
            <span className="k">Образ жизни</span>
            <span className="v">{lifestyleLabel(profile.lifestyle)}</span>
          </div>
        </div>

        <button className="btn btn-ghost" style={{ marginTop: 12 }} onClick={onReset}>
          Начать заново
        </button>
      </section>

      <section className="card">
        <h2>Сегодня</h2>
        <p className="lead">Цель: {goalLabel(state.calorieGoal)}</p>

        <div className="summary-grid">
          <div className="summary-row">
            <span className="k">Калории</span>
            <span className="v">{targets.kcal} ккал</span>
          </div>
          <div className="summary-row">
            <span className="k">Б / Ж / У</span>
            <span className="v">
              {targets.protein} / {targets.fat} / {targets.carbs} г
            </span>
          </div>
          <div className="summary-row">
            <span className="k">Вода</span>
            <span className="v">
              {waterNow} / {waterTarget} мл
            </span>
          </div>
        </div>

        <div className="progress" style={{ marginTop: 8 }}>
          <div className="progress-fill water" style={{ width: `${waterPct}%` }} />
        </div>

        <div className="btn-row" style={{ marginTop: 16 }}>
          <button className="btn btn-primary" onClick={() => onNavigate('nutrition')}>
            Питание и БЖУ
          </button>
          <button className="btn btn-ghost" onClick={() => onNavigate('water')}>
            Вода
          </button>
        </div>
      </section>
    </div>
  );
}
