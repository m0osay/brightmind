import { HomePage } from './HomePage';
import React, { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { LearnerRow } from '../types/hearth';
import type { LiveSession } from '../store/hearthStore';
import { AuthScreen } from './AuthScreen';
import { AddLearnerForm } from './AddLearnerForm';

interface LiveAppProps {
  children: (live: LiveSession) => React.ReactNode;
}

const Centered: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 py-10">{children}</div>
);

export const LiveApp: React.FC<LiveAppProps> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [learners, setLearners] = useState<LearnerRow[] | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (!next) setLearners(null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const reloadLearners = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('learners')
      .select('id, parent_id, name, grade, traits, avatar_color')
      .order('created_at');
    if (!error) setLearners((data ?? []) as LearnerRow[]);
  }, []);

  const userId = session?.user.id;
  useEffect(() => {
    if (userId) reloadLearners();
  }, [userId, reloadLearners]);

  const signOut = useCallback(async () => {
    try {
      window.localStorage.removeItem('brightmind.session.v1');
    } catch {
      /* ignore */
    }
    await supabase?.auth.signOut();
  }, []);

  if (!authReady || (session && learners === null)) {
    return (
      <Centered>
        <Loader2 className="h-6 w-6 animate-spin text-[#D96B43]" />
      </Centered>
    );
  }

  if (!session) {
    const query = new URLSearchParams(window.location.search);
    return query.has('signup') || query.has('signin') ? <AuthScreen /> : <HomePage />;
  }

  if (!learners || learners.length === 0) {
    return (
      <Centered>
        <div className="w-full max-w-md rounded-3xl border border-[#E5DEC9] bg-white p-6 shadow-xs">
          <h1 className="font-editorial text-2xl font-bold text-[#18231E]">Add your first learner</h1>
          <p className="mt-1 text-sm text-[#5A6660]">
            Only their first name is shown to other families at study tables.
          </p>
          <AddLearnerForm parentId={session.user.id} onAdded={reloadLearners} />
          <button onClick={signOut} className="mt-4 text-xs font-semibold text-[#5A6660] hover:text-[#18231E]">
            Sign out
          </button>
        </div>
      </Centered>
    );
  }

  return (
    <>
      {children({
        userId: session.user.id,
        email: session.user.email ?? '',
        learners,
        reloadLearners,
        signOut,
      })}
    </>
  );
};
