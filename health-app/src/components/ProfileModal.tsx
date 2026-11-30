import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useStore } from '../store';
import { GENDER_OPTIONS, LIFESTYLE_OPTIONS } from '../constants';
import { parseImportedState } from '../storage';
import type { Gender, Lifestyle } from '../types';

interface Props {
  onClose: () => void;
  onReset: () => void;
}

export default function ProfileModal({ onClose, onReset }: Props) {
  const { state, setAccount, setProfile, replaceAllState, notify } = useStore();
  const profile = state.profile!;
  const account = state.account!;

  const [name, setName] = useState(account.name);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [weight, setWeight] = useState(String(profile.weightKg));
  const [age, setAge] = useState(String(profile.age));
  const [lifestyle, setLifestyle] = useState<Lifestyle>(profile.lifestyle);
  const [stepGoal, setStepGoal] = useState(String(profile.stepGoal ?? 8500));
  const [sleepGoal, setSleepGoal] = useState(String(profile.sleepGoalHours ?? 8));
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const w = Number(weight);
    const a = Number(age);
    const steps = Number(stepGoal);
    const sleep = Number(sleepGoal);

    if (!name.trim()) {
      setError('Укажите имя');
      return;
    }
    if (!Number.isFinite(w) || w < 20 || w > 300) {
      setError('Вес должен быть от 20 до 300 кг');
      return;
    }
    if (!Number.isFinite(a) || a < 1 || a > 120) {
      setError('Возраст должен быть от 1 до 120 лет');
      return;
    }

    setAccount({ ...account, name: name.trim() });
    setProfile({
      gender,
      weightKg: w,
      age: a,
      lifestyle,
      stepGoal: Number.isFinite(steps) && steps >= 1000 ? Math.round(steps) : 8500,
      sleepGoalHours: Number.isFinite(sleep) && sleep >= 4 && sleep <= 14 ? sleep : 8,
    });
    notify('Профиль обновлён — нормы пересчитаны ✨');
    onClose();
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `live-easy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Резервная копия скачана 📦');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const parsed = parseImportedState(text);
      if (!parsed) {
        setError('Не удалось прочитать файл резервной копии');
        return;
      }
      replaceAllState(parsed);
      notify('Данные успешно восстановлены! 🎉');
      onClose();
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Настройки профиля</h2>
            <p className="lead" style={{ marginBottom: 0 }}>
              Изменение веса и активности сразу обновит нормы калорий и воды.
            </p>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className="field">
            <label htmlFor="edit-name">Имя</label>
            <input
              id="edit-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Пол</label>
            <div className="option-grid cols-3">
              {GENDER_OPTIONS.map((o) => (
                <button
                  type="button"
                  key={o.value}
                  className={`option-card compact ${gender === o.value ? 'selected' : ''}`}
                  onClick={() => setGender(o.value)}
                >
                  <span className="emoji">{o.emoji}</span>
                  <span className="title">{o.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field-pair">
            <div className="field">
              <label htmlFor="edit-weight">Вес (кг)</label>
              <input
                id="edit-weight"
                type="number"
                step={0.1}
                min={20}
                max={300}
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="edit-age">Возраст</label>
              <input
                id="edit-age"
                type="number"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>
          </div>

          <div className="field-pair">
            <div className="field">
              <label htmlFor="edit-steps">Цель шагов / день</label>
              <input
                id="edit-steps"
                type="number"
                step={500}
                min={1000}
                max={50000}
                value={stepGoal}
                onChange={(e) => setStepGoal(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="edit-sleep">Цель сна (часов)</label>
              <input
                id="edit-sleep"
                type="number"
                step={0.5}
                min={4}
                max={14}
                value={sleepGoal}
                onChange={(e) => setSleepGoal(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label>Образ жизни</label>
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
          </div>

          {error && <div className="error" style={{ marginBottom: 12 }}>{error}</div>}

          <div className="btn-row" style={{ marginTop: 12 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary">
              Сохранить изменения
            </button>
          </div>
        </form>

        <div className="modal-divider" />

        <div className="backup-box">
          <div className="backup-title">Резервная копия и сброс</div>
          <div className="backup-actions">
            <button type="button" className="btn btn-sm btn-ghost" onClick={handleExport}>
              📤 Экспорт JSON
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => fileInputRef.current?.click()}
            >
              📥 Импорт JSON
            </button>
            <button type="button" className="btn btn-sm btn-danger-soft" onClick={onReset}>
              🗑️ Сбросить всё
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
