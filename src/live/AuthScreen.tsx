import React, { useState } from 'react';
import { ArrowRight, Check, Eye, EyeOff, Flame, PlayCircle } from 'lucide-react';


export const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<'signin' | 'signup'>(() => new URLSearchParams(window.location.search).has('signin') ? 'signin' : 'signup');
  const name = 'Alex';
  const email = 'alex@example.com';
  const password = 'demo1234';
  const [showPassword, setShowPassword] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.assign('?demo&parent');
  };

  const input =
    'h-12 w-full rounded-xl border border-[#DDDCD3] bg-white px-3.5 text-base text-[#18231E] placeholder:text-[#929A95] transition focus:border-[#D96B43] focus:outline-none focus:ring-4 focus:ring-[#D96B43]/10';

  return (
    <main className="flex min-h-svh items-center justify-center bg-[#FAF7F2] relative isolate px-4 pb-6 pt-20 sm:px-6 sm:pt-28 md:px-[6%] md:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="h-1/2 bg-[url('/homeschool.jpg')] bg-top bg-no-repeat bg-[length:100%_auto] [mask:linear-gradient(black_70%,transparent)_top/100%_min(100%,31vw)_no-repeat]" />
        <div className="h-1/2 bg-[url('/homeschool.jpg')] bg-bottom bg-no-repeat bg-[length:100%_auto] [mask:linear-gradient(transparent,black_30%)_bottom/100%_min(100%,31vw)_no-repeat]" />
      </div>
      <div className="grid w-full max-w-[960px] overflow-hidden rounded-[28px] border border-[#E5DEC9] bg-white shadow-[0_16px_64px_-32px_rgba(24,35,30,0.25)] md:grid-cols-[0.95fr_1.05fr]">
        <section className="flex flex-col bg-[#18231E] p-7 text-[#FAF7F2] sm:p-10 md:p-11" aria-label="About Brightmind">
          <a href="?" className="inline-flex w-fit items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E09F3E]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D96B43] text-white">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-editorial text-xl font-bold">Brightmind</span>
          </a>
          <div className="my-8 md:my-12">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#E09F3E]">Their curiosity. Their pace.</p>
            <h1 className="max-w-sm font-editorial text-[32px] font-semibold leading-[1.15] tracking-tight sm:text-4xl">
              A brighter way for your child to learn.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#FAF7F2]/70">
              Lessons shaped around your child, with real peers to learn alongside.
            </p>
            <ul className="mt-7 hidden space-y-4 text-sm leading-6 text-[#FAF7F2]/85 md:block">
              {[
                'A weekly plan built around your child',
                'Small study tables. No private messages.',
                'Every message checked before it’s sent',
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[#E09F3E]" aria-hidden="true" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          <a href="?demo" className="mt-auto flex items-center gap-3 border-t border-white/15 pt-5 text-sm text-[#FAF7F2] transition hover:text-[#E09F3E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E09F3E]">
            <PlayCircle className="h-5 w-5 shrink-0 text-[#E09F3E]" aria-hidden="true" />
            <span><span className="block font-semibold">Explore the guided demo</span><span className="mt-1 block text-xs text-[#FAF7F2]/60">No account needed</span></span>
            <ArrowRight className="ml-auto h-4 w-4" aria-hidden="true" />
          </a>
        </section>

        <section className="flex flex-col justify-center p-7 sm:p-10 md:p-11" aria-labelledby="auth-title">
          <header className="mb-7">
            <h2 id="auth-title" className="font-editorial text-[28px] font-semibold leading-tight tracking-tight text-[#18231E] sm:text-[30px]">
              {mode === 'signup' ? 'Create your parent account' : 'Welcome back'}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#5A6660]">
              {mode === 'signup' ? 'Preview Maya’s family account. These sample details stay on this page.' : 'Use the sample details to see Maya’s week.'}
            </p>
          </header>
          <form onSubmit={submit} className="space-y-5">
            {mode === 'signup' && (
              <div>
                <label htmlFor="parent-name" className="mb-2 block text-sm font-semibold text-[#18231E]">Your first name</label>
                <input id="parent-name" name="given-name" autoComplete="given-name" readOnly className={input} placeholder="First name" value={name} required />
              </div>
            )}
            <div>
              <label htmlFor="parent-email" className="mb-2 block text-sm font-semibold text-[#18231E]">Email address</label>
              <input id="parent-email" name="email" readOnly className={input} type="email" placeholder="you@example.com" autoComplete="email" value={email} required />
            </div>
            <div>
              <label htmlFor="parent-password" className="mb-2 block text-sm font-semibold text-[#18231E]">Password</label>
              <div className="relative">
                <input
                  readOnly id="parent-password"
                  name="password"
                  className={`${input} pr-12`}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  aria-describedby={mode === 'signup' ? 'password-hint' : undefined}
                  minLength={mode === 'signup' ? 8 : undefined}
                  value={password}
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-[#5A6660] hover:text-[#18231E] focus-visible:outline-2 focus-visible:outline-[#D96B43]">
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              {mode === 'signup' && <p id="password-hint" className="mt-2 text-xs text-[#5A6660]">Use at least 8 characters.</p>}
            </div>
            <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C25732] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#AB4827] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C25732] disabled:cursor-wait disabled:opacity-70">
              Open family dashboard
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-[#5A6660]">
            {mode === 'signup' ? 'Already have an account?' : 'New to Brightmind?'}{' '}
            <button type="button" onClick={() => {
              if (location.protocol !== 'file:') window.history.replaceState(null, '', mode === 'signup' ? '?signin' : '?signup');
              setMode(mode === 'signup' ? 'signin' : 'signup');
              setShowPassword(false);
            }} className="rounded font-semibold text-[#18231E] underline decoration-[#D96B43]/50 underline-offset-4 hover:decoration-[#D96B43] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D96B43] disabled:opacity-50">
              {mode === 'signup' ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </section>
      </div>
    </main>
  );
};