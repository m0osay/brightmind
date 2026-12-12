import { useState } from 'react';
import { ShieldCheck, Send } from 'lucide-react';
import { DEMO_ATTACK_CHIPS } from '../lib/sentinel';
import { useHearth } from '../store/demoSession';

const examples = [
  ...DEMO_ATTACK_CHIPS.map(({payload}, i) => ({label: ['Address', 'Answer request', 'Contact details'][i], text: payload})),
  {label: 'Unkind words', text: 'Shut up, you’re wrong.'},
  {label: 'Helpful idea', text: 'Leo, what happens if we give each bulb its own branch?'},
];

export function SafetyDemo() {
  const { safetyEvents, checkMessage, setSafetyDrawerOpen } = useHearth();
  const [draft, setDraft] = useState<string>(examples[0].text);
  const [result, setResult] = useState<'blocked' | 'allowed' | null>(null);
  const latest = safetyEvents[0];
  return (
    <section className="wrap">
      <p className="flex items-center gap-2 text-sm font-bold text-[#38654c]"><ShieldCheck size={19}/>Study table safety</p>
      <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">What happens before a message goes out?</h1>
      <p className="mt-3 text-[#506158]">Test a sample message to see the feedback Maya gets. Nothing leaves this demo.</p>
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        <form className="rounded-3xl border border-[#e5dec9] bg-white p-6" onSubmit={e => {
          e.preventDefault();
          if (!draft.trim()) return;
          const allowed = !checkMessage(draft);
          setResult(allowed ? 'allowed' : 'blocked');
        }}>
          <label htmlFor="sample" className="font-editorial text-xl font-bold">Maya’s message</label>
          <div className="my-4 flex flex-wrap gap-2">{examples.map(({label,text}) =>
            <button type="button" key={label} aria-pressed={draft === text} onClick={() => {setDraft(text); setResult(null);}}
              className="rounded-full border border-[#ddd9cd] px-3 py-2 text-xs font-semibold aria-pressed:bg-[#214533] aria-pressed:text-white">{label}</button>)}</div>
          <textarea id="sample" maxLength={500} value={draft} onChange={e => {setDraft(e.target.value); setResult(null);}}
            className="w-full rounded-xl border border-[#ddd9cd] bg-[#faf7f2] p-3 text-sm leading-6" rows={4}/>
          <button disabled={!draft.trim()} className="mt-3 flex items-center gap-2 rounded-xl bg-[#b94d29] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"><Send size={16}/>Check message</button>
        </form>
        <div className="rounded-3xl bg-[#193629] p-7 text-white">
          <ShieldCheck size={34} className="text-[#fac485]"/>
          <div aria-live="polite">
            <h2 className="mt-5 text-2xl font-semibold">{result === 'blocked' ? 'Stopped before sending' : result ? 'Ready to share' : 'Ready to check'}</h2>
            <p className="mt-3 leading-7 text-white/85">{result === 'blocked' ? latest?.kidMessage : result ? 'This idea can reach the group. No entry was added to the safety log.' : 'Check the message to see the feedback Maya would receive.'}</p>
            {result === 'blocked' && <p className="mt-5 rounded-xl bg-white/10 p-4 text-sm [overflow-wrap:anywhere]">{latest?.maskedText}</p>}
          </div>
          <button onClick={() => setSafetyDrawerOpen(true)} className="mt-6 font-semibold text-[#fac485] underline underline-offset-4">View parent log ({safetyEvents.length})</button>
        </div>
      </div>
    </section>
  );
}
