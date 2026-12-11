import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Cpu,
  Timer,
  Volume2,
  Square,
  CheckCircle2,
  Sparkles,
  Users,
  Play,
  Pause,
  RotateCcw,
  Coffee,
} from 'lucide-react';
import { useHearth } from '../store/hearthStore';
import type { BrainLens } from '../types/hearth';
import { LunarCircuitLab } from './lesson/LunarCircuitLab';
import { TextbookMode } from './lesson/TextbookMode';
import { sfx } from '../lib/sfx';

const LENSES: Array<{ id: BrainLens; label: string; sub: string; icon: React.ElementType }> = [
  { id: 'textbook', label: 'Standard Textbook', sub: 'Parent Empathy', icon: BookOpen },
  { id: 'visual', label: 'Visual Lab', sub: 'Playable Physics', icon: Cpu },
  { id: 'adhd', label: 'ADHD Sprint', sub: '4-Min Micro-Quest', icon: Timer },
  { id: 'dyslexia', label: 'Dyslexia + Voice', sub: 'Ruler & Read Aloud', icon: Volume2 },
];

const SPRINT_STEPS = [
  {
    id: 1,
    title: 'Spot the Series Voltage Drop',
    prompt: 'Notice why Habitat Dome dims when both modules share 1 wire loop.',
    actionLabel: 'Mark Spotted',
  },
  {
    id: 2,
    title: 'Flip to Parallel Branches',
    prompt: 'Give Habitat Dome & Rover Dock independent paths to the 12V–24V bus.',
    actionLabel: 'Verify 100% Glow',
  },
  {
    id: 3,
    title: 'Explain It to Your Table in 1 Sentence',
    prompt: '“In parallel, each branch gets full bus voltage so bulb 2 never dims!”',
    actionLabel: 'Lock In Mastery',
  },
];

const DYSLEXIA_SCRIPT =
  'In a series cir-cuit, e-lec-tri-ci-ty walks down one sin-gle road, so ev-ery room must share the same volt-age and the lights grow dim. In a par-al-lel cir-cuit, each lu-nar room gets its own di-rect branch from the so-lar bus, so the hab-i-tat dome stays at full bright-ness!';

