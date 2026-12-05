import React, { useState } from 'react';
import { Sparkles, Users, Clock, ArrowRight, Brain, CheckCircle2 } from 'lucide-react';
import { useHearth } from '../store/hearthStore';
import { IsometricCampus } from './village/IsometricCampus';
import { CAMPUS_BUILDINGS, type CampusBuilding } from './village/campusData';
import type { BuildingId } from '../types/hearth';

export const VillageView: React.FC = () => {
  const { learnerProfile, setActiveScene, setActiveLens } = useHearth();
  const [hoveredBuilding, setHoveredBuilding] = useState<BuildingId | null>(null);
  const [zoomingBuilding, setZoomingBuilding] = useState<BuildingId | null>(null);

  const handleSelectBuilding = (b: CampusBuilding) => {
    setZoomingBuilding(b.id);
    window.setTimeout(() => {
      setZoomingBuilding(null);
      if (b.id === 'workshop') {
        setActiveLens('visual');
        setActiveScene('lesson');
      } else {
        setActiveScene(b.actionTarget);
      }
    }, 320);
  };

  const activeTraits = [
    learnerProfile.traits.adhd && 'ADHD Focus Sprints',
    learnerProfile.traits.visual && 'Visual Lab First',
    learnerProfile.traits.dyslexia && 'Dyslexia + Voice',
    learnerProfile.traits.kinesthetic && 'Hands-On Kits',
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-5 sm:px-6">
      {/* Hero Thesis Strip */}
      <div className="mb-5 flex flex-col justify-between gap-4 rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D96B43]/12 px-3 py-1 text-xs font-bold text-[#D96B43]">
            <Sparkles className="h-3.5 w-3.5" />
            Good morning, {learnerProfile.name} · {learnerProfile.grade}
          </div>
          <h1 className="mt-2 font-editorial text-2xl font-bold tracking-tight text-[#18231E] sm:text-3xl">
            AI builds the lesson for your brain—then puts you at a living table with real peers.
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A6660]">
              <Brain className="h-3.5 w-3.5 text-[#4F5BD5]" />
              Active Brain Profile:
            </span>
            {activeTraits.map((t) => (
              <span
                key={t}
                className="rounded-full border border-[#E5DEC9] bg-[#FAF7F2] px-2.5 py-0.5 text-xs font-semibold text-[#18231E]"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2.5">
          <button
            onClick={() => {
              setActiveLens('visual');
              setActiveScene('lesson');
            }}
            className="flex items-center gap-2 rounded-2xl bg-[#D96B43] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#D96B43]/25 transition hover:bg-[#C65B34] active:scale-[0.98]"
          >
            Enter The Workshop
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => setActiveScene('pod')}
            className="flex items-center gap-2 rounded-2xl border border-[#18231E]/15 bg-[#FAF7F2] px-4 py-3 text-sm font-bold text-[#18231E] transition hover:bg-[#F1ECE3] active:scale-[0.98]"
          >
            <Users className="h-4 w-4 text-[#3E7C59]" />
            Join Leo & Zoe’s Table
          </button>
        </div>
      </div>

      {/* Main Grid: Isometric Campus + Campus Pulse Sidebar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <IsometricCampus
            hoveredBuilding={hoveredBuilding}
            onHoverBuilding={setHoveredBuilding}
            onSelectBuilding={handleSelectBuilding}
            zoomingBuilding={zoomingBuilding}
          />
        </div>

        {/* Campus Pulse Sidebar */}
        <aside className="flex flex-col gap-4 lg:col-span-4">
          <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-lg font-bold text-[#18231E]">Live Campus Pulse</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#3E7C59]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#2B5D41]">
                ● 4 Open Tables
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5A6660]">
              Every table is age-matched, parent-ID verified, and protected by Brightmind’s Zero-DM firewall.
            </p>

            <div className="mt-4 space-y-2.5">
              {CAMPUS_BUILDINGS.map((b) => (
                <button
                  key={b.id}
                  onMouseEnter={() => setHoveredBuilding(b.id)}
                  onMouseLeave={() => setHoveredBuilding(null)}
                  onClick={() => handleSelectBuilding(b)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                    hoveredBuilding === b.id
                      ? 'border-[#D96B43] bg-[#FAF7F2]'
                      : 'border-[#E5DEC9] bg-[#FAF7F2]/55 hover:bg-[#FAF7F2]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: b.accent }}
                      />
                      <span className="text-sm font-bold text-[#18231E]">{b.name}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#5A6660]">{b.subtitle}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#18231E] border border-[#E5DEC9]">
                    {b.peersCount} peers
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E5DEC9] bg-[#18231E] p-5 text-[#FAF7F2]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E09F3E]">
              <Clock className="h-3.5 w-3.5" />
              Up Next Today
            </div>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5 rounded-2xl bg-white/8 p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3E7C59]" />
                <div>
                  <div className="font-bold text-white">10:30 AM · Lunar Circuit Co-Op</div>
                  <div className="text-[#FAF7F2]/70">With Leo & Zoe · Solve Habitat voltage drop</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl bg-white/8 p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E09F3E]" />
                <div>
                  <div className="font-bold text-white">1:15 PM · Kitchen-Table Off-Screen Lab</div>
                  <div className="text-[#FAF7F2]/70">Copper tape + coin battery parallel card (15m)</div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
