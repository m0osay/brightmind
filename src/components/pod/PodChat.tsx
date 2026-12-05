import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, ShieldAlert, Bot } from 'lucide-react';
import { useHearth } from '../../store/hearthStore';
import { DEMO_ATTACK_CHIPS } from '../../lib/sentinel';

export const PodChat: React.FC = () => {
  const { podMessages, sendPodMessage, peerTalkRatio, triggerAskAiNudge } = useHearth();
  const [draft, setDraft] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [podMessages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const ok = sendPodMessage(draft, 'pod-chat');
    if (ok) {
      setDraft('');
    }
  };

  const aiRatio = 100 - peerTalkRatio;

  return (
    <div className="flex h-full flex-col rounded-3xl border border-[#E5DEC9] bg-white shadow-xs">
      {/* Anti-AI-Crutch Balance Header */}
      <div className="border-b border-[#E5DEC9] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#18231E]">
            <Bot className="h-4 w-4 text-[#D96B43]" />
            Brightmind Guide · Anti-AI-Crutch Balance
          </div>
          <button
            onClick={triggerAskAiNudge}
            className="flex items-center gap-1 rounded-full border border-[#D96B43]/35 bg-[#D96B43]/10 px-2.5 py-1 text-[11px] font-bold text-[#D96B43] transition hover:bg-[#D96B43] hover:text-white active:scale-[0.97]"
          >
            <Sparkles className="h-3 w-3" />
            Ask AI for Answer
          </button>
        </div>

        {/* Peer Talk vs AI Talk Bar */}
        <div className="mt-2.5">
          <div className="flex justify-between text-[11px] font-bold">
            <span className="text-[#3E7C59]">Peer Talk {peerTalkRatio}%</span>
            <span className="text-[#5A6660]">AI Guide {aiRatio}%</span>
          </div>
          <div className="mt-1 flex h-2.5 overflow-hidden rounded-full bg-[#F1ECE3]">
            <div
              className="bg-[#3E7C59] transition-all duration-500"
              style={{ width: `${peerTalkRatio}%` }}
            />
            <div
              className="bg-[#E09F3E] transition-all duration-500"
              style={{ width: `${aiRatio}%` }}
            />
          </div>
        </div>
      </div>

      {/* Chat Stream */}
      <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto p-4 max-h-[340px]">
        {podMessages.map((msg) => {
          const isMaya = msg.sender === 'Maya';
          return (
            <div
              key={msg.id}
              className={`rounded-2xl border p-3 text-xs leading-relaxed ${
                msg.isAi
                  ? 'border-[#E09F3E]/40 bg-[#FBF4E4]'
                  : msg.highlight
                    ? 'border-[#3E7C59]/45 bg-[#3E7C59]/10'
                    : isMaya
                      ? 'border-[#D96B43]/30 bg-[#FAF7F2]'
                      : 'border-[#E5DEC9] bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`font-bold ${
                      msg.sender === 'Leo'
                        ? 'text-[#4F5BD5]'
                        : msg.sender === 'Zoe'
                          ? 'text-[#1D8A8A]'
                          : msg.isAi
                            ? 'text-[#B47415]'
                            : 'text-[#D96B43]'
                    }`}
                  >
                    {msg.sender}
                  </span>
                  {msg.roleBadge && (
                    <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold text-[#5A6660] border border-[#E5DEC9]">
                      {msg.roleBadge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-[#5A6660]">{msg.timestamp}</span>
              </div>
              <p className="mt-1.5 text-[#18231E]">{msg.text}</p>
            </div>
          );
        })}
      </div>

      {/* 1-Click Live Safety Firewall Attack Chips */}
      <div className="border-t border-[#E5DEC9] bg-[#FAF7F2] px-4 py-2.5">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#5A6660]">
          <ShieldAlert className="h-3.5 w-3.5 text-[#3E7C59]" />
          1-Click Zero-Trust Firewall Demo Tests
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {DEMO_ATTACK_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => sendPodMessage(chip.payload, 'pod-chat')}
              className="rounded-lg border border-[#3E7C59]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#18231E] transition hover:border-[#D96B43] hover:bg-[#D96B43]/10 active:scale-[0.97]"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Message Input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[#E5DEC9] p-3">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Share an idea with Leo & Zoe (PII auto-shielded)..."
          className="flex-1 rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-2 text-xs text-[#18231E] placeholder:text-[#5A6660] focus:border-[#D96B43] focus:outline-none"
        />
        <button
          type="submit"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#18231E] text-white transition hover:bg-[#2A3B34] active:scale-95"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
