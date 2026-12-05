import React from 'react';
import {
  Flame,
  ShieldCheck,
  Volume2,
  VolumeX,
  QrCode,
  Sparkles,
  Users,
  BookOpen,
  Compass,
  LayoutDashboard,
} from 'lucide-react';
import { useHearth } from '../store/hearthStore';

export const TopBar: React.FC = () => {
  const {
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
  } = useHearth();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DEC9] bg-[#FAF7F2]/92 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Brand Wordmark + Scene Nav */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveScene('village')}
            className="group flex items-center gap-2.5 rounded-xl px-1.5 py-1 text-left transition active:scale-[0.98]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D96B43] text-white shadow-sm shadow-[#D96B43]/30 transition group-hover:bg-[#C65B34]">
              <Flame className="h-5 w-5" />
            </span>
            <div>
              <div className="font-editorial text-lg font-bold tracking-tight text-[#18231E] leading-none">
                Brightmind
              </div>
              <div className="text-[11px] font-medium text-[#5A6660] tracking-wide">
                Living Homeschool Campus
              </div>
            </div>
          </button>

          {role === 'student' && (
            <nav className="hidden lg:flex items-center gap-1 rounded-full border border-[#E5DEC9] bg-[#F1ECE3]/80 p-1">
              <button
                onClick={() => setActiveScene('village')}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
                  activeScene === 'village'
                    ? 'bg-white text-[#18231E] shadow-xs'
                    : 'text-[#5A6660] hover:text-[#18231E]'
                }`}
              >
                <Compass className="h-3.5 w-3.5 text-[#D96B43]" />
                Village
              </button>
              <button
                onClick={() => setActiveScene('lesson')}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
                  activeScene === 'lesson'
                    ? 'bg-white text-[#18231E] shadow-xs'
                    : 'text-[#5A6660] hover:text-[#18231E]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 text-[#4F5BD5]" />
                Brain-Lens Lab
              </button>
              <button
                onClick={() => setActiveScene('pod')}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
                  activeScene === 'pod'
                    ? 'bg-white text-[#18231E] shadow-xs'
                    : 'text-[#5A6660] hover:text-[#18231E]'
                }`}
              >
                <Users className="h-3.5 w-3.5 text-[#3E7C59]" />
                Co-Op Table
                <span className="ml-0.5 inline-flex h-2 w-2 rounded-full bg-[#3E7C59]" />
              </button>
            </nav>
          )}
        </div>

        {/* Center: Instant Student <-> Parent Pill Toggle */}
        <div className="flex items-center rounded-full border border-[#DDD4C2] bg-[#F1ECE3] p-1 shadow-inner">
          <button
            onClick={() => setRole('student')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition active:scale-[0.98] ${
              role === 'student'
                ? 'bg-[#18231E] text-[#FAF7F2] shadow-sm'
                : 'text-[#5A6660] hover:text-[#18231E]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#E09F3E]" />
            Student View ({learnerProfile.name})
          </button>
          <button
            onClick={() => setRole('parent')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition active:scale-[0.98] ${
              role === 'parent'
                ? 'bg-[#D96B43] text-white shadow-sm'
                : 'text-[#5A6660] hover:text-[#18231E]'
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Parent View
          </button>
        </div>

        {/* Right: Safety Shield, Sound, Phone QR */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSafetyDrawerOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-[#3E7C59]/30 bg-[#3E7C59]/10 px-3 py-1.5 text-xs font-semibold text-[#2B5D41] transition hover:bg-[#3E7C59]/18 active:scale-[0.98]"
            title="Open Zero-Trust Child Safety Audit Drawer"
          >
            <ShieldCheck className="h-4 w-4 text-[#3E7C59]" />
            <span className="hidden sm:inline">Shield Active</span>
            <span className="rounded-full bg-[#3E7C59] px-1.5 py-0.5 text-[10px] font-bold text-white">
              {safetyEvents.length} blocked
            </span>
          </button>

          <button
            onClick={toggleAmbientAudio}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition active:scale-[0.98] ${
              ambientAudioOn
                ? 'border-[#D96B43]/40 bg-[#D96B43]/12 text-[#D96B43]'
                : 'border-[#E2DAC8] bg-white text-[#5A6660] hover:text-[#18231E]'
            }`}
            title={ambientAudioOn ? 'Mute tactile & ambient audio' : 'Enable tactile sounds & warm rain ambience'}
            aria-label="Toggle Sound"
          >
            {ambientAudioOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            onClick={() => setQrModalOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-[#E2DAC8] bg-white px-3 py-1.5 text-xs font-semibold text-[#18231E] transition hover:border-[#D96B43]/50 hover:bg-[#FAF7F2] active:scale-[0.98]"
          >
            <QrCode className="h-3.5 w-3.5 text-[#D96B43]" />
            <span className="hidden md:inline">Try on Phone</span>
          </button>
        </div>
      </div>
    </header>
  );
};
