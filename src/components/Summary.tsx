import type { Account, Profile } from '../types';
import { genderLabel, lifestyleLabel, yearsWord } from '../constants';
import { calcTargets } from '../nutrition';
import Stepper from './Stepper';

interface Props {
  account: Account;
  profile: Profile;
  onEnter: () => void;
  onReset: () => void;
}

export default function Summary({ account, profile, onEnter, onReset }: Props) {
  const waterLiters = Math.round(profile.weightKg * 0.03 * 10) / 10;
  const targets = calcTargets(profile, 'maintain');

  return (
    <div className="app-shell">
      <div className="card">
        <Stepper current={2} total={3} />
        <h2>Профиль готов, {account.name}! 🎉</h2>
        <p className="lead">Вот что мы сохранили.</p>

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

        <div className="tip">
          <span className="icon">🎯</span>
          <span>
            Ваша норма поддержания ≈ <b>{targets.kcal} ккал/день</b>, воды ≈{' '}
            <b>{waterLiters} л</b>. Дальше в приложении — цели, БЖУ и трекеры.
          </span>
        </div>

        <div className="btn-row">
          <button className="btn btn-ghost" onClick={onReset}>
            Начать заново
          </button>
          <button className="btn btn-primary" onClick={onEnter}>
            Перейти в приложение
          </button>
        </div>
      </div>
    </div>
  );
}
