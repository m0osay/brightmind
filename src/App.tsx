import React from 'react';
import { HearthProvider, useHearth } from './store/hearthStore';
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

const HearthShell: React.FC = () => {
  const { activeScene, portfolioModalOpen } = useHearth();

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#18231E]">
      <TopBar />

      <main className={portfolioModalOpen ? 'no-print' : undefined}>
        {activeScene === 'village' && <VillageView />}
        {activeScene === 'lesson' && <LessonStudio />}
        {activeScene === 'pod' && <StudyPod />}
        {activeScene === 'parent' && <ParentDashboard />}
      </main>

      <DirectorDock />
      <SafetyToast />
      <SafetyDrawer />
      <QrModal />
      <PortfolioModal />
    </div>
  );
};

export function App() {
  return (
    <HearthProvider>
      <HearthShell />
    </HearthProvider>
  );
}

export default App;
