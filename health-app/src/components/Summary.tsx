import type { Account, Profile } from '../types';
import { genderLabel, lifestyleLabel, yearsWord } from '../constants';
import { calcTargets, calcWaterTarget } from '../nutrition';
import Stepper from './Stepper';

interface Props {
  account: Account;
  profile: Profile;
  onEnter: () => void;
  onReset: () => void;
}

export default function Summary({ account, profile, onEnter, onReset }: Props) {
  const waterMl = calcWaterTarget(profile);
  const waterLiters = Math.round((waterMl / 1000) * 10) / 10;
  const targets = calcTargets(profile, 'maintain');

  return (
    <div className="app-shell">
      <div className="card">
        <Stepper current={2} total={3} />
        <h2>Всё готово, {account.name}! 🎉</h2>
        <p className="lead">Персональные ориентиры рассчитаны. Вы сможете менять их в любой момент.</p>

        <div className="summary-kpis">
          <div className="summary-kpi">
            <span className="sk-emoji">🔥</span>
            <span className="sk-val">{targets.kcal}</span>
            <span className="sk-lbl">ккал / день</span>
          </div>
          <div className="summary-kpi">
            <span className="sk-emoji">💧</span>
            <span className="sk-val">{waterLiters} л</span>
            <span className="sk-lbl">воды в день</span>
          </div>
          <div className="summary-kpi">
            <span className="sk-emoji">🥩</span>
            <span className="sk-val">{targets.protein} г</span>
            <span className="sk-lbl">белка в день</span>
          </div>
        </div>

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
            <span className="k">Активность</span>
            <span className="v">{lifestyleLabel(profile.lifestyle)}</span>
          </div>
        </div>

        <div className="tip">
          <span className="icon">💡</span>
          <span>
            Внутри вас ждут: конструктор рациона на неделю, трекер воды и сна, привычки,
            фокус-таймер и статистика прогресса.
          </span>
        </div>

        <div className="btn-row">
          <button className="btn btn-ghost" onClick={onReset}>
            Изменить данные
          </button>
          <button className="btn btn-primary" onClick={onEnter}>
            Открыть «Живи легко» →
          </button>
        </div>
      </div>
    </div>
  );
}
