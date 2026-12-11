import React, { useRef } from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import { useHearth } from '../store/hearthStore';
import { LunarCircuitLab } from './lesson/LunarCircuitLab';
import { PeerCursors } from './pod/PeerCursors';
import { PodChat } from './pod/PodChat';
import { CAMPUS_BUILDINGS } from './village/campusData';
import type { BuildingId } from '../types/hearth';

const TABLE_PROMPTS: Record<BuildingId, string> = {
  workshop: 'Power the Habitat Dome and Rover Dock at full brightness. Why does series dim them?',
  greenhouse: 'Design a sealed jar ecosystem that survives a week. What has to cycle?',
  observatory: 'If Earth were a 2 cm marble, how far away and how big would the Moon be?',
  campfire: 'Pick a claim from what you are reading. What evidence would change your mind?',
};

const DEMO_PEERS = [
  { key: 'maya', name: 'Maya', color: '#D96B43' },
  { key: 'leo', name: 'Leo', color: '#4F5BD5' },
  { key: 'zoe', name: 'Zoe', color: '#1D8A8A' },
];

export const StudyPod: React.FC = () => {
  const { mode, circuitState, updateCircuit, activeTableId, openTable, onlinePeers, activeLearner, broadcastCursor } =
    useHearth();
  const boardRef = useRef<HTMLDivElement | null>(null);
  const isLive = mode === 'live';
  const table = CAMPUS_BUILDINGS.find((b) => b.id === activeTableId) ?? CAMPUS_BUILDINGS[0];
  const hasBoard = activeTableId === 'workshop';

  const peers = isLive
    ? onlinePeers.filter((p) => p.tableId === activeTableId)
    : DEMO_PEERS;

  const onBoardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isLive || !boardRef.current) return;
    const r = boardRef.current.getBoundingClientRect();
    broadcastCursor(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-5 sm:px-6">
      {/* Table switcher */}
      <div className="mb-4 flex gap-1.5 overflow-x-auto">
        {CAMPUS_BUILDINGS.map((b) => (
          <button
            key={b.id}
            onClick={() => openTable(b.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              b.id === activeTableId ? 'border-[#18231E] bg-[#18231E] text-white' : 'border-[#E5DEC9] bg-white text-[#5A6660] hover:text-[#18231E]'
            }`}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: b.accent }} />
            {b.name}
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-col justify-between gap-4 rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs lg:flex-row lg:items-center">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5A6660]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#3E7C59]" />
            {table.subtitle} · group chat only, every message checked
          </div>
          <h1 className="mt-1 font-editorial text-2xl font-bold text-[#18231E]">{TABLE_PROMPTS[activeTableId]}</h1>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {peers.length === 0 && <span className="text-xs text-[#5A6660]">No one else here yet</span>}
          {peers.map((peer) => {
            const isMe = isLive ? peer.key === activeLearner?.id : peer.key === 'maya';
            return (
              <div key={peer.key} className="flex items-center gap-2 rounded-full border border-[#E5DEC9] bg-[#FAF7F2] py-1 pl-1 pr-3">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: peer.color }}
                >
                  {peer.name[0]}
                </span>
                <span className="text-xs font-bold text-[#18231E]">
                  {peer.name}
                  {isMe && <span className="font-medium text-[#5A6660]"> (you)</span>}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {hasBoard && circuitState.peerTeachAwarded && (
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-[#3E7C59]/40 bg-[#3E7C59]/10 px-5 py-3 animate-toast-in">
          <Award className="h-5 w-5 shrink-0 text-[#3E7C59]" />
          <div className="text-sm text-[#18231E]">
            <strong>Peer-teach moment.</strong> Both modules are powered in parallel. Explain to your table why each branch
            keeps the full voltage.
          </div>
        </div>
      )}
      {hasBoard && !circuitState.peerTeachAwarded && !isLive && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4F5BD5]/30 bg-[#4F5BD5]/8 px-5 py-3">
          <div className="text-xs font-semibold text-[#18231E]">
            Leo’s Habitat is dimmed in series. Switch the shared board to <strong>Parallel</strong> and turn on the{' '}
            <strong>Battery</strong>.
          </div>
          <button
            onClick={() => updateCircuit({ mode: 'parallel', batteryOn: true, resistorOhms: 2 }, true)}
            className="rounded-xl bg-[#4F5BD5] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#3F4BC2]"
          >
            Show the fix
          </button>
        </div>
      )}

      {hasBoard ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div ref={boardRef} className="relative lg:col-span-7" onMouseMove={onBoardMove}>
            <LunarCircuitLab compact peerReaction />
            <PeerCursors />
          </div>
          <div className="lg:col-span-5">
            <PodChat />
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl">
          <PodChat tall />
        </div>
      )}
    </div>
  );
};
