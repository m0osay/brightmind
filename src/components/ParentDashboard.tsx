import React, { useState } from 'react';
import { Brain, FileText, Users, CheckCircle2, Lock, Plus, ArrowRight } from 'lucide-react';
import { useHearth } from '../store/hearthStore';
import type { LearnerTraits } from '../types/hearth';
import { AgentOrchestrator } from './parent/AgentOrchestrator';
import { LocalCoopMap } from './parent/LocalCoopMap';
import { AddLearnerForm } from '../live/AddLearnerForm';

const TRAIT_OPTIONS: Array<{ key: keyof LearnerTraits; label: string; desc: string }> = [
  { key: 'adhd', label: 'Focus sprints', desc: '4-minute quests with movement breaks' },
  { key: 'visual', label: 'Visual first', desc: 'Interactive labs before text' },
  { key: 'dyslexia', label: 'Dyslexia-friendly', desc: 'Wider spacing and read-aloud' },
  { key: 'kinesthetic', label: 'Hands-on', desc: 'Off-screen kitchen-table tasks' },
];

const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <section className={`rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs ${className}`}>{children}</section>
);

const FamilyCard: React.FC = () => {
  const { live, activeLearner, enterKidMode, hasKidPin, setKidPin } = useHearth();
  const [adding, setAdding] = useState(false);
  const [pin, setPin] = useState('');
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  if (!live) return null;

  const savePin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setKidPin(pin);
      setPin('');
      setPinMsg('PIN saved. Kids now need it to leave their campus.');
    } catch {
      setPinMsg('Could not save the PIN. Use 4 digits.');
    }
  };

  return (
    <Card>
      <h2 className="font-editorial text-lg font-bold text-[#18231E]">Family</h2>
      <div className="mt-3 space-y-2">
        {live.learners.map((l) => (
          <div key={l.id} className="flex items-center justify-between gap-2 rounded-2xl border border-[#E5DEC9] p-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white" style={{ backgroundColor: l.avatar_color }}>
                {l.name[0]}
              </span>
              <div className="leading-tight">
                <div className="text-sm font-bold text-[#18231E]">
                  {l.name}
                  {l.id === activeLearner?.id && <span className="ml-1.5 text-[10px] font-semibold text-[#5A6660]">viewing</span>}
                </div>
                <div className="text-xs text-[#5A6660]">{l.grade}</div>
              </div>
            </div>
            <button
              onClick={() => enterKidMode(l.id)}
              className="flex items-center gap-1 rounded-full bg-[#18231E] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#2A3B34]"
            >
              Hand over
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {adding ? (
        <AddLearnerForm
          parentId={live.userId}
          onAdded={async () => {
            await live.reloadLearners();
            setAdding(false);
          }}
        />
      ) : (
        <button onClick={() => setAdding(true)} className="mt-3 flex items-center gap-1 text-xs font-bold text-[#D96B43]">
          <Plus className="h-3.5 w-3.5" />
          Add a learner
        </button>
      )}

      <form onSubmit={savePin} className="mt-4 border-t border-[#E5DEC9] pt-4">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#18231E]">
          <Lock className="h-3.5 w-3.5" />
          Parent PIN {hasKidPin ? '(set)' : '(not set)'}
        </div>
        <p className="mt-0.5 text-xs text-[#5A6660]">Needed to get back to this view after handing the device to a child.</p>
        <div className="mt-2 flex gap-2">
          <input
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            placeholder="4 digits"
            className="w-28 rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-2 font-mono text-sm tracking-widest focus:border-[#D96B43] focus:outline-none"
            aria-label="New parent PIN"
          />
          <button disabled={pin.length !== 4} className="rounded-xl border border-[#18231E]/15 px-3 py-2 text-xs font-bold text-[#18231E] disabled:opacity-50">
            {hasKidPin ? 'Change' : 'Set PIN'}
          </button>
        </div>
        {pinMsg && <p className="mt-1.5 text-xs text-[#2B5D41]">{pinMsg}</p>}
      </form>
    </Card>
  );
};

export const ParentDashboard: React.FC = () => {
  const { mode, learnerProfile, toggleTrait, setPortfolioModalOpen, progress } = useHearth();
  const isLive = mode === 'live';

  const peer = isLive ? progress.peerMessages : 26;
  const hints = isLive ? progress.aiHints : 6;
  const total = peer + hints;
  const peerPct = total ? Math.round((peer / total) * 100) : 0;
  const milestones = isLive
    ? progress.milestones
    : [
        { id: 'd1', text: 'Mastered series vs. parallel voltage drops (NGSS MS-PS2-3)', when: 'Mon' },
        { id: 'd2', text: 'Taught a peer on the shared circuit board', when: 'Mon' },
      ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 pb-24 pt-5 sm:px-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-[#5A6660]">
            {learnerProfile.grade} · {learnerProfile.stateStandard}
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#18231E]">{learnerProfile.name}’s week</h1>
        </div>
        <button
          onClick={() => setPortfolioModalOpen(true)}
          className="flex items-center gap-2 self-start rounded-2xl border border-[#18231E]/15 bg-white px-4 py-2.5 text-xs font-bold text-[#18231E] hover:bg-[#F1ECE3] sm:self-auto"
        >
          <FileText className="h-4 w-4" />
          Portfolio summary
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className={isLive ? 'lg:col-span-5' : 'lg:col-span-7'}>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-[#4F5BD5]" />
            <h2 className="font-editorial text-lg font-bold text-[#18231E]">How {learnerProfile.name} learns</h2>
          </div>
          <p className="mt-0.5 text-xs text-[#5A6660]">Lessons and weekly plans adapt to these settings.</p>
          <div className="mt-3 space-y-2">
            {TRAIT_OPTIONS.map((t) => {
              const active = learnerProfile.traits[t.key];
              return (
                <button
                  key={t.key}
                  role="switch"
                  aria-checked={active}
                  onClick={() => toggleTrait(t.key)}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#E5DEC9] p-3 text-left transition hover:bg-[#FAF7F2]"
                >
                  <div>
                    <div className="text-sm font-bold text-[#18231E]">{t.label}</div>
                    <div className="text-xs text-[#5A6660]">{t.desc}</div>
                  </div>
                  <span className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition ${active ? 'justify-end bg-[#D96B43]' : 'justify-start bg-[#D6CEC0]'}`}>
                    <span className="h-5 w-5 rounded-full bg-white shadow-xs" />
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className={isLive ? 'lg:col-span-4' : 'lg:col-span-5'}>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#3E7C59]" />
            <h2 className="font-editorial text-lg font-bold text-[#18231E]">Peers vs. AI this week</h2>
          </div>
          {total === 0 ? (
            <p className="mt-3 text-sm text-[#5A6660]">No study-table activity yet this week.</p>
          ) : (
            <>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-editorial text-4xl font-bold text-[#3E7C59]">{peerPct}%</span>
                <span className="text-xs text-[#5A6660]">of table activity was with peers</span>
              </div>
              <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-[#F1ECE3]">
                <div className="bg-[#3E7C59]" style={{ width: `${peerPct}%` }} />
                <div className="bg-[#E09F3E]" style={{ width: `${100 - peerPct}%` }} />
              </div>
              <div className="mt-1.5 flex justify-between text-xs text-[#5A6660]">
                <span>{peer} messages to peers</span>
                <span>{hints} guide hints</span>
              </div>
            </>
          )}
          <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-[#5A6660]">Milestones</h3>
          {milestones.length === 0 ? (
            <p className="mt-1.5 text-xs text-[#5A6660]">Milestones appear here as {learnerProfile.name} completes quests and helps peers.</p>
          ) : (
            <ul className="mt-1.5 space-y-1.5">
              {milestones.map((m) => (
                <li key={m.id} className="flex items-start gap-2 text-xs text-[#18231E]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3E7C59]" />
                  <span>
                    {m.text} <span className="text-[#5A6660]">· {m.when}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {isLive && (
          <div className="lg:col-span-3">
            <FamilyCard />
          </div>
        )}
      </div>

      <AgentOrchestrator />
      <LocalCoopMap />
    </div>
  );
};
