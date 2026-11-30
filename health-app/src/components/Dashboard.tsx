import { useState } from 'react';
import { useStore } from '../store';
import { lastNDays } from '../dates';
import { daysWord } from '../constants';
import type { Tab } from '../types';
import HomeTab from './HomeTab';
import NutritionTab from './NutritionTab';
import WaterTab from './WaterTab';
import LifeTab from './LifeTab';
import StatsTab from './StatsTab';
import ProfileModal from './ProfileModal';

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: 'home', label: 'Главная', emoji: '🏠' },
  { id: 'nutrition', label: 'Питание', emoji: '🥗' },
  { id: 'water', label: 'Вода и сон', emoji: '💧' },
  { id: 'life', label: 'Жизнь', emoji: '⚡' },
  { id: 'stats', label: 'Прогресс', emoji: '📊' },
];

export default function Dashboard({ onReset }: { onReset: () => void }) {
  const { state, toggleTheme, toast } = useStore();
  const [tab, setTab] = useState<Tab>('home');
  const [profileOpen, setProfileOpen] = useState(false);

  // Считаем серию активных дней за последние 14 дней
  const recentDays = lastNDays(14).reverse();
  let streak = 0;
  for (const d of recentDays) {
    const hasWater = (state.water[d] ?? 0) > 0;
    const hasMeals = (state.mealPlan[d] ?? []).some((m) => m.eaten);
    const hasHabit = state.habits.some((h) => h.completedDates.includes(d));
    const hasCheckIn = Boolean(state.checkIns[d]);
    if (hasWater || hasMeals || hasHabit || hasCheckIn) {
      streak += 1;
    } else if (streak > 0) {
      break;
    }
  }

  return (
    <div className="app-shell app-wide">
      <header className="topbar">
        <div className="topbar-brand">
          <span className="brand-mark small">🌿</span>
          <div>
            <div className="topbar-title">Живи легко</div>
            <div className="topbar-sub">
              {streak > 0
                ? `🔥 Серия: ${streak} ${daysWord(streak)}`
                : 'Твой ритм здоровья'}
            </div>
          </div>
        </div>

        <nav className="desktop-nav" aria-label="Разделы">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`desktop-nav-item ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span>{t.emoji}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        <div className="topbar-actions">
          <button
            type="button"
            className="icon-pill"
            onClick={toggleTheme}
            title={state.theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
            aria-label="Переключить тему"
          >
            {state.theme === 'light' ? '🌙' : '☀️'}
          </button>
          <button
            type="button"
            className="profile-pill"
            onClick={() => setProfileOpen(true)}
            title="Настройки профиля"
          >
            <span className="profile-avatar">
              {state.account?.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="profile-name">{state.account?.name}</span>
          </button>
        </div>
      </header>

      {toast && (
        <div className="toast-banner" role="status">
          {toast}
        </div>
      )}

      <main className="tab-content">
        {tab === 'home' && (
          <HomeTab
            onNavigate={setTab}
            onOpenProfile={() => setProfileOpen(true)}
          />
        )}
        {tab === 'nutrition' && <NutritionTab />}
        {tab === 'water' && <WaterTab />}
        {tab === 'life' && <LifeTab />}
        {tab === 'stats' && <StatsTab />}
      </main>

      <nav className="tabbar" aria-label="Мобильная навигация">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tabbar-item ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            <span className="tabbar-emoji">{t.emoji}</span>
            <span className="tabbar-label">{t.label}</span>
          </button>
        ))}
      </nav>

      {profileOpen && (
        <ProfileModal
          onClose={() => setProfileOpen(false)}
          onReset={onReset}
        />
      )}
    </div>
  );
}
