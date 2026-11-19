import { useState } from 'react';
import { useStore } from '../store';
import type { Tab } from '../types';
import HomeTab from './HomeTab';
import NutritionTab from './NutritionTab';
import WaterTab from './WaterTab';

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: 'home', label: 'Главная', emoji: '🏠' },
  { id: 'nutrition', label: 'Питание', emoji: '🥗' },
  { id: 'water', label: 'Вода', emoji: '💧' },
];

export default function Dashboard({ onReset }: { onReset: () => void }) {
  const { state } = useStore();
  const [tab, setTab] = useState<Tab>('home');

  return (
    <div className="app-shell app-wide">
      <header className="topbar">
        <div className="topbar-brand">
          <span className="brand-mark small">🌿</span>
          <span>Живи легко</span>
        </div>
        <span className="topbar-user">Привет, {state.account?.name}</span>
      </header>

      <main className="tab-content">
        {tab === 'home' && <HomeTab onNavigate={setTab} onReset={onReset} />}
        {tab === 'nutrition' && <NutritionTab />}
        {tab === 'water' && <WaterTab />}
      </main>

      <nav className="tabbar">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tabbar-item ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            <span className="tabbar-emoji">{t.emoji}</span>
            <span className="tabbar-label">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
