import React, { useMemo } from 'react';
import { Sun, BatteryCharging, Zap, Home, Cpu, AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { useHearth } from '../../store/demoSession';

interface LunarCircuitLabProps {
  compact?: boolean;
  peerReaction?: boolean;
}

export const LunarCircuitLab: React.FC<LunarCircuitLabProps> = ({
  compact = false,
  peerReaction = false,
}) => {
  const { circuitState, circuitMetrics, updateCircuit } = useHearth();

  // Build deterministic live power waveform bars for the telemetry strip
  const graphBars = useMemo(() => {
    const base = Math.min(100, Math.round((circuitMetrics.totalWatts / 160) * 100));
    return [0.72, 0.85, 0.94, 0.88, 1.0, 0.96, 1.0, 0.92].map((mult) =>
      Math.max(6, Math.min(100, Math.round(base * mult)))
    );
  }, [circuitMetrics.totalWatts]);

  const flowActive = circuitMetrics.currentAmps > 0;
  const flowDuration = Math.max(0.28, 1.6 - circuitMetrics.currentAmps * 0.14);

  return (
    <div className="rounded-3xl border border-[#E5DEC9] bg-white p-4 sm:p-5 shadow-xs">
      {/* Header + Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#D96B43]" />
            <h3 className="font-editorial text-lg font-bold text-[#18231E]">
              Lunar Power Grid Simulator
            </h3>
          </div>
          <p className="text-xs text-[#5A6660]">
            Wire Series vs. Parallel branches to power both the Habitat Dome & Rover Dock at 100%.
          </p>
        </div>

        {/* Series vs Parallel Wiring Switch */}
        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-[#DDD4C2] bg-[#F1ECE3] p-1">
            <button
              onClick={() => updateCircuit({ mode: 'series' }, peerReaction)}
              className={`rounded-full px-2.5 py-1.5 text-xs font-bold transition active:scale-[0.97] ${
                circuitState.mode === 'series'
                  ? 'bg-[#18231E] text-white shadow-xs'
                  : 'text-[#5A6660] hover:text-[#18231E]'
              }`}
            >
              Series Loop
            </button>
            <button
              onClick={() => updateCircuit({ mode: 'parallel' }, peerReaction)}
              className={`rounded-full px-2.5 py-1.5 text-xs font-bold transition active:scale-[0.97] ${
                circuitState.mode === 'parallel'
                  ? 'bg-[#3E7C59] text-white shadow-xs'
                  : 'text-[#5A6660] hover:text-[#18231E]'
              }`}
            >
              Parallel Branches
            </button>
          </div>
          <button
            onClick={() =>
              updateCircuit(
                {
                  mode: 'series',
                  solarOn: true,
                  batteryOn: false,
                  resistorOhms: 2,
                  habitatOn: true,
                  roverOn: true,
                },
                false
              )
            }
            className="rounded-full border border-[#E5DEC9] p-2 text-[#5A6660] hover:bg-[#FAF7F2] hover:text-[#18231E]"
            title="Reset circuit"
            aria-label="Reset circuit"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Status Banner */}
      <div
        className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-bold ${
          circuitMetrics.overloaded
            ? 'border-[#D96B43] bg-[#D96B43]/12 text-[#A63D19]'
            : circuitMetrics.habitatPowerPct >= 90 && circuitState.mode === 'parallel'
              ? 'border-[#3E7C59]/40 bg-[#3E7C59]/12 text-[#235238]'
              : 'border-[#E09F3E]/40 bg-[#E09F3E]/12 text-[#7A5110]'
        }`}
      >
        <div className="flex items-center gap-2">
          {circuitMetrics.overloaded ? (
            <AlertTriangle className="h-4 w-4 text-[#D96B43]" />
          ) : circuitMetrics.habitatPowerPct >= 90 && circuitState.mode === 'parallel' ? (
            <CheckCircle2 className="h-4 w-4 text-[#3E7C59]" />
          ) : (
            <Zap className="h-4 w-4 text-[#E09F3E]" />
          )}
          <span>{circuitMetrics.statusLabel}</span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span>{circuitMetrics.voltage}V</span>
          <span>{circuitMetrics.currentAmps}A</span>
          <span>{circuitMetrics.totalWatts}W</span>
        </div>
      </div>

      {/* Interactive SVG Circuit Board */}
      <div className="relative mt-3 overflow-hidden rounded-2xl border border-[#23322B] bg-[#16221D] p-3">
        <svg viewBox="0 0 680 300" className="h-auto w-full select-none">
          {/* Blueprint Grid */}
          <defs>
            <pattern id="lunarGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#2A3E35" strokeWidth="0.8" />
            </pattern>
            <radialGradient id="domeGlow">
              <stop offset="0%" stopColor="#FFE18C" stopOpacity={Math.max(0.1, circuitMetrics.habitatPowerPct / 100)} />
              <stop offset="100%" stopColor="#FFE18C" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="roverGlow">
              <stop offset="0%" stopColor="#7DE2D1" stopOpacity={Math.max(0.1, circuitMetrics.roverPowerPct / 100)} />
              <stop offset="100%" stopColor="#7DE2D1" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="680" height="300" fill="url(#lunarGrid)" />

          {/* Wiring Paths — Series vs Parallel */}
          {circuitState.mode === 'series' ? (
            <g>
              <path
                d="M 110 85 L 250 85 L 430 85 L 555 85 L 555 215 L 430 215 L 110 215 Z"
                fill="none"
                stroke="#354D42"
                strokeWidth="7"
                strokeLinejoin="round"
              />
              {flowActive && (
                <path
                  d="M 110 85 L 250 85 L 430 85 L 555 85 L 555 215 L 430 215 L 110 215 Z"
                  fill="none"
                  stroke={circuitMetrics.overloaded ? '#FF6B4A' : '#F3B84E'}
                  strokeWidth="3.5"
                  strokeDasharray="10 18"
                  strokeLinecap="round"
                  style={{
                    animation: `flowDash ${flowDuration}s linear infinite`,
                  }}
                />
              )}
            </g>
          ) : (
            <g>
              {/* Main Power Bus */}
              <path
                d="M 110 85 L 555 85 M 110 215 L 555 215 M 110 85 L 110 215"
                fill="none"
                stroke="#354D42"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Branch 1: Habitat Dome */}
              <path
                d="M 380 85 L 380 215"
                fill="none"
                stroke={circuitState.habitatOn ? '#354D42' : '#25352E'}
                strokeWidth="7"
              />
              {/* Branch 2: Rover Dock */}
              <path
                d="M 555 85 L 555 215"
                fill="none"
                stroke={circuitState.roverOn ? '#354D42' : '#25352E'}
                strokeWidth="7"
              />
              {flowActive && (
                <>
                  <path
                    d="M 110 85 L 555 85"
                    fill="none"
                    stroke={circuitMetrics.overloaded ? '#FF6B4A' : '#5FD39B'}
                    strokeWidth="3.5"
                    strokeDasharray="10 18"
                    style={{ animation: `flowDash ${flowDuration}s linear infinite` }}
                  />
                  {circuitState.habitatOn && (
                    <path
                      d="M 380 85 L 380 215 L 110 215"
                      fill="none"
                      stroke={circuitMetrics.overloaded ? '#FF6B4A' : '#5FD39B'}
                      strokeWidth="3.5"
                      strokeDasharray="10 18"
                      style={{ animation: `flowDash ${flowDuration}s linear infinite` }}
                    />
                  )}
                  {circuitState.roverOn && (
                    <path
                      d="M 555 85 L 555 215 L 380 215"
                      fill="none"
                      stroke={circuitMetrics.overloaded ? '#FF6B4A' : '#5FD39B'}
                      strokeWidth="3.5"
                      strokeDasharray="10 18"
                      style={{ animation: `flowDash ${flowDuration}s linear infinite` }}
                    />
                  )}
                </>
              )}
            </g>
          )}

          {/* Solar + Battery Power Source Node (Left) */}
          <g
            transform="translate(110, 150)"
            className="cursor-pointer"
            onClick={() => updateCircuit({ solarOn: !circuitState.solarOn }, peerReaction)}
          >
            <rect
              x="-52"
              y="-46"
              width="104"
              height="92"
              rx="14"
              fill="#20322B"
              stroke={circuitMetrics.voltage > 0 ? '#E09F3E' : '#4C6057'}
              strokeWidth="2.5"
            />
            <text x="0" y="-20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FAF7F2">
              POWER BUS
            </text>
            <text x="0" y="6" textAnchor="middle" fontSize="22" fontWeight="800" fill="#F3B84E">
              {circuitMetrics.voltage}V
            </text>
            <text x="0" y="28" textAnchor="middle" fontSize="9.5" fill="#9EB4A8">
              {circuitState.solarOn ? 'Solar ON' : 'Solar OFF'} · {circuitState.batteryOn ? 'Batt ON' : 'Batt OFF'}
            </text>
          </g>

          {/* Resistor Node (Top Left) */}
          <g transform="translate(245, 85)">
            <rect x="-46" y="-22" width="92" height="44" rx="10" fill="#24372F" stroke="#D96B43" strokeWidth="2" />
            <path
              d="M -32 0 L -22 -8 L -12 8 L -2 -8 L 8 8 L 18 -8 L 28 0"
              fill="none"
              stroke="#D96B43"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text x="0" y="34" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FAF7F2">
              Resistor: {circuitState.resistorOhms}Ω
            </text>
          </g>

          {/* Habitat Dome Load */}
          <g
            transform={circuitState.mode === 'series' ? 'translate(415, 85)' : 'translate(380, 150)'}
            className="cursor-pointer"
            onClick={() => updateCircuit({ habitatOn: !circuitState.habitatOn }, peerReaction)}
          >
            <circle cx="0" cy="0" r="54" fill="url(#domeGlow)" />
            <rect
              x="-52"
              y="-34"
              width="104"
              height="68"
              rx="14"
              fill={circuitState.habitatOn ? '#253C32' : '#1B2722'}
              stroke={circuitMetrics.habitatPowerPct >= 80 ? '#5FD39B' : '#E09F3E'}
              strokeWidth="2.5"
            />
            <text x="0" y="-10" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FAF7F2">
              HABITAT DOME
            </text>
            <text
              x="0"
              y="14"
              textAnchor="middle"
              fontSize="18"
              fontWeight="800"
              fill={circuitMetrics.habitatPowerPct >= 80 ? '#7EF0B8' : '#F3B84E'}
            >
              {circuitState.habitatOn ? `${circuitMetrics.habitatPowerPct}%` : 'OFF'}
            </text>
          </g>

          {/* Rover Dock Load */}
          <g
            transform="translate(555, 150)"
            className="cursor-pointer"
            onClick={() => updateCircuit({ roverOn: !circuitState.roverOn }, peerReaction)}
          >
            <circle cx="0" cy="0" r="54" fill="url(#roverGlow)" />
            <rect
              x="-52"
              y="-34"
              width="104"
              height="68"
              rx="14"
              fill={circuitState.roverOn ? '#21383A' : '#1B2722'}
              stroke={circuitMetrics.roverPowerPct >= 80 ? '#7DE2D1' : '#4F5BD5'}
              strokeWidth="2.5"
            />
            <text x="0" y="-10" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FAF7F2">
              ROVER DOCK
            </text>
            <text
              x="0"
              y="14"
              textAnchor="middle"
              fontSize="18"
              fontWeight="800"
              fill={circuitMetrics.roverPowerPct >= 80 ? '#7DE2D1' : '#A9B2F7'}
            >
              {circuitState.roverOn ? `${circuitMetrics.roverPowerPct}%` : 'OFF'}
            </text>
          </g>

          {/* Overload Sparks */}
          {circuitMetrics.overloaded && (
            <g transform="translate(245, 85)" className="animate-pulse">
              <path
                d="M -18 -26 L -4 -10 L 8 -28 L 12 -8 L 28 -18"
                fill="none"
                stroke="#FF8A4C"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx="0" cy="-24" r="5" fill="#FFE066" />
              <circle cx="22" cy="-14" r="4" fill="#FF6B4A" />
            </g>
          )}
        </svg>
      </div>

      {/* Tactile Control Deck */}
      <div className={`mt-3.5 grid gap-2.5 ${compact ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 md:grid-cols-5'}`}>
        <button
          onClick={() => updateCircuit({ solarOn: !circuitState.solarOn }, peerReaction)}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition active:scale-[0.97] ${
            circuitState.solarOn
              ? 'border-[#E09F3E] bg-[#E09F3E]/15 text-[#7A5110]'
              : 'border-[#E5DEC9] bg-[#FAF7F2] text-[#5A6660]'
          }`}
        >
          <Sun className="h-3.5 w-3.5" />
          Solar {circuitState.solarOn ? '12V' : 'OFF'}
        </button>

        <button
          onClick={() => updateCircuit({ batteryOn: !circuitState.batteryOn }, peerReaction)}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition active:scale-[0.97] ${
            circuitState.batteryOn
              ? 'border-[#3E7C59] bg-[#3E7C59]/15 text-[#235238]'
              : 'border-[#E5DEC9] bg-[#FAF7F2] text-[#5A6660]'
          }`}
        >
          <BatteryCharging className="h-3.5 w-3.5" />
          Battery {circuitState.batteryOn ? '+12V' : 'OFF'}
        </button>

        <button
          onClick={() => updateCircuit({ habitatOn: !circuitState.habitatOn }, peerReaction)}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition active:scale-[0.97] ${
            circuitState.habitatOn
              ? 'border-[#D96B43] bg-[#D96B43]/15 text-[#9C4221]'
              : 'border-[#E5DEC9] bg-[#FAF7F2] text-[#5A6660]'
          }`}
        >
          <Home className="h-3.5 w-3.5" />
          Habitat {circuitState.habitatOn ? 'ON' : 'OFF'}
        </button>

        <button
          onClick={() => updateCircuit({ roverOn: !circuitState.roverOn }, peerReaction)}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition active:scale-[0.97] ${
            circuitState.roverOn
              ? 'border-[#1D8A8A] bg-[#1D8A8A]/15 text-[#145C5C]'
              : 'border-[#E5DEC9] bg-[#FAF7F2] text-[#5A6660]'
          }`}
        >
          <Cpu className="h-3.5 w-3.5" />
          Rover {circuitState.roverOn ? 'ON' : 'OFF'}
        </button>

        {!compact && (
          <div className="col-span-2 sm:col-span-1 flex flex-col justify-center rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-1.5">
            <div className="flex justify-between text-[10px] font-bold text-[#5A6660]">
              <span>Resistor</span>
              <span className="text-[#18231E]">{circuitState.resistorOhms}Ω</span>
            </div>
            <input
              type="range"
              min={0}
              max={8}
              step={1}
              value={circuitState.resistorOhms}
              onChange={(e) => updateCircuit({ resistorOhms: Number(e.target.value) }, peerReaction)}
              className="mt-1 h-1.5 w-full accent-[#D96B43]"
              aria-label="Resistor Ohms"
            />
          </div>
        )}
      </div>

      {/* Compact resistor slider + Live Power Output Graph */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DEC9] bg-[#FAF7F2] px-3.5 py-2.5">
        {compact && (
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-bold text-[#5A6660]">Resistor {circuitState.resistorOhms}Ω</span>
            <input
              type="range"
              min={0}
              max={8}
              step={1}
              value={circuitState.resistorOhms}
              onChange={(e) => updateCircuit({ resistorOhms: Number(e.target.value) }, peerReaction)}
              className="h-1.5 w-24 accent-[#D96B43]"
              aria-label="Resistor Ohms"
            />
          </div>
        )}
        <div className="flex flex-1 items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#5A6660]">
              Live Power Output
            </div>
            <div className="font-mono text-sm font-bold text-[#18231E]">
              {circuitMetrics.totalWatts} W{' '}
              <span className="text-xs font-normal text-[#5A6660]">
                ({circuitState.mode.toUpperCase()})
              </span>
            </div>
          </div>
          <div className="hidden h-9 items-end gap-1.5 sm:flex">
            {graphBars.map((h, i) => (
              <div
                key={i}
                className="w-3 rounded-t-sm transition-all duration-300"
                style={{
                  height: `${h}%`,
                  backgroundColor: circuitMetrics.overloaded
                    ? '#D96B43'
                    : circuitMetrics.habitatPowerPct >= 90
                      ? '#3E7C59'
                      : '#E09F3E',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
