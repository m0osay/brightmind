import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { LearnerTraits } from '../types/hearth';

const COLORS = ['#D96B43', '#4F5BD5', '#1D8A8A', '#3E7C59', '#B47415', '#A0447A'];
const GRADES = ['Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'];
const TRAITS: Array<{ key: keyof LearnerTraits; label: string }> = [
  { key: 'visual', label: 'Learns best visually' },
  { key: 'adhd', label: 'Short focus sprints (ADHD)' },
  { key: 'dyslexia', label: 'Dyslexia-friendly reading' },
  { key: 'kinesthetic', label: 'Hands-on activities' },
];

export const AddLearnerForm: React.FC<{ parentId: string; onAdded: () => Promise<void> | void }> = ({
  parentId,
  onAdded,
}) => {
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('Grade 7');
  const [traits, setTraits] = useState<LearnerTraits>({ visual: true, adhd: false, dyslexia: false, kinesthetic: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { count } = await supabase.from('learners').select('id', { count: 'exact', head: true });
    const { error: err } = await supabase.from('learners').insert({
      parent_id: parentId,
      name: name.trim(),
      grade,
      traits,
      avatar_color: COLORS[(count ?? 0) % COLORS.length],
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setName('');
    await onAdded();
  };

  return (
    <form onSubmit={submit} className="mt-4 space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <input
          className="col-span-2 rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-2.5 text-sm focus:border-[#D96B43] focus:outline-none"
          placeholder="First name"
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <select
          className="rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] px-2 py-2.5 text-sm focus:border-[#D96B43] focus:outline-none"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
        >
          {GRADES.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>
      <fieldset className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        <legend className="mb-1.5 text-xs font-bold text-[#5A6660]">How they learn (change any time)</legend>
        {TRAITS.map((t) => (
          <label key={t.key} className="flex items-center gap-2 rounded-lg border border-[#E5DEC9] px-2.5 py-2 text-xs font-semibold text-[#18231E]">
            <input
              type="checkbox"
              className="accent-[#D96B43]"
              checked={traits[t.key]}
              onChange={() => setTraits((p) => ({ ...p, [t.key]: !p[t.key] }))}
            />
            {t.label}
          </label>
        ))}
      </fieldset>
      {error && <p className="text-xs font-semibold text-[#B4502C]">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#18231E] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#2A3B34] disabled:opacity-70"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Add learner
      </button>
    </form>
  );
};