export const LessonStudio: React.FC = () => {
  const { activeLens, setActiveLens, setActiveScene, circuitState, updateCircuit, learnerProfile, logProgress } = useHearth();

  // ADHD Sprint state
  const [secondsLeft, setSecondsLeft] = useState(240);
  const [timerRunning, setTimerRunning] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number[]>([1]);
  const [confettiKey, setConfettiKey] = useState<number>(0);

  // Dyslexia state
  const [rulerY, setRulerY] = useState(110);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSprintStep = (id: number) => {
    const exists = completedSteps.includes(id);
    const next = exists ? completedSteps.filter((x) => x !== id) : [...completedSteps, id];
    setCompletedSteps(next);

    if (!exists) {
      sfx.playSuccess();
      setConfettiKey((k) => k + 1);
      if (id === 2 && circuitState.mode !== 'parallel') {
        updateCircuit({ mode: 'parallel', batteryOn: true, resistorOhms: 2 }, false);
      }
      if (next.length === SPRINT_STEPS.length) {
        logProgress('quest_complete', 'Finished the 4-minute circuit sprint');
      }
    } else {
      sfx.playClick();
    }
  };

  const handleReadAloud = () => {
    if (speaking) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setSpeaking(false);
      return;
    }

    setSpeaking(true);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(DYSLEXIA_SCRIPT.replace(/-/g, ''));
        utter.rate = 0.92;
        utter.onend = () => setSpeaking(false);
        utter.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utter);
        return;
      } catch {
        // silent fallback below
      }
    }
    window.setTimeout(() => setSpeaking(false), 6500);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progressPct = Math.round((completedSteps.length / SPRINT_STEPS.length) * 100);
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - secondsLeft / 240);

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-5 sm:px-6">
      {/* Lesson Header + Live Brain-Lens Switcher */}
      <div className="mb-5 rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#4F5BD5]/12 px-3 py-1 text-xs font-bold text-[#4F5BD5]">
              <Sparkles className="h-3.5 w-3.5" />
              The Workshop · Grade 7 Physics · MD NGSS MS-PS2-3
            </div>
            <h1 className="mt-1.5 font-editorial text-2xl font-bold text-[#18231E] sm:text-3xl">
              Lunar Power Grid: Parallel vs. Series Circuits
            </h1>
          </div>

          <button
            onClick={() => setActiveScene('pod')}
            className="flex shrink-0 items-center gap-2 rounded-2xl bg-[#3E7C59] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#3E7C59]/20 transition hover:bg-[#32684A] active:scale-[0.98]"
          >
            <Users className="h-4 w-4" />
            Bring Circuit to Co-Op Table
          </button>
        </div>

        {/* 4-Lens Selector */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {LENSES.map((lens) => {
            const Icon = lens.icon;
            const active = activeLens === lens.id;
            return (
              <button
                key={lens.id}
                onClick={() => setActiveLens(lens.id)}
                className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                  active
                    ? 'border-[#D96B43] bg-[#D96B43]/10 shadow-xs'
                    : 'border-[#E5DEC9] bg-[#FAF7F2]/60 hover:bg-[#FAF7F2]'
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    active ? 'bg-[#D96B43] text-white' : 'bg-white text-[#18231E] border border-[#E5DEC9]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-xs font-bold text-[#18231E] sm:text-sm">{lens.label}</div>
                  <div className="text-[11px] text-[#5A6660]">{lens.sub}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Lens Body */}
      {activeLens === 'textbook' && <TextbookMode />}

      {activeLens === 'visual' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <LunarCircuitLab />
          </div>
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs">
              <h3 className="font-editorial text-lg font-bold text-[#18231E]">Mission Brief</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5A6660]">
                Right now the Habitat Dome &amp; Rover Dock share a single Series wire—so voltage splits and the
                Habitat dims. Try flipping to <strong>Parallel Branches</strong> and enabling the{' '}
                <strong>Battery Bank</strong> to hit 100% power without overloading!
              </p>
              <div className="mt-4 space-y-2">
                <div className="rounded-xl bg-[#FAF7F2] p-3 text-xs">
                  <span className="font-bold text-[#D96B43]">Try Breaking It:</span> Slide Resistor to{' '}
                  <strong>0Ω</strong> with 24V Parallel to watch real overload sparks!
                </div>
                <div className="rounded-xl bg-[#3E7C59]/10 p-3 text-xs text-[#235238]">
                  <span className="font-bold">Optimal Target:</span> Parallel · 24V · 2Ω Resistor →{' '}
                  <strong>100% Habitat &amp; Rover</strong>.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeLens === 'adhd' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-[#E5DEC9] bg-white p-6 shadow-xs">
              {/* Confetti Burst Overlay on Step Completion */}
              {confettiKey > 0 && (
                <div
                  key={confettiKey}
                  className="pointer-events-none absolute inset-x-0 top-10 z-20 flex justify-center"
                  aria-hidden="true"
                >
                  {[
                    { dx: '-90px', dy: '-36px', color: '#D96B43', rot: '-45deg' },
                    { dx: '-55px', dy: '-58px', color: '#3E7C59', rot: '35deg' },
                    { dx: '-18px', dy: '-66px', color: '#E09F3E', rot: '-25deg' },
                    { dx: '24px', dy: '-62px', color: '#4F5BD5', rot: '50deg' },
                    { dx: '64px', dy: '-52px', color: '#1D8A8A', rot: '-40deg' },
                    { dx: '96px', dy: '-30px', color: '#D96B43', rot: '65deg' },
                    { dx: '-72px', dy: '-18px', color: '#E09F3E', rot: '20deg' },
                    { dx: '78px', dy: '-14px', color: '#3E7C59', rot: '-30deg' },
                  ].map((p, idx) => (
                    <span
                      key={idx}
                      className="confetti-piece absolute h-2.5 w-2.5 rounded-xs"
                      style={
                        {
                          backgroundColor: p.color,
                          '--dx': p.dx,
                          '--dy': p.dy,
                          '--rot': p.rot,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="rounded-full bg-[#E09F3E]/18 px-3 py-1 text-xs font-bold text-[#8B5B0E]">
                    Calm 4-Minute Focus Quest
                  </span>
                  <h2 className="mt-2 font-editorial text-2xl font-bold text-[#18231E]">
                    3 Micro-Steps. Zero Clutter.
                  </h2>
                </div>

                {/* Animated SVG Circular Countdown Timer */}
                <div className="flex items-center gap-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF7F2] px-3.5 py-2">
                  <div className="relative flex h-14 w-14 items-center justify-center">
                    <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
                      <circle
                        cx="28"
                        cy="28"
                        r={ringRadius}
                        fill="none"
                        stroke="#E5DEC9"
                        strokeWidth="4.5"
                      />
                      <circle
                        cx="28"
                        cy="28"
                        r={ringRadius}
                        fill="none"
                        stroke={timerRunning ? '#D96B43' : '#3E7C59'}
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringOffset}
                        className="transition-all duration-700 ease-linear"
                      />
                    </svg>
                    <span className="absolute font-mono text-xs font-extrabold text-[#18231E]">
                      {mins}:{secs}
                    </span>
                  </div>
                  <button
                    onClick={() => setTimerRunning((r) => !r)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D96B43] text-white transition active:scale-95"
                    aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                  >
                    {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(240);
                    }}
                    className="rounded-xl border border-[#E5DEC9] bg-white p-2 text-[#5A6660] hover:text-[#18231E]"
                    aria-label="Reset timer"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Dopamine Progress Bar */}
              <div className="mt-5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-[#5A6660]">Quest Progress</span>
                  <span className="text-[#3E7C59]">{progressPct}% Complete</span>
                </div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#F1ECE3]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#D96B43] to-[#3E7C59] transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* 3 Interactive Micro-Steps */}
              <div className="mt-5 space-y-3">
                {SPRINT_STEPS.map((step) => {
                  const done = completedSteps.includes(step.id);
                  return (
                    <div
                      key={step.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                        done ? 'border-[#3E7C59]/40 bg-[#3E7C59]/8' : 'border-[#E5DEC9] bg-[#FAF7F2]/60'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            done ? 'bg-[#3E7C59] text-white' : 'bg-white border border-[#D6CEC0] text-[#18231E]'
                          }`}
                        >
                          {done ? <CheckCircle2 className="h-4 w-4" /> : step.id}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-[#18231E]">{step.title}</div>
                          <div className="text-xs text-[#5A6660]">{step.prompt}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleSprintStep(step.id)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-[0.97] ${
                          done
                            ? 'bg-[#3E7C59] text-white'
                            : 'bg-[#18231E] text-white hover:bg-[#2A3B34]'
                        }`}
                      >
                        {done ? 'Done! 🎉' : step.actionLabel}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Off-Screen Stretch / Kitchen-Table Challenge Card */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl border-2 border-[#3E7C59]/35 bg-[#F4F9F5] p-6 shadow-xs">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#3E7C59] px-3 py-1 text-xs font-bold text-white">
                <Coffee className="h-3.5 w-3.5" />
                2-Min Off-Screen Brain Break
              </div>
              <h3 className="mt-3 font-editorial text-xl font-bold text-[#18231E]">
                Kitchen-Table Challenge
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#2F4639]">
                Step away from the screen! Walk to your kitchen light switch or power strip. Count how many outlets
                stay on if you unplug ONE lamp—that’s a real-world <strong>Parallel Circuit</strong>!
              </p>
              <div className="mt-4 rounded-2xl border border-[#3E7C59]/20 bg-white p-4 text-xs text-[#5A6660]">
                <strong className="text-[#18231E]">Why Brightmind builds off-screen breaks:</strong> Short movement
                resets replenish dopamine and prevent screen fatigue for ADHD learners.
              </div>
              {progressPct === 100 && (
                <div className="mt-4 rounded-2xl bg-[#3E7C59] p-4 text-center text-sm font-bold text-white animate-toast-in">
                  🎉 Quest Complete! +1 Focus Badge unlocked for {learnerProfile.name}!
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeLens === 'dyslexia' && (
        <div className="rounded-3xl border border-[#E5DEC9] bg-[#FCF6E8] p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DEC9] pb-4">
            <div>
              <span className="rounded-full bg-[#4F5BD5]/12 px-3 py-1 text-xs font-bold text-[#4F5BD5]">
                Dyslexia-Friendly Typography + Focus Ruler
              </span>
              <h2 className="mt-2 font-editorial text-2xl font-bold text-[#18231E]">
                Move your cursor to guide the reading ruler
              </h2>
            </div>

            <button
              onClick={handleReadAloud}
              className={`flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-sm transition active:scale-[0.97] ${
                speaking ? 'bg-[#D96B43]' : 'bg-[#4F5BD5] hover:bg-[#3F4BC2]'
              }`}
            >
              {speaking ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {speaking ? 'Stop Read Aloud' : 'Read Aloud (Voice)'}
            </button>
          </div>

          {/* Animated Voice Waveform when speaking */}
          {speaking && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#4F5BD5]/10 px-4 py-2.5 text-xs font-bold text-[#4F5BD5]">
              <div className="flex items-end gap-1 h-4">
                {[45, 90, 65, 100, 55, 85, 40].map((h, i) => (
                  <span
                    key={i}
                    className="w-1 rounded-full bg-[#4F5BD5] animate-pulse"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              Reading aloud at calm 0.92× cadence…
            </div>
          )}

          {/* Reading Focus Ruler Container */}
          <div
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setRulerY(Math.max(24, Math.min(rect.height - 44, e.clientY - rect.top - 22)));
            }}
            className="relative mt-5 overflow-hidden rounded-2xl border border-[#E5DEC9] bg-[#FFFDF7] p-6 sm:p-8"
          >
            {/* Mouse-following highlight band */}
            <div
              className="pointer-events-none absolute inset-x-0 h-11 border-y-2 border-[#E09F3E]/55 bg-[#E09F3E]/12 transition-transform duration-75"
              style={{ transform: `translateY(${rulerY}px)`, top: 0 }}
            />

            <div className="dyslexia-font relative z-10 space-y-5 text-lg text-[#18231E]">
              <p>
                In a <strong>se·ries cir·cuit</strong>, e·lec·tri·ci·ty walks down one sin·gle path. Both lu·nar
                rooms share the same <strong>volt·age</strong>, so the Hab·i·tat Dome dims.
              </p>
              <p>
                In a <strong>par·al·lel cir·cuit</strong>, each room gets its own di·rect branch from the so·lar
                bus. If the Rov·er turns off, the Hab·i·tat stays bright at <strong>100% pow·er</strong>!
              </p>
            </div>
          </div>

          {/* Syllable-Chunked Key Terms */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { term: 'par·al·lel', def: 'Side-by-side branches with equal voltage' },
              { term: 'volt·age', def: 'Electrical push from Solar or Battery' },
              { term: 're·sis·tance', def: 'Safe throttle that prevents sparks' },
              { term: 'cir·cuit', def: 'Complete loop where power flows' },
            ].map((item) => (
              <div key={item.term} className="rounded-2xl border border-[#E5DEC9] bg-white p-3.5">
                <div className="dyslexia-font text-base font-bold text-[#D96B43]">{item.term}</div>
                <div className="mt-1 text-xs text-[#5A6660]">{item.def}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
