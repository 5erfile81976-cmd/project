interface Props {
  savedName: string | null;
  onStart: () => void;
  onContinue: () => void;
}

export default function Welcome({ savedName, onStart, onContinue }: Props) {
  return (
    <div className="app-shell">
      <div className="card">
        <div className="brand">
          <div className="brand-mark">🌿</div>
          <div>
            <p className="brand-title">Живи легко</p>
            <p className="brand-subtitle">здоровье и упрощение жизни</p>
          </div>
        </div>

        <div className="hero">
          <h1>Добро пожаловать 👋</h1>
          <p>
            Поможем следить за здоровьем и навести порядок в повседневных делах —
            спокойно, шаг за шагом.
          </p>
        </div>

        <button className="btn btn-primary" onClick={onStart}>
          Создать аккаунт
        </button>

        {savedName && (
          <button
            className="btn btn-ghost"
            style={{ marginTop: 12 }}
            onClick={onContinue}
          >
            Продолжить как {savedName}
          </button>
        )}
      </div>
    </div>
  );
}
