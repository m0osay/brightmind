import React, { useState } from 'react';
import { Users, Clock, ArrowRight, CalendarDays } from 'lucide-react';
import { useHearth } from '../store/hearthStore';
import { IsometricCampus } from './village/IsometricCampus';
import { CAMPUS_BUILDINGS, type CampusBuilding } from './village/campusData';
import type { BuildingId } from '../types/hearth';

const DAY_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export const VillageView: React.FC = () => {
  const { mode, learnerProfile, setActiveScene, setActiveLens, openTable, onlinePeers, generatedWeek } = useHearth();
  const [hoveredBuilding, setHoveredBuilding] = useState<BuildingId | null>(null);
  const [zoomingBuilding, setZoomingBuilding] = useState<BuildingId | null>(null);
  const isLive = mode === 'live';

  const handleSelectBuilding = (b: CampusBuilding) => {
    setZoomingBuilding(b.id);
    window.setTimeout(() => {
      setZoomingBuilding(null);
      if (b.id === 'workshop') {
        setActiveLens('visual');
        setActiveScene('lesson');
      } else {
        openTable(b.id);
      }
    }, 320);
  };

  const countFor = (b: CampusBuilding) =>
    isLive ? onlinePeers.filter((p) => p.tableId === b.id).length : b.peersCount;

  const today = DAY_KEYS[new Date().getDay()];
  const todayPlan = generatedWeek.find((d) => d.day === today) ?? (isLive ? undefined : generatedWeek[0]);

  const activeTraits = [
    learnerProfile.traits.adhd && 'Focus sprints',
    learnerProfile.traits.visual && 'Visual labs',
    learnerProfile.traits.dyslexia && 'Read-aloud',
    learnerProfile.traits.kinesthetic && 'Hands-on',
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-5 sm:px-6">
      <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-editorial text-3xl font-bold tracking-tight text-[#18231E]">
            {greeting()}, {learnerProfile.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {activeTraits.map((t) => (
              <span key={t} className="rounded-full border border-[#E5DEC9] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#5A6660]">
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => {
              setActiveLens('visual');
              setActiveScene('lesson');
            }}
            className="flex items-center gap-2 rounded-2xl bg-[#D96B43] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#D96B43]/25 transition hover:bg-[#C65B34]"
          >
            Start today’s lesson
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => openTable('workshop')}
            className="flex items-center gap-2 rounded-2xl border border-[#18231E]/15 bg-white px-4 py-3 text-sm font-bold text-[#18231E] transition hover:bg-[#F1ECE3]"
          >
            <Users className="h-4 w-4 text-[#3E7C59]" />
            Join a study table
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <IsometricCampus
            hoveredBuilding={hoveredBuilding}
            onHoverBuilding={setHoveredBuilding}
            onSelectBuilding={handleSelectBuilding}
            zoomingBuilding={zoomingBuilding}
            livePeers={isLive ? onlinePeers : undefined}
          />
        </div>

        <aside className="flex flex-col gap-4 lg:col-span-4">
          <div className="rounded-3xl border border-[#E5DEC9] bg-[#18231E] p-5 text-[#FAF7F2]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E09F3E]">
              <Clock className="h-3.5 w-3.5" />
              Today
            </div>
            {todayPlan ? (
              <div className="mt-3 space-y-2 text-sm">
                <div className="font-bold text-white">
                  {todayPlan.subject}: {todayPlan.unit}
                </div>
                <div className="text-xs text-[#FAF7F2]/70">{todayPlan.mode}</div>
                <div className="rounded-2xl bg-white/8 p-3 text-xs">
                  <div className="font-semibold text-white">Study table</div>
                  <div className="text-[#FAF7F2]/70">{todayPlan.peerPod}</div>
                </div>
                <div className="rounded-2xl bg-white/8 p-3 text-xs">
                  <div className="font-semibold text-white">Off-screen</div>
                  <div className="text-[#FAF7F2]/70">{todayPlan.offscreenActivity}</div>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex items-start gap-2 text-xs text-[#FAF7F2]/75">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" />
                Nothing planned for today. Explore any building, or ask a parent to plan your week.
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs">
            <h2 className="font-editorial text-lg font-bold text-[#18231E]">Study tables</h2>
            <div className="mt-3 space-y-2">
              {CAMPUS_BUILDINGS.map((b) => {
                const n = countFor(b);
                return (
                  <button
                    key={b.id}
                    onMouseEnter={() => setHoveredBuilding(b.id)}
                    onMouseLeave={() => setHoveredBuilding(null)}
                    onClick={() => openTable(b.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-3 text-left transition ${
                      hoveredBuilding === b.id ? 'border-[#D96B43] bg-[#FAF7F2]' : 'border-[#E5DEC9] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.accent }} />
                        <span className="text-sm font-bold text-[#18231E]">{b.name}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#5A6660]">{b.subtitle}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        n > 0 ? 'bg-[#3E7C59]/12 text-[#2B5D41]' : 'bg-[#F1ECE3] text-[#5A6660]'
                      }`}
                    >
                      {n > 0 ? `${n} here` : 'Empty'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
