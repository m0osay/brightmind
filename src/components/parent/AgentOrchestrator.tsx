import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, CheckCircle2, Loader2, ShieldCheck, Brain, Users, MapPin } from 'lucide-react';
import { useHearth } from '../../store/hearthStore';
import { sfx } from '../../lib/sfx';

const AGENTS = [
  {
    id: 'compliance',
    name: 'State Compliance Agent',
    detail: 'Aligning units to Maryland COMAR 13A.10.01 & NGSS MS-PS2-3',
    icon: ShieldCheck,
    color: '#3E7C59',
  },
  {
    id: 'neuro',
    name: 'Neuro-Adapter Agent',
    detail: 'Morphing lectures into Visual Labs + 15-min kitchen-table breaks',
    icon: Brain,
    color: '#D96B43',
  },
  {
    id: 'pod',
    name: 'Peer Pod Matcher',
    detail: 'Scheduling 3 age-matched, parent-verified study tables (Leo & Zoe)',
    icon: Users,
    color: '#4F5BD5',
  },
  {
    id: 'fieldtrip',
    name: 'Local Field-Trip Agent',
    detail: 'Matching verified Maryland co-op meetups in Silver Spring & DC',
    icon: MapPin,
    color: '#1D8A8A',
  },
];

export const AgentOrchestrator: React.FC = () => {
  const { generatedWeek, weekGeneratedFlag, applyGeneratedWeek, learnerProfile } = useHearth();
  const [running, setRunning] = useState(false);
  const [completedIndex, setCompletedIndex] = useState<number>(weekGeneratedFlag ? 4 : -1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const runSwarm = () => {
    if (running) return;
    sfx.playPop();
    setRunning(true);
    setCompletedIndex(0);

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    [1, 2, 3, 4].forEach((step, idx) => {
      const id = window.setTimeout(() => {
        setCompletedIndex(step);
        if (step < 4) {
          sfx.playClick();
        } else {
          setRunning(false);
          applyGeneratedWeek();
        }
      }, (idx + 1) * 720);
      timersRef.current.push(id);
    });
  };

  return (
    <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D96B43]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#D96B43]">
            4-Agent Curriculum Swarm
          </span>
          <h2 className="mt-1 font-editorial text-xl font-bold text-[#18231E]">
            1-Click Weekly Autopilot for {learnerProfile.name}
          </h2>
          <p className="text-xs text-[#5A6660]">
            Replaces 8+ hours of Sunday homeschool lesson planning in 3 seconds.
          </p>
        </div>

        <button
          onClick={runSwarm}
          disabled={running}
          className="flex items-center gap-2 rounded-2xl bg-[#D96B43] px-5 py-3 text-xs font-bold text-white shadow-md shadow-[#D96B43]/25 transition hover:bg-[#C65B34] disabled:opacity-70 active:scale-[0.98]"
        >
          {running ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Orchestrating 4 Agents…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              {weekGeneratedFlag ? 'Rebuild Maya’s Week' : 'Build Maya’s Week'}
            </>
          )}
        </button>
      </div>

      {/* 4 Live Agent Progress Cards */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {AGENTS.map((agent, idx) => {
          const Icon = agent.icon;
          const isDone = completedIndex > idx;
          const isActive = running && completedIndex === idx;
          return (
            <div
              key={agent.id}
              className={`rounded-2xl border p-3 transition-all ${
                isDone
                  ? 'border-[#3E7C59]/40 bg-[#3E7C59]/8'
                  : isActive
                    ? 'border-[#D96B43] bg-[#FAF7F2] shadow-xs'
                    : 'border-[#E5DEC9] bg-[#FAF7F2]/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: agent.color }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                {isDone ? (
                  <CheckCircle2 className="h-4 w-4 text-[#3E7C59]" />
                ) : isActive ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#D96B43]" />
                ) : (
                  <span className="text-[10px] font-bold text-[#5A6660]">Ready</span>
                )}
              </div>
              <div className="mt-2 text-xs font-bold text-[#18231E]">{agent.name}</div>
              <p className="mt-0.5 text-[11px] leading-snug text-[#5A6660]">{agent.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Generated Weekly Plan Table */}
      <div className="mt-5 overflow-x-auto rounded-2xl border border-[#E5DEC9]">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-[#FAF7F2] text-[11px] font-bold uppercase tracking-wider text-[#5A6660]">
            <tr>
              <th className="px-3.5 py-2.5">Day</th>
              <th className="px-3.5 py-2.5">Unit &amp; Brain-Lens</th>
              <th className="px-3.5 py-2.5">Off-Screen Activity</th>
              <th className="px-3.5 py-2.5">Verified Peer Pod</th>
              <th className="px-3.5 py-2.5">MD Standard</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE9DC] bg-white">
            {generatedWeek.map((row) => (
              <tr key={row.day} className="hover:bg-[#FAF7F2]/60">
                <td className="px-3.5 py-3 font-bold text-[#18231E]">{row.day}</td>
                <td className="px-3.5 py-3">
                  <div className="font-bold text-[#18231E]">
                    {row.subject}: {row.unit}
                  </div>
                  <div className="text-[11px] font-semibold text-[#D96B43]">{row.mode}</div>
                </td>
                <td className="px-3.5 py-3 text-[#5A6660]">{row.offscreenActivity}</td>
                <td className="px-3.5 py-3 font-semibold text-[#3E7C59]">{row.peerPod}</td>
                <td className="px-3.5 py-3 font-mono text-[11px] text-[#5A6660]">{row.standardCode}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
