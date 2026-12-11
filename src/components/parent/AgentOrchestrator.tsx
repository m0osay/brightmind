import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, CheckCircle2, Loader2, CalendarDays } from 'lucide-react';
import { useHearth } from '../../store/hearthStore';
import { sfx } from '../../lib/sfx';

const STEPS = ['Matching state standards', 'Adapting to learning profile', 'Booking study tables', 'Adding local meetups'];

export const AgentOrchestrator: React.FC = () => {
  const { generatedWeek, weekGeneratedFlag, applyGeneratedWeek, learnerProfile } = useHearth();
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(-1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  const run = () => {
    if (running) return;
    sfx.playPop();
    setRunning(true);
    setStep(0);
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [1, 2, 3, 4].map((n) =>
      window.setTimeout(async () => {
        setStep(n);
        if (n === 4) {
          await applyGeneratedWeek();
          setRunning(false);
        }
      }, n * 450)
    );
  };

  return (
    <section className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-xl font-bold text-[#18231E]">Weekly plan</h2>
          <p className="text-xs text-[#5A6660]">
            Built from {learnerProfile.name}’s learning profile, state standards and open study tables.
          </p>
        </div>
        <button
          onClick={run}
          disabled={running}
          className="flex items-center gap-2 rounded-2xl bg-[#D96B43] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#D96B43]/25 transition hover:bg-[#C65B34] disabled:opacity-70"
        >
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {running ? 'Planning…' : weekGeneratedFlag ? 'Rebuild week' : 'Plan this week'}
        </button>
      </div>

      {running && (
        <ol className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5">
          {STEPS.map((label, idx) => (
            <li key={label} className={`flex items-center gap-1.5 text-xs font-semibold ${step > idx ? 'text-[#3E7C59]' : step === idx ? 'text-[#18231E]' : 'text-[#A3ABA7]'}`}>
              {step > idx ? <CheckCircle2 className="h-3.5 w-3.5" /> : step === idx ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <span className="h-3.5 w-3.5" />}
              {label}
            </li>
          ))}
        </ol>
      )}

      {generatedWeek.length === 0 ? (
        <div className="mt-5 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#E5DEC9] py-10 text-center">
          <CalendarDays className="h-6 w-6 text-[#A3ABA7]" />
          <p className="text-sm text-[#5A6660]">No plan yet. Plan this week to fill in lessons, tables and off-screen activities.</p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-[#E5DEC9]">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="bg-[#FAF7F2] text-[11px] font-bold uppercase tracking-wider text-[#5A6660]">
              <tr>
                <th className="px-3.5 py-2.5">Day</th>
                <th className="px-3.5 py-2.5">Lesson</th>
                <th className="px-3.5 py-2.5">Off-screen</th>
                <th className="px-3.5 py-2.5">Study table</th>
                <th className="px-3.5 py-2.5">Standard</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DC] bg-white">
              {generatedWeek.map((row) => (
                <tr key={row.day}>
                  <td className="px-3.5 py-3 font-bold text-[#18231E]">{row.day}</td>
                  <td className="px-3.5 py-3">
                    <div className="font-bold text-[#18231E]">
                      {row.subject}: {row.unit}
                    </div>
                    <div className="text-[11px] text-[#5A6660]">{row.mode}</div>
                  </td>
                  <td className="px-3.5 py-3 text-[#5A6660]">{row.offscreenActivity}</td>
                  <td className="px-3.5 py-3 text-[#18231E]">{row.peerPod}</td>
                  <td className="px-3.5 py-3 font-mono text-[11px] text-[#5A6660]">{row.standardCode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
