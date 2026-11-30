import { useStore } from '../store';

interface Props {
  savedName: string | null;
  onStart: () => void;
  onContinue: () => void;
}

const HIGHLIGHTS = [
  { emoji: '🥗', title: 'Умное БЖУ', desc: 'Нормы и рацион без лишней рутины' },
  { emoji: '💧', title: 'Вода и сон', desc: 'Мягкий контроль ритма и энергии' },
  { emoji: '⚡', title: 'Фокус и привычки', desc: '3 главных дела дня и антистресс' },
  { emoji: '🔒', title: 'Приватность', desc: 'Всё хранится локально у вас' },
];

export default function Welcome({ savedName, onStart, onContinue }: Props) {
  const { state, toggleTheme } = useStore();

  return (
    <div className="app-shell">
      <div className="card welcome-card">
        <div className="welcome-top">
          <div className="brand">
            <div className="brand-mark">🌿</div>
            <div>
              <p className="brand-title">Живи легко</p>
              <p className="brand-subtitle">личный центр здоровья и порядка</p>
            </div>
          </div>

          <button
            type="button"
            className="icon-pill"
            onClick={toggleTheme}
            title="Переключить тему"
            aria-label="Переключить тему"
          >
            {state.theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>

        <div className="hero">
          <span className="hero-badge">✨ Версия 2.0 · Баланс тела и ума</span>
          <h1>Меньше хаоса. Больше энергии каждый день.</h1>
          <p>
            Единое пространство для питания, водного баланса, сна, полезных привычек
            и главных задач дня — спокойно и без перегрузки.
          </p>
        </div>

        <div className="welcome-features">
          {HIGHLIGHTS.map((h) => (
            <div className="welcome-feature" key={h.title}>
              <span className="wf-emoji">{h.emoji}</span>
              <div>
                <div className="wf-title">{h.title}</div>
                <div className="wf-desc">{h.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {savedName ? (
          <>
            <button className="btn btn-primary" onClick={onContinue}>
              Продолжить как {savedName} →
            </button>
            <button
              className="btn btn-ghost"
              style={{ marginTop: 10 }}
              onClick={onStart}
            >
              Создать новый профиль
            </button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={onStart}>
            Начать бесплатно →
          </button>
        )}
      </div>
    </div>
  );
}
