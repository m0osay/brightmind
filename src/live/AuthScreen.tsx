import React, { useState } from 'react';
import { Flame, Loader2, PlayCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    if (mode === 'signup') {
      const { data, error: err } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: name.trim() } },
      });
      if (err) setError(err.message);
      else if (!data.session) setNotice('Check your email to confirm your account, then sign in.');
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) setError(err.message);
    }
    setBusy(false);
  };

  const input =
    'w-full rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#18231E] placeholder:text-[#8A948F] focus:border-[#D96B43] focus:outline-none';

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-[#E5DEC9] bg-white shadow-xs md:grid-cols-2">
        <div className="flex flex-col justify-between bg-[#18231E] p-8 text-[#FAF7F2]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D96B43] text-white">
              <Flame className="h-5 w-5" />
            </span>
            <span className="font-editorial text-xl font-bold">Brightmind</span>
          </div>
          <div className="my-10">
            <h1 className="font-editorial text-3xl font-bold leading-tight">
              Lessons shaped to how your child learns, and real peers to learn with.
            </h1>
            <ul className="mt-5 space-y-2 text-sm text-[#FAF7F2]/75">
              <li>Small study tables, no private messages</li>
              <li>Every message is checked before it is sent</li>
              <li>A weekly plan built around your child</li>
            </ul>
          </div>
          <a
            href="?demo"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#E09F3E] hover:underline"
          >
            <PlayCircle className="h-4 w-4" />
            Try the guided demo without an account
          </a>
        </div>

        <form onSubmit={submit} className="space-y-3 p-8">
          <h2 className="font-editorial text-2xl font-bold text-[#18231E]">
            {mode === 'signup' ? 'Create a parent account' : 'Welcome back'}
          </h2>
          <p className="text-sm text-[#5A6660]">
            {mode === 'signup' ? 'Parents sign up. Kids use the app through your account.' : 'Sign in to your family.'}
          </p>
          {mode === 'signup' && (
            <input className={input} placeholder="Your first name" value={name} onChange={(e) => setName(e.target.value)} required />
          )}
          <input className={input} type="email" placeholder="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input
            className={input}
            type="password"
            placeholder="Password (8+ characters)"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="rounded-lg bg-[#D96B43]/10 px-3 py-2 text-xs font-semibold text-[#B4502C]">{error}</p>}
          {notice && <p className="rounded-lg bg-[#3E7C59]/10 px-3 py-2 text-xs font-semibold text-[#2B5D41]">{notice}</p>}
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D96B43] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#C65B34] disabled:opacity-70"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'signup' ? 'signin' : 'signup');
              setError(null);
              setNotice(null);
            }}
            className="w-full text-center text-xs font-semibold text-[#5A6660] hover:text-[#18231E]"
          >
            {mode === 'signup' ? 'Already have an account? Sign in' : 'New here? Create an account'}
          </button>
        </form>
      </div>
    </div>
  );
};
