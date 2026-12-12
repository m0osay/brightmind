import React, { useState, useRef, useEffect } from 'react';
import { Send, Lightbulb } from 'lucide-react';
import { useHearth } from '../../store/demoSession';
import { Avatar } from '../Shared';
import { examples } from '../../store/missions';

const NAME_COLORS: Record<string, string> = { Leo: '#4F5BD5', Zoe: '#1D8A8A', Maya: '#D96B43' };

export const PodChat: React.FC<{ tall?: boolean }> = ({ tall = false }) => {
  const { activeTableId, drafts, setDrafts, podMessages, sendPodMessage, peerTalkRatio, triggerAskAiNudge } = useHearth();
  const draft = drafts[activeTableId] ?? '';
  const setDraft = (text:string) => setDrafts(old=>({...old,[activeTableId]:text}));
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);


  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [podMessages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    const ok = await sendPodMessage(draft);
    setSending(false);
    if (ok) setDraft('');
  };

  return (
    <div className="flex h-full min-w-0 flex-col [overflow-wrap:anywhere] rounded-3xl border border-[#E5DEC9] bg-white shadow-xs">
      <div className="flex items-center justify-between gap-3 border-b border-[#E5DEC9] px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex justify-between text-[11px] font-bold">
            <span className="text-[#3E7C59]">Week · Peers {peerTalkRatio}%</span>
            <span className="text-[#B47415]">Guide {100 - peerTalkRatio}%</span>
          </div>
          <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-[#F1ECE3]">
            <div className="bg-[#3E7C59] transition-all duration-500" style={{ width: `${peerTalkRatio}%` }} />
            <div className="bg-[#E09F3E] transition-all duration-500" style={{ width: `${100 - peerTalkRatio}%` }} />
          </div>
        </div>
        <button
          onClick={triggerAskAiNudge}
          className="flex shrink-0 items-center gap-1 rounded-full border border-[#E09F3E]/50 bg-[#FBF4E4] px-3 py-1.5 text-[11px] font-bold text-[#8A5A10] transition hover:bg-[#F6E7C4]"
        >
          <Lightbulb className="h-3.5 w-3.5" />
          Ask for a hint
        </button>
      </div>

      <div role="log" aria-label="Group messages" ref={listRef} className={`flex-1 space-y-2 overflow-y-auto p-4 ${tall ? 'h-[460px]' : 'max-h-[420px] min-h-[300px]'}`}>
        {podMessages.length === 0 && (
          <p className="py-10 text-center text-xs text-[#5A6660]">No messages yet. Say hi and share your first idea.</p>
        )}
        {podMessages.map((msg) => (
          <div key={msg.id} className={`flex gap-2 ${msg.isMine ? 'justify-end' : 'justify-start'}`}>
            {!msg.isMine && !msg.isAi && <Avatar name={msg.sender} size={28}/>}
            <div
              className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                msg.isAi
                  ? 'border border-[#E09F3E]/40 bg-[#FBF4E4]'
                  : msg.isMine
                    ? 'bg-[#18231E] text-white'
                    : msg.highlight
                      ? 'border border-[#3E7C59]/40 bg-[#3E7C59]/10'
                      : 'border border-[#E5DEC9] bg-[#FAF7F2]'
              }`}
            >
              {!msg.isMine && (
                <div className="mb-0.5 flex items-center gap-1.5 text-[11px] font-bold">
                  <span style={{ color: msg.isAi ? '#B47415' : (msg.senderColor ?? NAME_COLORS[msg.sender] ?? '#5A6660') }}>
                    {msg.sender}
                  </span>
                  {msg.isAi && <span className="font-medium text-[#8A5A10]">· hints only</span>}
                </div>
              )}
              <p>{msg.text}</p>
              <div className={`mt-0.5 text-right text-[10px] ${msg.isMine ? 'text-white/60' : 'text-[#5A6660]'}`}>{msg.timestamp}</div>
            </div>
          </div>
        ))}
      </div>

      <button className="mx-4 mb-2 text-left text-xs font-semibold text-[#316047] hover:underline" onClick={()=>{setDraft(examples[activeTableId]);document.getElementById('compose')?.focus()}}>Use a sample reply</button>
      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[#E5DEC9] p-3">
        <input
          id="compose" type="text"
          value={draft}
          maxLength={500}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Share an idea with your table"
          aria-label="Message your study table" className="min-w-0 flex-1 rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-2 text-sm text-[#18231E] placeholder:text-[#8A948F] focus:border-[#D96B43] focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#18231E] text-white transition hover:bg-[#2A3B34] disabled:opacity-60"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
