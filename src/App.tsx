import React from 'react';
import { HearthProvider, useHearth, type LiveSession } from './store/hearthStore';
import { TopBar } from './components/TopBar';
import { DirectorDock } from './components/DirectorDock';
import { VillageView } from './components/VillageView';
import { LessonStudio } from './components/LessonStudio';
import { StudyPod } from './components/StudyPod';
import { ParentDashboard } from './components/ParentDashboard';
import { SafetyDrawer } from './components/SafetyDrawer';
import { SafetyToast } from './components/SafetyToast';
import { QrModal } from './components/QrModal';
import { PortfolioModal } from './components/parent/PortfolioModal';
import { LiveApp } from './live/LiveApp';
import { PinDialog } from './live/PinDialog';
import { isDemoRequested, supabase } from './lib/supabase';

const HearthShell: React.FC = () => {
  const { activeScene, portfolioModalOpen, mode } = useHearth();

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#18231E]">
      <TopBar />

      <main className={portfolioModalOpen ? 'no-print' : undefined}>
        {activeScene === 'village' && <VillageView />}
        {activeScene === 'lesson' && <LessonStudio />}
        {activeScene === 'pod' && <StudyPod />}
        {activeScene === 'parent' && <ParentDashboard />}
      </main>

      {mode === 'demo' && <DirectorDock />}
      {mode === 'demo' && <QrModal />}
      {mode === 'live' && <PinDialog />}
      <SafetyToast />
      <SafetyDrawer />
      <PortfolioModal />
    </div>
  );
};

const LiveShell: React.FC<{ live: LiveSession }> = ({ live }) => (
  // Remount the store when the signed-in user changes
  <HearthProvider key={live.userId} live={live}>
    <HearthShell />
  </HearthProvider>
);

export function App() {
  // The guided presentation demo runs with ?demo, or when no Supabase project is configured
  if (!supabase || isDemoRequested()) {
    return (
      <HearthProvider>
        <HearthShell />
      </HearthProvider>
    );
  }

  return <LiveApp>{(live) => <LiveShell live={live} />}</LiveApp>;
}

export default App;
