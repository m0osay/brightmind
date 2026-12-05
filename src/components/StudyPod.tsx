import React, { useState } from 'react';
import { Mic, MicOff, Award, ShieldCheck, Users } from 'lucide-react';
import { useHearth } from '../store/hearthStore';
import { LunarCircuitLab } from './lesson/LunarCircuitLab';
import { PeerCursors } from './pod/PeerCursors';
import { PodChat } from './pod/PodChat';

const PEERS = [
  {
    name: 'Maya (You)',
    neuro: 'ADHD · Visual',
    role: 'Lead Builder',
    color: '#D96B43',
    speaking: false,
  },
  {
    name: 'Leo',
    neuro: 'Verbal Thinker',
    role: 'Hypothesis Narrator',
    color: '#4F5BD5',
    speaking: true,
  },
  {
    name: 'Zoe',
    neuro: 'Detail-Focused',
    role: 'Circuit Inspector',
    color: '#1D8A8A',
    speaking: false,
  },
];

export const StudyPod: React.FC = () => {
  const { circuitState, updateCircuit } = useHearth();
  const [micOn, setMicOn] = useState(true);

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-5 sm:px-6">
      {/* Top Voice-Avatar & Superpower Bar */}
      <div className="mb-5 flex flex-col justify-between gap-4 rounded-3xl border border-[#E5DEC9] bg-white p-4 sm:p-5 shadow-xs lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3E7C59]/12 px-3 py-1 text-xs font-bold text-[#2B5D41]">
              <Users className="h-3.5 w-3.5" />
              Live Co-Op Study Table · The Workshop
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E5DEC9] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-semibold text-[#5A6660]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#3E7C59]" />
              Parent-ID Verified · Zero-DM
            </span>
          </div>
          <h1 className="mt-1.5 font-editorial text-2xl font-bold text-[#18231E]">
            Complementary Brains Solving the Lunar Grid Together
          </h1>
        </div>

        {/* Voice Avatars + Mic Control */}
        <div className="flex flex-wrap items-center gap-2.5">
          {PEERS.map((peer) => {
            const isSpeaking = peer.name.startsWith('Maya') ? micOn : peer.speaking;
            return (
              <div
                key={peer.name}
                className="flex items-center gap-2.5 rounded-2xl border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-2"
              >
                <div className="relative">
                  {isSpeaking && (
                    <span
                      className="absolute -inset-1 rounded-full animate-pulse-ring"
                      style={{ border: `2px solid ${peer.color}` }}
                    />
                  )}
                  <span
                    className="relative flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: peer.color }}
                  >
                    {peer.name[0]}
                  </span>
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-bold text-[#18231E]">{peer.name}</div>
                  <div className="text-[10px] font-semibold text-[#5A6660]">
                    {peer.neuro} · <span style={{ color: peer.color }}>{peer.role}</span>
                  </div>
                </div>
              </div>
            );
          })}

          <button
            onClick={() => setMicOn((m) => !m)}
            className={`flex items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-bold transition active:scale-[0.97] ${
              micOn
                ? 'bg-[#3E7C59] text-white shadow-xs'
                : 'border border-[#D96B43]/40 bg-[#D96B43]/10 text-[#D96B43]'
            }`}
          >
            {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            {micOn ? 'Mic Live' : 'Muted'}
          </button>
        </div>
      </div>

      {/* Peer Teach Celebration Banner */}
      {circuitState.peerTeachAwarded ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#3E7C59]/40 bg-[#3E7C59]/12 px-5 py-3.5 animate-toast-in">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3E7C59] text-white">
              <Award className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-bold text-[#18231E]">
                +1 Peer Teach Moment Unlocked! 🎉
              </div>
              <div className="text-xs text-[#2B5D41]">
                Maya switched Leo’s Habitat to Parallel and proved why each branch keeps full bus voltage.
              </div>
            </div>
          </div>
          <span className="rounded-full bg-[#3E7C59] px-3 py-1 text-xs font-bold text-white">
            Logged to Maryland Portfolio
          </span>
        </div>
      ) : (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4F5BD5]/30 bg-[#4F5BD5]/8 px-5 py-3">
          <div className="text-xs font-semibold text-[#18231E]">
            <span className="font-bold text-[#4F5BD5]">Live Peer Challenge:</span> Leo’s Habitat is dimmed in
            Series! Switch the shared board to <strong>Parallel Branches</strong> + enable <strong>Battery</strong>{' '}
            to earn a <strong>+1 Peer Teach Moment</strong>.
          </div>
          <button
            onClick={() => updateCircuit({ mode: 'parallel', batteryOn: true, resistorOhms: 2 }, true)}
            className="rounded-xl bg-[#4F5BD5] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#3F4BC2] active:scale-[0.97]"
          >
            Demonstrate Parallel Fix →
          </button>
        </div>
      )}

      {/* Split-Screen Table: Shared Board + Peer Cursors | Pod Chat & Anti-Crutch Coach */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="relative lg:col-span-7">
          <LunarCircuitLab compact peerReaction />
          <PeerCursors />
        </div>
        <div className="lg:col-span-5">
          <PodChat />
        </div>
      </div>
    </div>
  );
};
