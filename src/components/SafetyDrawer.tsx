import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useHearth } from '../store/demoSession';


export const SafetyDrawer: React.FC = () => {
  const { safetyDrawerOpen, setSafetyDrawerOpen, safetyEvents } = useHearth();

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

        <p className="p-5 text-sm leading-6 text-[#526457]">This family view shows the feedback Maya received. Private details are hidden. Messages that pass the check stay out of this log.</p>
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
                    {ev.category==='pii'?'Personal details':ev.category==='unkind'?'Unkind words':'Answer request'}
                  </span>
                  <span className="font-mono text-[#5A6660]">
                    {ev.timestamp}
                  </span>
                </div>
                <p className="mt-2 rounded-lg bg-[#FAF7F2] px-2.5 py-1.5 font-mono text-xs text-[#5A6660]">
                  {ev.maskedText}
                </p>
                <p className="mt-2 text-xs text-[#18231E]">
                  <span className="font-semibold text-[#3E7C59]">Feedback: </span>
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
