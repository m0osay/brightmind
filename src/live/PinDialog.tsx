import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { useHearth } from '../store/hearthStore';

export const PinDialog: React.FC = () => {
  const { pinPromptOpen, setPinPromptOpen, unlockParent } = useHearth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!pinPromptOpen) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await unlockParent(pin);
    setPin('');
    setError(!ok);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18231E]/55 p-4 backdrop-blur-xs">
      <form onSubmit={submit} className="w-full max-w-xs rounded-3xl border border-[#E5DEC9] bg-white p-6 text-center shadow-2xl">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#18231E] text-white">
          <Lock className="h-5 w-5" />
        </span>
        <h2 className="mt-3 font-editorial text-xl font-bold text-[#18231E]">Parent PIN</h2>
        <p className="mt-1 text-xs text-[#5A6660]">Enter your 4-digit PIN to open the parent view.</p>
        <input
          autoFocus
          inputMode="numeric"
          pattern="\d{4}"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          className="mt-4 w-full rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-3 text-center font-mono text-2xl tracking-[0.5em] focus:border-[#D96B43] focus:outline-none"
          aria-label="Parent PIN"
        />
        {error && <p className="mt-2 text-xs font-semibold text-[#B4502C]">That PIN didn’t match.</p>}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setPinPromptOpen(false);
              setError(false);
              setPin('');
            }}
            className="flex-1 rounded-xl border border-[#E5DEC9] px-3 py-2.5 text-sm font-semibold text-[#5A6660]"
          >
            Cancel
          </button>
          <button type="submit" disabled={pin.length !== 4} className="flex-1 rounded-xl bg-[#D96B43] px-3 py-2.5 text-sm font-bold text-white disabled:opacity-50">
            Unlock
          </button>
        </div>
      </form>
    </div>
  );
};
