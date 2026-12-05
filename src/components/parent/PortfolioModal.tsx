import React from 'react';
import { X, Printer, CheckCircle2, FileCheck2, ShieldCheck } from 'lucide-react';
import { useHearth } from '../../store/hearthStore';

export const PortfolioModal: React.FC = () => {
  const { portfolioModalOpen, setPortfolioModalOpen, learnerProfile, generatedWeek, circuitState } =
    useHearth();

  if (!portfolioModalOpen) return null;

  const totalMins = generatedWeek.reduce((acc, w) => acc + w.durationMins, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18231E]/55 p-4 backdrop-blur-xs print-portfolio-backdrop"
      onClick={() => setPortfolioModalOpen(false)}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E5DEC9] bg-white p-6 sm:p-8 shadow-2xl animate-toast-in print-portfolio-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E5DEC9] pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#3E7C59] text-white">
              <FileCheck2 className="h-6 w-6" />
            </span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#3E7C59]">
                Maryland Homeschool Compliance Export
              </div>
              <h2 className="font-editorial text-2xl font-bold text-[#18231E]">
                {learnerProfile.name}’s Portfolio Summary
              </h2>
            </div>
          </div>
          <button
            onClick={() => setPortfolioModalOpen(false)}
            className="rounded-full p-2 text-[#5A6660] hover:bg-[#F1ECE3] no-print"
            aria-label="Close Portfolio Modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Compliance Meta Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF7F2] p-3">
            <div className="text-[10px] font-bold uppercase text-[#5A6660]">Student</div>
            <div className="mt-0.5 text-sm font-bold text-[#18231E]">
              {learnerProfile.name} · {learnerProfile.grade}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF7F2] p-3">
            <div className="text-[10px] font-bold uppercase text-[#5A6660]">Regulation</div>
            <div className="mt-0.5 text-sm font-bold text-[#3E7C59]">COMAR 13A.10.01</div>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF7F2] p-3">
            <div className="text-[10px] font-bold uppercase text-[#5A6660]">Logged Hours</div>
            <div className="mt-0.5 text-sm font-bold text-[#18231E]">
              {(totalMins / 60).toFixed(1)} hrs (Week)
            </div>
          </div>
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF7F2] p-3">
            <div className="text-[10px] font-bold uppercase text-[#5A6660]">Peer Credits</div>
            <div className="mt-0.5 text-sm font-bold text-[#4F5BD5]">
              {circuitState.peerTeachAwarded ? '4 Verified Pods (+1 Teach)' : '3 Verified Pods'}
            </div>
          </div>
        </div>

        {/* Work Samples & Standards Evidence */}
        <div className="mt-5 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6660]">
            Documented Instruction &amp; Work Samples
          </h3>
          {generatedWeek.map((item) => (
            <div
              key={item.day}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[#E5DEC9] p-3.5 text-xs"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3E7C59]" />
                <div>
                  <div className="font-bold text-[#18231E]">
                    {item.subject} — {item.unit}
                  </div>
                  <div className="mt-0.5 text-[#5A6660]">
                    Off-Screen Artifact: {item.offscreenActivity}
                  </div>
                </div>
              </div>
              <span className="shrink-0 rounded-md bg-[#FAF7F2] px-2 py-1 font-mono text-[10px] font-bold text-[#5A6660] border border-[#E5DEC9]">
                {item.standardCode}
              </span>
            </div>
          ))}
        </div>

        {/* Footer Attestation + Print */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DEC9] pt-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3E7C59]">
            <ShieldCheck className="h-4 w-4" />
            Ready for Maryland county umbrella or portfolio review
          </div>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-xl bg-[#18231E] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#2A3B34] active:scale-[0.98] no-print"
          >
            <Printer className="h-4 w-4" />
            Print / Save as PDF
          </button>
        </div>
      </div>
    </div>
  );
};
