import React from 'react';
import { Brain, FileText, ShieldCheck, Users, Sparkles, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useHearth } from '../store/hearthStore';
import type { LearnerTraits } from '../types/hearth';
import { AgentOrchestrator } from './parent/AgentOrchestrator';
import { LocalCoopMap } from './parent/LocalCoopMap';

const TRAIT_OPTIONS: Array<{
  key: keyof LearnerTraits;
  label: string;
  desc: string;
}> = [
  { key: 'adhd', label: 'ADHD Focus Sprints', desc: '4-min quests + movement breaks' },
  { key: 'visual', label: 'Visual Learner', desc: 'Interactive labs before text' },
  { key: 'dyslexia', label: 'Dyslexia-Friendly', desc: 'Wide tracking + voice reader' },
  { key: 'kinesthetic', label: 'Hands-On Kits', desc: 'Kitchen-table physical tasks' },
];

export const ParentDashboard: React.FC = () => {
  const {
    learnerProfile,
    toggleTrait,
    setPortfolioModalOpen,
    setSafetyDrawerOpen,
    safetyEvents,
    setRole,
    setActiveScene,
  } = useHearth();

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 pb-24 pt-5 sm:px-6">
      {/* Parent Hero Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#3E7C59]/12 px-3 py-1 text-xs font-bold text-[#2B5D41]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Parent Mission Control · {learnerProfile.stateStandard}
          </div>
          <h1 className="mt-1.5 font-editorial text-2xl font-bold text-[#18231E] sm:text-3xl">
            Zero Sunday Planning Burnout. Zero Isolation. 100% Compliant.
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setSafetyDrawerOpen(true)}
            className="flex items-center gap-2 rounded-2xl border border-[#3E7C59]/35 bg-[#3E7C59]/10 px-4 py-3 text-xs font-bold text-[#235238] transition hover:bg-[#3E7C59]/18 active:scale-[0.98]"
          >
            <ShieldCheck className="h-4 w-4" />
            Safety Audit ({safetyEvents.length} Blocked)
          </button>
          <button
            onClick={() => setPortfolioModalOpen(true)}
            className="flex items-center gap-2 rounded-2xl bg-[#18231E] px-5 py-3 text-xs font-bold text-white shadow-md transition hover:bg-[#2A3B34] active:scale-[0.98]"
          >
            <FileText className="h-4 w-4 text-[#E09F3E]" />
            Export State Portfolio
          </button>
        </div>
      </div>

      {/* Row 1: Child Neuro-Profile Tuner + Social Balance Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Neuro-Profile Tuner */}
        <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4F5BD5]/12 text-[#4F5BD5]">
                <Brain className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-editorial text-lg font-bold text-[#18231E]">
                  {learnerProfile.name}’s Live Neuro-Profile Tuner
                </h2>
                <p className="text-xs text-[#5A6660]">
                  Toggling any trait instantly morphs {learnerProfile.name}’s lessons across Brightmind.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setRole('student');
                setActiveScene('lesson');
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] px-3 py-1.5 text-xs font-bold text-[#D96B43] border border-[#E5DEC9] hover:bg-[#F1ECE3]"
            >
              Preview in Student Lab
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {TRAIT_OPTIONS.map((t) => {
              const active = learnerProfile.traits[t.key];
              return (
                <button
                  key={t.key}
                  onClick={() => toggleTrait(t.key)}
                  className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${
                    active
                      ? 'border-[#D96B43] bg-[#D96B43]/8'
                      : 'border-[#E5DEC9] bg-[#FAF7F2]/60 hover:bg-[#FAF7F2]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-[#18231E]">{t.label}</div>
                    <div className="text-[11px] text-[#5A6660]">{t.desc}</div>
                  </div>
                  <span
                    className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition ${
                      active ? 'bg-[#D96B43] justify-end' : 'bg-[#D6CEC0] justify-start'
                    }`}
                  >
                    <span className="h-5 w-5 rounded-full bg-white shadow-xs" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Social Balance Card */}
        <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3E7C59]/12 text-[#3E7C59]">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-editorial text-lg font-bold text-[#18231E]">
                  Human-First Social Balance
                </h2>
                <p className="text-xs text-[#5A6660]">This week · Anti-isolation tracker</p>
              </div>
            </div>
            <span className="rounded-full bg-[#3E7C59] px-2.5 py-0.5 text-[11px] font-bold text-white">
              81% Human
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <div className="flex justify-between text-xs font-bold">
                <span className="text-[#3E7C59]">Real Peer Study &amp; Co-Op Hours</span>
                <span className="text-[#18231E]">6.5 hrs</span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-[#F1ECE3]">
                <div className="h-full w-[81%] rounded-full bg-[#3E7C59]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold">
                <span className="text-[#E09F3E]">Solo AI-Guided Prep Time</span>
                <span className="text-[#18231E]">1.5 hrs</span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-[#F1ECE3]">
                <div className="h-full w-[19%] rounded-full bg-[#E09F3E]" />
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-1.5 rounded-2xl bg-[#FAF7F2] p-3.5 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#18231E]">
              <Sparkles className="h-3.5 w-3.5 text-[#D96B43]" />
              Weekly Mastery Milestones
            </div>
            <div className="flex items-center gap-2 text-[#5A6660]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#3E7C59]" />
              Mastered Parallel vs. Series voltage drops (NGSS MS-PS2-3)
            </div>
            <div className="flex items-center gap-2 text-[#5A6660]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#3E7C59]" />
              Taught peer Leo on shared Lunar Grid board (+1 Teach Credit)
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: 4-Agent Orchestrator */}
      <AgentOrchestrator />

      {/* Row 3: Interactive Maryland Local Co-Op Map */}
      <LocalCoopMap />
    </div>
  );
};
