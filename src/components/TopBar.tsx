import React from 'react';
import { Flame, ShieldCheck, Volume2, VolumeX, QrCode, Users, BookOpen, Compass, LayoutDashboard, LogOut, Lock } from 'lucide-react';
import { useHearth } from '../store/hearthStore';
import type { SceneId } from '../types/hearth';

const STUDENT_TABS: Array<{ scene: SceneId; label: string; icon: typeof Compass }> = [
  { scene: 'village', label: 'Campus', icon: Compass },
  { scene: 'lesson', label: 'Lesson', icon: BookOpen },
  { scene: 'pod', label: 'Study table', icon: Users },
];

export const TopBar: React.FC = () => {
  const {
    mode,
    role,
    setRole,
    activeScene,
    setActiveScene,
    safetyEvents,
    setSafetyDrawerOpen,
    ambientAudioOn,
    toggleAmbientAudio,
    setQrModalOpen,
    learnerProfile,
    live,
    activeLearner,
    setActiveLearner,
    hasKidPin,
  } = useHearth();

  const isParent = role === 'parent';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DEC9] bg-[#FAF7F2]/92 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D96B43] text-white">
              <Flame className="h-5 w-5" />
            </span>
            <span className="hidden font-editorial text-lg font-bold tracking-tight text-[#18231E] sm:inline">
              Brightmind
            </span>
          </div>

          {!isParent && (
            <nav className="flex items-center gap-0.5 rounded-full border border-[#E5DEC9] bg-[#F1ECE3]/80 p-1">
              {STUDENT_TABS.map(({ scene, label, icon: Icon }) => (
                <button
                  key={scene}
                  onClick={() => setActiveScene(scene)}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                    activeScene === scene ? 'bg-white text-[#18231E] shadow-xs' : 'text-[#5A6660] hover:text-[#18231E]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </nav>
          )}

          {isParent && mode === 'live' && live && live.learners.length > 1 && (
            <select
              value={activeLearner?.id}
              onChange={(e) => setActiveLearner(e.target.value)}
              className="rounded-full border border-[#E5DEC9] bg-white px-3 py-1.5 text-xs font-semibold text-[#18231E]"
              aria-label="Choose learner"
            >
              {live.learners.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isParent && (
            <button
              onClick={() => setSafetyDrawerOpen(true)}
              className="flex items-center gap-1.5 rounded-full border border-[#3E7C59]/30 bg-[#3E7C59]/10 px-3 py-1.5 text-xs font-semibold text-[#2B5D41] transition hover:bg-[#3E7C59]/18"
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Safety log</span>
              <span className="rounded-full bg-[#3E7C59] px-1.5 py-0.5 text-[10px] font-bold text-white">{safetyEvents.length}</span>
            </button>
          )}

          {/* Student ⇄ parent switch */}
          {isParent ? (
            <button
              onClick={() => setRole('student')}
              className="flex items-center gap-1.5 rounded-full bg-[#18231E] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#2A3B34]"
            >
              <Compass className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Open {learnerProfile.name}’s campus</span>
              <span className="sm:hidden">{learnerProfile.name}</span>
            </button>
          ) : (
            <button
              onClick={() => setRole('parent')}
              className="flex items-center gap-1.5 rounded-full border border-[#E2DAC8] bg-white px-3 py-1.5 text-xs font-semibold text-[#18231E] transition hover:border-[#D96B43]/50"
            >
              {mode === 'live' && hasKidPin ? <Lock className="h-3.5 w-3.5" /> : <LayoutDashboard className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Parent</span>
            </button>
          )}

          <button
            onClick={toggleAmbientAudio}
            className={`hidden h-8 w-8 items-center justify-center rounded-full border transition sm:flex ${
              ambientAudioOn ? 'border-[#D96B43]/40 bg-[#D96B43]/12 text-[#D96B43]' : 'border-[#E2DAC8] bg-white text-[#5A6660] hover:text-[#18231E]'
            }`}
            aria-label={ambientAudioOn ? 'Mute sounds' : 'Turn on sounds'}
          >
            {ambientAudioOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {mode === 'demo' && (
            <button
              onClick={() => setQrModalOpen(true)}
              className="hidden h-8 w-8 items-center justify-center rounded-full border border-[#E2DAC8] bg-white text-[#5A6660] hover:text-[#18231E] md:flex"
              aria-label="Open on your phone"
            >
              <QrCode className="h-4 w-4" />
            </button>
          )}

          {mode === 'live' && isParent && live && (
            <button
              onClick={() => live.signOut()}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2DAC8] bg-white text-[#5A6660] hover:text-[#18231E]"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
