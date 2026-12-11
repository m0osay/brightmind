import React from 'react';
import { ShieldCheck, X, Lock, UserCheck, EyeOff, Zap, FlaskConical } from 'lucide-react';
import { useHearth } from '../store/hearthStore';
import { DEMO_ATTACK_CHIPS } from '../lib/sentinel';

export const SafetyDrawer: React.FC = () => {
  const { safetyDrawerOpen, setSafetyDrawerOpen, safetyEvents, sendPodMessage, mode } = useHearth();

  if (!safetyDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#18231E]/45 backdrop-blur-xs"
      onClick={() => setSafetyDrawerOpen(false)}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[#E5DEC9] bg-[#FAF7F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5DEC9] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3E7C59] text-white">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-editorial text-lg font-bold text-[#18231E]">
                Safety log
              </h2>
              <p className="text-xs text-[#5A6660]">Messages blocked before they reached the table</p>
            </div>
          </div>
          <button
            onClick={() => setSafetyDrawerOpen(false)}
            className="rounded-full p-2 text-[#5A6660] hover:bg-[#F1ECE3]"
            aria-label="Close Safety Drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Guarantees Grid */}
        <div className="grid grid-cols-2 gap-2.5 p-4">
          <div className="rounded-xl border border-[#E5DEC9] bg-white p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#18231E]">
              <Lock className="h-3.5 w-3.5 text-[#3E7C59]" />
              Zero-DM Architecture
            </div>
            <p className="mt-1 text-[11px] text-[#5A6660]">No private 1:1 chats. Study tables only.</p>
          </div>
          <div className="rounded-xl border border-[#E5DEC9] bg-white p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#18231E]">
              <UserCheck className="h-3.5 w-3.5 text-[#4F5BD5]" />
              Parent-ID Verified
            </div>
            <p className="mt-1 text-[11px] text-[#5A6660]">100% peers vouched by verified parents.</p>
          </div>
          <div className="rounded-xl border border-[#E5DEC9] bg-white p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#18231E]">
              <EyeOff className="h-3.5 w-3.5 text-[#D96B43]" />
              0 PII Leaks Sent
            </div>
            <p className="mt-1 text-[11px] text-[#5A6660]">Addresses, phones & handles blocked pre-send.</p>
          </div>
          <div className="rounded-xl border border-[#E5DEC9] bg-white p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#18231E]">
              <Zap className="h-3.5 w-3.5 text-[#E09F3E]" />
              Injection Shield
            </div>
            <p className="mt-1 text-[11px] text-[#5A6660]">Blocks jailbreaks & answer-spoiling prompts.</p>
          </div>
        </div>

        {/* Quick Live Test (guided demo only) */}
        {mode === 'demo' && <div className="mx-4 rounded-2xl border border-[#D96B43]/30 bg-[#D96B43]/8 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#18231E]">
            <FlaskConical className="h-3.5 w-3.5 text-[#D96B43]" />
            Try the safety check
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {DEMO_ATTACK_CHIPS.map((chip) => (
              <button
                key={chip.id}
                onClick={() => sendPodMessage(chip.payload, 'pod-chat')}
                className="rounded-lg border border-[#D96B43]/35 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#18231E] transition hover:bg-[#D96B43] hover:text-white active:scale-[0.97]"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>}

        {/* Event Stream */}
        <div className="mt-4 flex-1 overflow-y-auto px-4 pb-6">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6660]">
              Blocked messages ({safetyEvents.length})
            </h3>

          </div>
          <div className="space-y-2.5">
            {safetyEvents.length === 0 && (
              <p className="rounded-xl border border-dashed border-[#E5DEC9] p-4 text-center text-xs text-[#5A6660]">
                Nothing blocked yet.
              </p>
            )}
            {safetyEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-[#E5DEC9] bg-white p-3.5 shadow-2xs"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="rounded-full bg-[#3E7C59]/12 px-2 py-0.5 font-bold uppercase text-[#2B5D41]">
                    {ev.category}
                  </span>
                  <span className="font-mono text-[#5A6660]">
                    {ev.timestamp}
                  </span>
                </div>
                <p className="mt-2 rounded-lg bg-[#FAF7F2] px-2.5 py-1.5 font-mono text-xs text-[#5A6660]">
                  {ev.maskedText}
                </p>
                <p className="mt-2 text-xs text-[#18231E]">
                  <span className="font-semibold text-[#3E7C59]">Kid Coaching: </span>
                  {ev.kidMessage}
                </p>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
