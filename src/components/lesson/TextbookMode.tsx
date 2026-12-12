import React from 'react';
import { Eye, Sparkles, AlertCircle } from 'lucide-react';
import { useHearth } from '../../store/demoSession';

const DISTRACTION_BUBBLES = [
  { text: 'Did I feed the dog?', top: '14%', left: '62%' },
  { text: 'Wait what did line 2 say again?', top: '44%', left: '54%' },
  { text: 'Too many words... zoning out', top: '72%', left: '58%' },
];

export const TextbookMode: React.FC = () => {
  const { frictionPreview, setFrictionPreview, setActiveLens, learnerProfile } = useHearth();

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#E5DEC9] bg-white p-6 shadow-xs">
      {/* Empathy Control Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E09F3E]/40 bg-[#FBF4E4] p-3.5">
        <div className="flex items-center gap-2.5">
          <Eye className="h-5 w-5 text-[#B47415]" />
          <div>
            <div className="text-xs font-bold text-[#18231E]">Grade 7 physics · Reading view</div>
            <div className="text-[11px] text-[#5A6660]">
              Compare a dense textbook page with an interactive version of the same lesson.
            </div>
          </div>
        </div>
        <button
          onClick={() => setFrictionPreview(!frictionPreview)}
          className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition active:scale-[0.97] ${
            frictionPreview
              ? 'bg-[#D96B43] text-white shadow-sm'
              : 'border border-[#D96B43]/40 bg-white text-[#D96B43] hover:bg-[#D96B43]/10'
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5" />
          {frictionPreview ? 'Friction Preview: ON' : 'Preview Friction'}
        </button>
      </div>

      {/* Dense Traditional Textbook Wall */}
      <div className="relative rounded-2xl border border-[#E5DEC9] bg-[#FCFBF8] p-6">
        <div className="text-[11px] font-bold uppercase tracking-widest text-[#5A6660]">
          Chapter 14 · Section 14.3 · Electrical Potential Difference &amp; Branch Topologies
        </div>
        <h3 className="mt-1 font-serif text-xl font-bold text-[#18231E]">
          14.3 Quantitative Comparison of Series and Parallel Resistive Networks
        </h3>

        <div
          className={`mt-4 space-y-3 font-serif text-[13.5px] leading-[1.48] text-[#2A332F] transition-all ${
            frictionPreview ? 'tracking-[-0.025em] opacity-85 animate-friction select-none' : ''
          }`}
        >
          <p>
            In a conventional series electrical configuration, discrete resistive elements R₁, R₂, …, Rₙ are
            interconnected sequentially along a singular conductive pathway such that the instantaneous electric
            current I traversing each component remains invariant throughout the closed loop. By Kirchhoff’s Voltage
            Law, the algebraic summation of potential drops across all individual resistive loads equals the total
            electromotive force supplied by the voltage source (V_total = I·R₁ + I·R₂ + … + I·Rₙ), yielding an
            equivalent resistance R_eq = ∑Rᵢ that strictly increases with each additional load introduced into the
            circuit topology.
          </p>
          <p>
            Consequently, when two identical auxiliary habitat subsystems are placed in series across a fixed 12-volt
            photovoltaic bus, the potential difference available to each subsystem decreases proportionally, causing
            measurable luminous attenuation and reduced power dissipation (P = V²/R). Moreover, any discontinuity or
            open-circuit fault occurring within a singular load immediately interrupts charge flow across the entire
            network, rendering mission-critical lunar infrastructure inoperative.
          </p>
          <p>
            Conversely, in a parallel network topology, each resistive load is bridged directly across common
            equipotential nodes such that the terminal potential difference across every branch remains equivalent to
            the bus voltage V_bus. Because total branch current bifurcates according to Ohm’s Law (I_total = V/R₁ +
            V/R₂), the reciprocal of equivalent resistance satisfies 1/R_eq = 1/R₁ + 1/R₂, ensuring independent
            operation of each subsystem while requiring protective series resistance to prevent overcurrent faults.
          </p>
        </div>

        {/* Simulated ADHD Distraction Overlay */}
        {frictionPreview && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl bg-[#FAF7F2]/25">
            {DISTRACTION_BUBBLES.map((b, i) => (
              <div
                key={i}
                style={{ top: b.top, left: b.left }}
                className="absolute animate-float-slow rounded-full border border-[#D96B43]/35 bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#D96B43] shadow-lg"
              >
                💭 {b.text}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Instant Morph Callout */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#18231E] p-4 text-white">
        <div className="text-xs sm:text-sm">
          <span className="font-bold text-[#E09F3E]">Same lesson, reshaped</span> into an interactive lab built for
          how {learnerProfile.name} learns.
        </div>
        <button
          onClick={() => {setActiveLens('visual');document.getElementById('activity-scroll')?.scrollTo(0,0)}}
          className="flex items-center gap-1.5 rounded-xl bg-[#D96B43] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#C65B34] active:scale-[0.97]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Morph to Visual Lab
        </button>
      </div>
    </div>
  );
};
