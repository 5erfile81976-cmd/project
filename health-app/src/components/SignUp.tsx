import { useState, type FormEvent } from 'react';
import type { Account } from '../types';
import Stepper from './Stepper';

interface Props {
  onBack: () => void;
  onSubmit: (account: Account) => void;
}

interface Errors {
  name?: string;
  email?: string;
  password?: string;
}

export default function SignUp({ onBack, onSubmit }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});

  const validate = () => {
    const next: Errors = {};
    if (!name.trim()) next.name = 'Укажите имя';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Введите корректный e-mail';
    }
    if (password.length < 6) next.password = 'Минимум 6 символов';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ name: name.trim(), email: email.trim() });
  };

  return (
    <div className="app-shell">
      <div className="card">
        <Stepper current={0} total={3} />
        <h2>Знакомство</h2>
        <p className="lead">
          Профиль создаётся мгновенно и хранится локально в вашем браузере.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="name">Как к вам обращаться?</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например, Николай"
              className={errors.name ? 'invalid' : ''}
            />
            {errors.name && <div className="error">{errors.name}</div>}
          </div>

          <div className="field">
            <label htmlFor="email">E-mail (для резервной копии профиля)</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={errors.email ? 'invalid' : ''}
            />
            {errors.email && <div className="error">{errors.email}</div>}
          </div>

          <div className="field">
            <label htmlFor="password">Код-пароль</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Минимум 6 символов"
              className={errors.password ? 'invalid' : ''}
            />
            {errors.password && <div className="error">{errors.password}</div>}
          </div>

          <div className="btn-row">
            <button type="button" className="btn btn-ghost" onClick={onBack}>
              Назад
            </button>
            <button type="submit" className="btn btn-primary">
              Далее →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
