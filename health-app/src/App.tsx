import { useState } from 'react';
import type { Account, Profile } from './types';
import { useStore } from './store';
import Welcome from './components/Welcome';
import SignUp from './components/SignUp';
import Onboarding from './components/Onboarding';
import Summary from './components/Summary';
import Dashboard from './components/Dashboard';

type Step = 'welcome' | 'signup' | 'onboarding' | 'summary' | 'dashboard';

export default function App() {
  const store = useStore();
  const { state } = store;

  const [step, setStep] = useState<Step>(() => {
    if (state.account && state.profile) return 'dashboard';
    if (state.account) return 'onboarding';
    return 'welcome';
  });

  const handleSignUp = (a: Account) => {
    store.setAccount(a);
    setStep('onboarding');
  };

  const handleOnboardingDone = (p: Profile) => {
    store.setProfile({
      ...p,
      stepGoal: p.stepGoal ?? 8500,
      sleepGoalHours: p.sleepGoalHours ?? 8,
    });
    setStep('summary');
  };

  const handleContinue = () => {
    if (state.account && state.profile) setStep('dashboard');
    else if (state.account) setStep('onboarding');
    else setStep('signup');
  };

  const handleReset = () => {
    store.resetAll();
    setStep('welcome');
  };

  switch (step) {
    case 'signup':
      return <SignUp onBack={() => setStep('welcome')} onSubmit={handleSignUp} />;
    case 'onboarding':
      return (
        <Onboarding onBack={() => setStep('welcome')} onSubmit={handleOnboardingDone} />
      );
    case 'summary':
      if (!state.account || !state.profile) return null;
      return (
        <Summary
          account={state.account}
          profile={state.profile}
          onEnter={() => setStep('dashboard')}
          onReset={handleReset}
        />
      );
    case 'dashboard':
      if (!state.account || !state.profile) return null;
      return <Dashboard onReset={handleReset} />;
    case 'welcome':
    default:
      return (
        <Welcome
          savedName={state.account?.name ?? null}
          onStart={() => setStep('signup')}
          onContinue={handleContinue}
        />
      );
  }
}
