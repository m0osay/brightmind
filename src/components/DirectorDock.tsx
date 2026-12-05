import React from 'react';
import { Compass, Sparkles, Users, ShieldAlert, Sliders } from 'lucide-react';
import { useHearth } from '../store/hearthStore';

const STEPS = [
  { num: 1 as const, label: 'Living Village', icon: Compass },
  { num: 2 as const, label: 'Brain-Lens Morph', icon: Sparkles },
  { num: 3 as const, label: 'Co-Op Peer Table', icon: Users },
  { num: 4 as const, label: 'Safety Firewall Test', icon: ShieldAlert },
  { num: 5 as const, label: 'Parent Autopilot', icon: Sliders },
];

export const DirectorDock: React.FC = () => {
  const { activeDirectorStep, triggerDirectorStep } = useHearth();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 no-print">
      <div className="pointer-events-auto flex items-center gap-1 overflow-x-auto rounded-2xl border border-[#18231E]/15 bg-[#18231E]/95 p-1.5 text-[#FAF7F2] shadow-2xl shadow-[#18231E]/25 backdrop-blur-md max-w-full">
        <span className="hidden xl:inline-flex items-center px-2.5 text-[10px] font-bold uppercase tracking-widest text-[#E09F3E]">
          Stage Demo
        </span>
        {STEPS.map((step) => {
          const Icon = step.icon;
          const active = activeDirectorStep === step.num;
          return (
            <button
              key={step.num}
              onClick={() => triggerDirectorStep(step.num)}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition active:scale-[0.97] ${
                active
                  ? 'bg-[#D96B43] text-white shadow-sm'
                  : 'text-[#FAF7F2]/80 hover:bg-white/10 hover:text-white'
              }`}
              title={`Press key ${step.num} for ${step.label}`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-md text-[10px] font-bold ${
                  active ? 'bg-white/20 text-white' : 'bg-white/10 text-[#E09F3E]'
                }`}
              >
                {step.num}
              </span>
              <Icon className="h-3.5 w-3.5 hidden sm:inline" />
              <span>{step.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
