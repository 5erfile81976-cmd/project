import { useState, type FormEvent } from 'react';
import type { Gender, Lifestyle, Profile } from '../types';
import { GENDER_OPTIONS, LIFESTYLE_OPTIONS } from '../constants';
import Stepper from './Stepper';

interface Props {
  onBack: () => void;
  onSubmit: (profile: Profile) => void;
}

interface Errors {
  gender?: string;
  weight?: string;
  age?: string;
  lifestyle?: string;
}

export default function Onboarding({ onBack, onSubmit }: Props) {
  const [gender, setGender] = useState<Gender | null>(null);
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');
  const [lifestyle, setLifestyle] = useState<Lifestyle | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  const validate = () => {
    const next: Errors = {};
    const w = Number(weight);
    const a = Number(age);

    if (!gender) next.gender = 'Выберите пол';
    if (!weight.trim() || !Number.isFinite(w) || w < 20 || w > 300) {
      next.weight = 'Вес от 20 до 300 кг';
    }
    if (!age.trim() || !Number.isFinite(a) || a < 1 || a > 120) {
      next.age = 'Возраст от 1 до 120 лет';
    }
    if (!lifestyle) next.lifestyle = 'Выберите образ жизни';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      gender: gender!,
      weightKg: Number(weight),
      age: Number(age),
      lifestyle: lifestyle!,
      stepGoal: 8500,
      sleepGoalHours: 8,
    });
  };

  return (
    <div className="app-shell">
      <div className="card">
        <Stepper current={1} total={3} />
        <h2>Параметры тела и ритма</h2>
        <p className="lead">На основе этих данных рассчитаем калории, БЖУ и норму воды.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label>Пол</label>
            <div className="option-grid cols-3">
              {GENDER_OPTIONS.map((o) => (
                <button
                  type="button"
                  key={o.value}
                  className={`option-card ${gender === o.value ? 'selected' : ''}`}
                  onClick={() => setGender(o.value)}
                >
                  <span className="emoji">{o.emoji}</span>
                  <span className="title">{o.label}</span>
                </button>
              ))}
            </div>
            {errors.gender && <div className="error">{errors.gender}</div>}
          </div>

          <div className="field-pair">
            <div className="field">
              <label htmlFor="weight">Текущий вес</label>
              <div className="input-suffix">
                <input
                  id="weight"
                  type="number"
                  inputMode="decimal"
                  min={20}
                  max={300}
                  step={0.1}
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="72"
                  className={errors.weight ? 'invalid' : ''}
                />
                <span className="suffix">кг</span>
              </div>
              {errors.weight && <div className="error">{errors.weight}</div>}
            </div>

            <div className="field">
              <label htmlFor="age">Возраст</label>
              <input
                id="age"
                type="number"
                inputMode="numeric"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="28"
                className={errors.age ? 'invalid' : ''}
              />
              {errors.age && <div className="error">{errors.age}</div>}
            </div>
          </div>

          <div className="field">
            <label>Уровень активности</label>
            <div className="option-grid">
              {LIFESTYLE_OPTIONS.map((o) => (
                <button
                  type="button"
                  key={o.value}
                  className={`option-card row ${lifestyle === o.value ? 'selected' : ''}`}
                  onClick={() => setLifestyle(o.value)}
                >
                  <span className="emoji">{o.emoji}</span>
                  <span className="row-label">
                    <span className="title">{o.label}</span>
                    <span className="desc">{o.description}</span>
                  </span>
                </button>
              ))}
            </div>
            {errors.lifestyle && <div className="error">{errors.lifestyle}</div>}
          </div>

          <div className="btn-row">
            <button type="button" className="btn btn-ghost" onClick={onBack}>
              Назад
            </button>
            <button type="submit" className="btn btn-primary">
              Рассчитать план →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
