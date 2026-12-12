import React from 'react';
import { ShieldCheck, X, ArrowUpRight } from 'lucide-react';
import { useHearth } from '../store/demoSession';

export const SafetyToast: React.FC = () => {
  const { latestToast, dismissToast, setSafetyDrawerOpen, role, activeDirectorStep } = useHearth();

  if (!latestToast || activeDirectorStep === 4) return null;

  return (
    <div role="alert" className="fixed right-4 top-18 z-50 w-[min(92vw,410px)] animate-toast-in">
      <div className="rounded-2xl border-2 border-[#3E7C59]/40 bg-white p-4 shadow-xl shadow-[#18231E]/12">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3E7C59]/12 text-[#3E7C59]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#3E7C59] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Not sent
              </span>
              <span className="text-[11px] font-semibold text-[#5A6660]">
                {latestToast.category === 'pii'
                  ? 'Private info'
                  : latestToast.category === 'prompt-injection'
                    ? 'Asking for answers'
                    : 'Unkind words'}
              </span>
            </div>
            <p className="mt-1.5 text-sm font-semibold text-[#18231E] leading-snug">
              {latestToast.kidMessage}
            </p>
            <p className="mt-1 rounded-lg bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-mono text-[#5A6660] line-through decoration-[#D96B43]/70">
              {latestToast.maskedText}
            </p>
            {role === 'parent' && <button
              onClick={() => {
                dismissToast();
                setSafetyDrawerOpen(true);
              }}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#3E7C59] hover:underline"
            >
              Open safety log
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>}
          </div>
          <button
            onClick={dismissToast}
            className="rounded-lg p-1 text-[#5A6660] hover:bg-[#F1ECE3]"
            aria-label="Dismiss alert"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
