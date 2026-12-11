import React, { useEffect, useState } from 'react';
import { useHearth } from '../../store/hearthStore';

const LiveCursors: React.FC = () => {
  const { remoteCursors } = useHearth();
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {remoteCursors.map((c) => (
        <div
          key={c.key}
          className="absolute transition-all duration-100 ease-linear"
          style={{ left: `${c.x}%`, top: `${c.y}%` }}
        >
          <svg width="20" height="22" viewBox="0 0 20 22" className="drop-shadow-md">
            <path d="M2 2L17 10L10 12L7 19L2 2Z" fill={c.color} stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          <div
            className="ml-3 -mt-1 inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow-md"
            style={{ backgroundColor: c.color }}
          >
            {c.name}
          </div>
        </div>
      ))}
    </div>
  );
};

export const PeerCursors: React.FC = () => {
  const { mode } = useHearth();
  return mode === 'live' ? <LiveCursors /> : <DemoCursors />;
};

const DemoCursors: React.FC = () => {
  const { circuitState, circuitMetrics } = useHearth();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setStep((s) => (s + 1) % 3), 2600);
    return () => window.clearInterval(id);
  }, []);

  // Context-aware cursor positions that accurately reflect live circuit physics
  const leoPos = circuitMetrics.overloaded
    ? { left: '34%', top: '34%', note: 'Whoa sparks! Raise Ω!' }
    : circuitMetrics.voltage === 0
      ? { left: '20%', top: '44%', note: 'Power is 0V — flip Solar!' }
      : circuitState.mode === 'series'
        ? [
            { left: '54%', top: '36%', note: 'Why is Habitat dim?' },
            { left: '50%', top: '44%', note: 'Try Parallel Maya!' },
            { left: '56%', top: '34%', note: `Only ${circuitMetrics.habitatPowerPct}% power` },
          ][step]
        : circuitMetrics.habitatPowerPct >= 80
          ? [
              { left: '52%', top: '46%', note: `${circuitMetrics.habitatPowerPct}% Glow!! 🙌` },
              { left: '56%', top: '40%', note: 'Parallel fixed it!' },
              { left: '48%', top: '52%', note: 'Full voltage per branch' },
            ][step]
          : [
              { left: '24%', top: '48%', note: `At ${circuitMetrics.habitatPowerPct}% — add Battery!` },
              { left: '52%', top: '44%', note: 'Enable +12V Battery Bank!' },
              { left: '46%', top: '50%', note: 'Almost at 100%!' },
            ][step];

  const zoePos = circuitMetrics.overloaded
    ? { left: '38%', top: '26%', note: 'Checking 0Ω surge!', alignRight: false }
    : [
        { left: '74%', top: '48%', note: circuitState.roverOn ? `Rover ${circuitMetrics.roverPowerPct}%` : 'Rover OFF', alignRight: true },
        { left: '22%', top: '46%', note: `Bus = ${circuitMetrics.voltage}V`, alignRight: false },
        { left: '70%', top: '56%', note: `${circuitMetrics.totalWatts}W total`, alignRight: true },
      ][step];

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {/* Leo Cursor */}
      <div
        className="absolute transition-all duration-1000 ease-in-out"
        style={{ left: leoPos.left, top: leoPos.top }}
      >
        <svg width="20" height="22" viewBox="0 0 20 22" className="drop-shadow-md">
          <path
            d="M2 2L17 10L10 12L7 19L2 2Z"
            fill="#4F5BD5"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
        <div className="ml-3 -mt-1 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#4F5BD5] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-md">
          <span>Leo</span>
          <span className="text-white/85 font-medium">· {leoPos.note}</span>
        </div>
      </div>

      {/* Zoe Cursor */}
      <div
        className="absolute transition-all duration-1000 ease-in-out"
        style={{ left: zoePos.left, top: zoePos.top }}
      >
        <svg width="20" height="22" viewBox="0 0 20 22" className="drop-shadow-md">
          <path
            d="M2 2L17 10L10 12L7 19L2 2Z"
            fill="#1D8A8A"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
        <div
          className={`-mt-1 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1D8A8A] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-md ${
            zoePos.alignRight ? '-translate-x-full -ml-1' : 'ml-3'
          }`}
        >
          <span>Zoe</span>
          <span className="text-white/85 font-medium">· {zoePos.note}</span>
        </div>
      </div>
    </div>
  );
};
