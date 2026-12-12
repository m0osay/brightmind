import React, { createContext, useContext, useState, useMemo, useCallback, useEffect, useRef } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import type {
  AppMode,
  BrainLens,
  BuildingId,
  CircuitMetrics,
  CircuitState,
  CoopEvent,
  LearnerProfile,
  LearnerRow,
  LearnerTraits,
  PodMessage,
  PresencePeer,
  ProgressSummary,
  RemoteCursor,
  Role,
  SafetyEvent,
  SceneId,
  WeekDayPlan,
} from '../types/hearth';
import { inspectOutboundMessage, DEMO_ATTACK_CHIPS } from '../lib/sentinel';
import { sfx } from '../lib/sfx';
import { supabase } from '../lib/supabase';
import { planWeek } from '../lib/planWeek';
import {
  computeCircuitMetrics,
  GENERATED_FULL_WEEK,
  INITIAL_COOP_EVENTS,
  INITIAL_POD_MESSAGES,
  INITIAL_SAFETY_EVENTS,
  INITIAL_WEEK_PLAN,
} from './hearthData';

const tableHints = {
  workshop: 'Trace the path from the power source to each bulb. Where does the voltage split?',
  greenhouse: 'Look for condensation on the glass. Where did that water come from?',
  observatory: 'How many Earth diameters fit between Earth and the Moon? Keep that ratio in your model.',
  campfire: 'Which sentence supports your claim? Look for a detail that could challenge it.',
};
const peerIdeas = {
  greenhouse: 'I noticed droplets on the lid. Can we track where they go tomorrow?',
  observatory: 'Let’s mark the distance with tape and check our scale together.',
  campfire: 'I found a line that might change our interpretation. Which passage did you choose?',
};

export interface LiveSession {
  userId: string;
  email: string;
  learners: LearnerRow[];
  reloadLearners: () => Promise<void>;
  signOut: () => Promise<void>;
}

interface HearthContextValue {
  mode: AppMode;
  role: Role;
  activeScene: SceneId;
  activeLens: BrainLens;
  frictionPreview: boolean;
  learnerProfile: LearnerProfile;
  circuitState: CircuitState;
  circuitMetrics: CircuitMetrics;
  peerTalkRatio: number;
  safetyEvents: SafetyEvent[];
  latestToast: SafetyEvent | null;
  safetyDrawerOpen: boolean;
  qrModalOpen: boolean;
  portfolioModalOpen: boolean;
  generatedWeek: WeekDayPlan[];
  weekGeneratedFlag: boolean;
  ambientAudioOn: boolean;
  rsvpEvents: string[];
  coopEvents: CoopEvent[];
  podMessages: PodMessage[];
  activeDirectorStep: number;
  // Live-mode state
  live: LiveSession | null;
  activeLearner: LearnerRow | null;
  activeTableId: BuildingId;
  onlinePeers: PresencePeer[];
  remoteCursors: RemoteCursor[];
  progress: ProgressSummary;
  hasKidPin: boolean;
  pinPromptOpen: boolean;
  guideNotice: string | null;
  // Actions
  setRole: (role: Role) => void;
  setActiveScene: (scene: SceneId) => void;
  setActiveLens: (lens: BrainLens) => void;
  setFrictionPreview: (on: boolean) => void;
  toggleTrait: (trait: keyof LearnerTraits) => void;
  updateCircuit: (patch: Partial<CircuitState>, peerReaction?: boolean) => void;
  sendPodMessage: (text: string, source?: 'pod-chat' | 'ai-guide') => Promise<boolean>;
  triggerAskAiNudge: () => void;
  toggleRsvp: (eventId: string) => void;
  applyGeneratedWeek: () => Promise<void>;
  toggleAmbientAudio: () => void;
  setSafetyDrawerOpen: (open: boolean) => void;
  setQrModalOpen: (open: boolean) => void;
  setPortfolioModalOpen: (open: boolean) => void;
  dismissToast: () => void;
  triggerDirectorStep: (step: 1 | 2 | 3 | 4 | 5) => void;
  openTable: (tableId: BuildingId) => void;
  setActiveLearner: (learnerId: string) => void;
  enterKidMode: (learnerId: string) => void;
  setPinPromptOpen: (open: boolean) => void;
  unlockParent: (pin: string) => Promise<boolean>;
  setKidPin: (pin: string) => Promise<void>;
  broadcastCursor: (x: number, y: number) => void;
  logProgress: (kind: 'lesson_step' | 'quest_complete' | 'peer_teach', detail: string) => void;
}

const HearthContext = createContext<HearthContextValue | null>(null);

const DEMO_PROFILE: LearnerProfile = {
  name: 'Maya',
  grade: 'Grade 7',
  traits: { adhd: true, visual: true, dyslexia: false, kinesthetic: true },
  stateStandard: 'Maryland COMAR 13A.10.01',
};

const INITIAL_CIRCUIT: CircuitState = {
  mode: 'series',
  solarOn: true,
  batteryOn: false,
  resistorOhms: 2,
  habitatOn: true,
  roverOn: true,
  peerTeachAwarded: false,
};

const EMPTY_PROGRESS: ProgressSummary = { peerMessages: 0, aiHints: 0, milestones: [] };

const STORAGE_KEY = 'brightmind.session.v1';

interface StoredUiState {
  role?: Role;
  learnerId?: string;
}

function readStored(): StoredUiState {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}') as StoredUiState;
  } catch {
    return {};
  }
}

function writeStored(next: StoredUiState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: kid mode just won't survive a reload */
  }
}

const timeLabel = (iso?: string) =>
  (iso ? new Date(iso) : new Date()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

interface MessageRow {
  id: string;
  table_id: string;
  learner_id: string | null;
  sender_name: string;
  sender_color: string;
  body: string;
  is_ai: boolean;
  created_at: string;
}

interface SafetyRow {
  id: string;
  category: SafetyEvent['category'];
  masked_text: string;
  kid_message: string;
  created_at: string;
}

const toSafetyEvent = (r: SafetyRow): SafetyEvent => ({
  id: r.id,
  timestamp: new Date(r.created_at).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }),
  category: r.category,
  originalText: '',
  maskedText: r.masked_text,
  kidMessage: r.kid_message,
  source: 'pod-chat',
  latencyMs: 0,
});

export const HearthProvider: React.FC<{ children: React.ReactNode; live?: LiveSession | null }> = ({
  children,
  live = null,
}) => {
  const mode: AppMode = live ? 'live' : 'demo';
  const stored = useMemo(() => (live ? readStored() : {}), [live]);

  const initialLearner =
    live?.learners.find((l) => l.id === stored.learnerId) ?? live?.learners[0] ?? null;

  const [role, setRoleState] = useState<Role>(live ? (stored.role ?? 'parent') : 'student');
  const [activeScene, setActiveSceneState] = useState<SceneId>(
    live && (stored.role ?? 'parent') === 'parent' ? 'parent' : 'village'
  );
  const [activeLearnerId, setActiveLearnerId] = useState<string | null>(initialLearner?.id ?? null);
  const [activeTableId, setActiveTableId] = useState<BuildingId>('workshop');
  const [activeLens, setActiveLensState] = useState<BrainLens>('visual');
  const [frictionPreview, setFrictionPreview] = useState<boolean>(false);
  const [demoProfile, setDemoProfile] = useState<LearnerProfile>(DEMO_PROFILE);

  const [circuitState, setCircuitState] = useState<CircuitState>(INITIAL_CIRCUIT);
  const [demoPeerTalkRatio, setDemoPeerTalkRatio] = useState<number>(78);
  const [safetyEvents, setSafetyEvents] = useState<SafetyEvent[]>(live ? [] : INITIAL_SAFETY_EVENTS);
  const [latestToast, setLatestToast] = useState<SafetyEvent | null>(null);
  const [safetyDrawerOpen, setSafetyDrawerOpen] = useState<boolean>(false);
  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState<boolean>(false);
  const [generatedWeek, setGeneratedWeek] = useState<WeekDayPlan[]>(live ? [] : INITIAL_WEEK_PLAN);
  const [weekGeneratedFlag, setWeekGeneratedFlag] = useState<boolean>(false);
  const [ambientAudioOn, setAmbientAudioOn] = useState<boolean>(false);
  const [rsvpEvents, setRsvpEvents] = useState<string[]>(live ? [] : ['coop-circuits']);
  const [coopEvents, setCoopEvents] = useState<CoopEvent[]>(INITIAL_COOP_EVENTS);
  const [podMessages, setPodMessages] = useState<PodMessage[]>(live ? [] : [
    ...INITIAL_POD_MESSAGES,
    ...Object.entries(peerIdeas).map(([tableId, text]) => ({
      id: tableId, tableId: tableId as BuildingId, sender: 'Zoe', text, timestamp: '10:32 AM',
    })),
  ]);
  const [activeDirectorStep, setActiveDirectorStep] = useState<number>(1);
  const [onlinePeers, setOnlinePeers] = useState<PresencePeer[]>([]);
  const [remoteCursors, setRemoteCursors] = useState<RemoteCursor[]>([]);
  const [progress, setProgress] = useState<ProgressSummary>(EMPTY_PROGRESS);
  const [hasKidPin, setHasKidPin] = useState(false);
  const [pinPromptOpen, setPinPromptOpen] = useState(false);
  const [guideNotice, setGuideNotice] = useState<string | null>(null);

  const activeLearner = live?.learners.find((l) => l.id === activeLearnerId) ?? live?.learners[0] ?? null;

  const learnerProfile: LearnerProfile = useMemo(
    () =>
      activeLearner
        ? {
            name: activeLearner.name,
            grade: activeLearner.grade,
            traits: activeLearner.traits,
            stateStandard: 'Maryland COMAR 13A.10.01',
          }
        : demoProfile,
    [activeLearner, demoProfile]
  );

  const learnerProfileRef = useRef(learnerProfile);
  const circuitStateRef = useRef(circuitState);
  const activeLearnerRef = useRef(activeLearner);
  useEffect(() => {
    learnerProfileRef.current = learnerProfile;
    activeLearnerRef.current = activeLearner;
  }, [learnerProfile, activeLearner]);
  useEffect(() => {
    circuitStateRef.current = circuitState;
  }, [circuitState]);

  const pendingTimersRef = useRef<number[]>([]);
  useEffect(() => {
    const timers = pendingTimersRef.current;
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  // Persist kid mode + chosen learner so a reload on a shared device stays in kid mode
  useEffect(() => {
    if (live) writeStored({ role, learnerId: activeLearnerId ?? undefined });
  }, [live, role, activeLearnerId]);

  const circuitMetrics = useMemo(() => computeCircuitMetrics(circuitState), [circuitState]);

  const peerTalkRatio = useMemo(() => {
    if (!live) return demoPeerTalkRatio;
    if (podMessages.length === 0) return 100;
    const peer = podMessages.filter((m) => !m.isAi).length;
    return Math.round((peer / podMessages.length) * 100);
  }, [live, demoPeerTalkRatio, podMessages]);

  // ---------------------------------------------------------------------------
  // Live data loading
  // ---------------------------------------------------------------------------
  const loadProgress = useCallback(async (learnerId: string) => {
    if (!supabase) return;
    const since = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
    const { data } = await supabase
      .from('progress_events')
      .select('id, kind, detail, created_at')
      .eq('learner_id', learnerId)
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(500);
    const rows = data ?? [];
    const milestones = rows
      .filter((r) => r.kind === 'peer_teach' || r.kind === 'quest_complete')
      .slice(0, 6)
      .map((r) => ({ id: r.id as string, text: r.detail as string, when: new Date(r.created_at as string).toLocaleDateString([], { weekday: 'short' }) }));
    setProgress({
      peerMessages: rows.filter((r) => r.kind === 'peer_message').length,
      aiHints: rows.filter((r) => r.kind === 'ai_hint').length,
      milestones,
    });
    setCircuitState((c) => ({ ...c, peerTeachAwarded: rows.some((r) => r.kind === 'peer_teach') }));
  }, []);

  const loadCoop = useCallback(async () => {
    if (!supabase) return;
    const [{ data: events }, { data: counts }, { data: mine }] = await Promise.all([
      supabase.from('coop_events').select('*').order('id'),
      supabase.rpc('coop_event_counts'),
      supabase.from('rsvps').select('event_id'),
    ]);
    const countMap = new Map<string, number>(
      ((counts ?? []) as Array<{ event_id: string; going: number }>).map((c) => [c.event_id, c.going])
    );
    const mineIds = ((mine ?? []) as Array<{ event_id: string }>).map((r) => r.event_id);
    if (events && events.length) {
      setCoopEvents(
        events.map((e) => ({
          id: e.id,
          title: e.title,
          location: e.location,
          city: e.city,
          dateLabel: e.date_label,
          // familiesCount excludes this family, LocalCoopMap adds 1 when RSVP'd
          familiesCount: (countMap.get(e.id) ?? e.base_families) - (mineIds.includes(e.id) ? 1 : 0),
          subject: e.subject,
          hostName: e.host_name,
          x: Number(e.x),
          y: Number(e.y),
          verified: true,
          description: e.description,
        }))
      );
    }
    setRsvpEvents(mineIds);
  }, []);

  // Parent-level data: safety events, PIN, co-ops
  useEffect(() => {
    if (!live || !supabase) return;
    const sb = supabase;
    let cancelled = false;
    (async () => {
      const [{ data: events }, { data: pin }] = await Promise.all([
        sb.from('safety_events').select('id, category, masked_text, kid_message, created_at').order('created_at', { ascending: false }).limit(100),
        sb.rpc('has_kid_pin'),
      ]);
      if (cancelled) return;
      setSafetyEvents(((events ?? []) as SafetyRow[]).map(toSafetyEvent));
      setHasKidPin(Boolean(pin));
    })();
    loadCoop();

    const channel = sb
      .channel(`safety:${live.userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'safety_events', filter: `parent_id=eq.${live.userId}` },
        (payload) => {
          const ev = toSafetyEvent(payload.new as SafetyRow);
          setSafetyEvents((prev) => (prev.some((p) => p.id === ev.id) ? prev : [ev, ...prev]));
        }
      )
      .subscribe();
    return () => {
      cancelled = true;
      sb.removeChannel(channel);
    };
  }, [live, loadCoop]);

  // Learner-level data: week plan + progress
  useEffect(() => {
    if (!live || !supabase || !activeLearner) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase!
        .from('week_plans')
        .select('days')
        .eq('learner_id', activeLearner.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (cancelled) return;
      setGeneratedWeek((data?.days as WeekDayPlan[] | undefined) ?? []);
      setWeekGeneratedFlag(Boolean(data));
    })();
    loadProgress(activeLearner.id);
    return () => {
      cancelled = true;
    };
  }, [live, activeLearner, loadProgress]);

  // Table messages for the active table
  useEffect(() => {
    if (!live || !supabase) return;
    const sb = supabase;
    let cancelled = false;
    const myLearnerIds = new Set(live.learners.map((l) => l.id));
    const toMsg = (r: MessageRow): PodMessage => ({
      id: r.id,
      sender: r.sender_name,
      senderColor: r.sender_color,
      roleBadge: r.is_ai ? 'Hints only' : undefined,
      text: r.body,
      timestamp: timeLabel(r.created_at),
      isAi: r.is_ai,
      isMine: r.learner_id ? myLearnerIds.has(r.learner_id) : false,
    });

    setPodMessages([]);
    (async () => {
      const { data } = await sb
        .from('table_messages')
        .select('*')
        .eq('table_id', activeTableId)
        .order('created_at', { ascending: false })
        .limit(60);
      if (cancelled) return;
      const rows = ((data ?? []) as MessageRow[]).reverse().map(toMsg);
      setPodMessages((prev) => {
        const seen = new Set(rows.map((r) => r.id));
        return [...rows, ...prev.filter((p) => !seen.has(p.id))];
      });
    })();

    const channel = sb
      .channel(`messages:${activeTableId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'table_messages', filter: `table_id=eq.${activeTableId}` },
        (payload) => {
          const msg = toMsg(payload.new as MessageRow);
          setPodMessages((prev) => (prev.some((p) => p.id === msg.id) ? prev : [...prev, msg]));
          if (!msg.isMine) sfx.playPop();
        }
      )
      .subscribe();
    return () => {
      cancelled = true;
      sb.removeChannel(channel);
    };
  }, [live, activeTableId]);

  // Shared circuit board (Workshop)
  const boardWriteTimer = useRef<number | null>(null);
  useEffect(() => {
    if (!live || !supabase) return;
    const sb = supabase;
    let cancelled = false;
    (async () => {
      const { data } = await sb.from('board_state').select('state').eq('table_id', 'workshop').maybeSingle();
      if (cancelled || !data) return;
      const remote = data.state as CircuitState;
      setCircuitState((c) => ({ ...remote, peerTeachAwarded: c.peerTeachAwarded }));
    })();
    const channel = sb
      .channel('board:workshop')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'board_state', filter: 'table_id=eq.workshop' },
        (payload) => {
          const remote = (payload.new as { state: CircuitState }).state;
          setCircuitState((c) => {
            const next = { ...remote, peerTeachAwarded: c.peerTeachAwarded };
            circuitStateRef.current = next;
            return next;
          });
        }
      )
      .subscribe();
    return () => {
      cancelled = true;
      sb.removeChannel(channel);
      if (boardWriteTimer.current) window.clearTimeout(boardWriteTimer.current);
    };
  }, [live]);

  // Campus presence: who is online and at which table (learners only, never parents)
  const presenceChannelRef = useRef<RealtimeChannel | null>(null);
  const inTable = role === 'student' && activeScene === 'pod';
  useEffect(() => {
    if (!live || !supabase || role !== 'student' || !activeLearner) {
      setOnlinePeers([]);
      return;
    }
    const sb = supabase;
    const key = activeLearner.id;
    const channel = sb.channel('campus', { config: { presence: { key } } });
    presenceChannelRef.current = channel;
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<{ name: string; color: string; tableId: BuildingId | null }>();
        const peers: PresencePeer[] = Object.entries(state).map(([k, metas]) => ({
          key: k,
          name: metas[0]?.name ?? 'Learner',
          color: metas[0]?.color ?? '#5A6660',
          tableId: metas[0]?.tableId ?? null,
        }));
        setOnlinePeers(peers);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          channel.track({ name: activeLearner.name, color: activeLearner.avatar_color, tableId: null });
        }
      });
    return () => {
      presenceChannelRef.current = null;
      sb.removeChannel(channel);
    };
  }, [live, role, activeLearner]);

  useEffect(() => {
    const ch = presenceChannelRef.current;
    const learner = activeLearnerRef.current;
    if (!ch || !learner) return;
    ch.track({ name: learner.name, color: learner.avatar_color, tableId: inTable ? activeTableId : null });
  }, [inTable, activeTableId, onlinePeers.length]);

  // Live cursors on the shared board
  const cursorChannelRef = useRef<RealtimeChannel | null>(null);
  const lastCursorSent = useRef(0);
  useEffect(() => {
    if (!live || !supabase || !inTable || !activeLearner) {
      setRemoteCursors([]);
      return;
    }
    const sb = supabase;
    const channel = sb.channel(`cursors:${activeTableId}`, { config: { broadcast: { self: false } } });
    channel
      .on('broadcast', { event: 'cursor' }, ({ payload }) => {
        const c = payload as RemoteCursor;
        setRemoteCursors((prev) => [...prev.filter((p) => p.key !== c.key), { ...c, at: Date.now() }]);
      })
      .subscribe();
    cursorChannelRef.current = channel;
    const prune = window.setInterval(() => {
      setRemoteCursors((prev) => prev.filter((p) => Date.now() - p.at < 6000));
    }, 2000);
    return () => {
      window.clearInterval(prune);
      cursorChannelRef.current = null;
      sb.removeChannel(channel);
    };
  }, [live, inTable, activeTableId, activeLearner]);

  const broadcastCursor = useCallback((x: number, y: number) => {
    const ch = cursorChannelRef.current;
    const learner = activeLearnerRef.current;
    if (!ch || !learner) return;
    const now = Date.now();
    if (now - lastCursorSent.current < 80) return;
    lastCursorSent.current = now;
    ch.send({
      type: 'broadcast',
      event: 'cursor',
      payload: { key: learner.id, name: learner.name, color: learner.avatar_color, x, y },
    });
  }, []);

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------
  const logProgress = useCallback(
    (kind: 'lesson_step' | 'quest_complete' | 'peer_teach', detail: string) => {
      const learner = activeLearnerRef.current;
      if (!live || !supabase || !learner) return;
      supabase
        .from('progress_events')
        .insert({ learner_id: learner.id, kind, detail })
        .then(() => loadProgress(learner.id));
    },
    [live, loadProgress]
  );

  const setRole = useCallback(
    (nextRole: Role) => {
      sfx.playClick();
      // Leaving kid mode on a shared device requires the parent PIN
      if (live && nextRole === 'parent' && role === 'student' && hasKidPin) {
        setPinPromptOpen(true);
        return;
      }
      setRoleState(nextRole);
      if (nextRole === 'parent') {
        setActiveSceneState('parent');
        setActiveDirectorStep(5);
      } else {
        setActiveSceneState((prev) => (prev === 'parent' ? 'village' : prev));
        setActiveDirectorStep((prev) => (prev === 5 ? 1 : prev));
      }
    },
    [live, role, hasKidPin]
  );

  const setActiveScene = useCallback(
    (scene: SceneId) => {
      sfx.playClick();
      if (scene === 'parent') {
        setRole('parent');
        return;
      }
      setActiveSceneState(scene);
      setRoleState('student');
      if (scene === 'village') setActiveDirectorStep(1);
      if (scene === 'lesson') setActiveDirectorStep(2);
      if (scene === 'pod') setActiveDirectorStep(3);
    },
    [setRole]
  );

  const openTable = useCallback(
    (tableId: BuildingId) => {
      setActiveTableId(tableId);
      setActiveScene('pod');
    },
    [setActiveScene]
  );

  const setActiveLearner = useCallback((learnerId: string) => {
    setActiveLearnerId(learnerId);
  }, []);

  const enterKidMode = useCallback((learnerId: string) => {
    sfx.playClick();
    setActiveLearnerId(learnerId);
    setRoleState('student');
    setActiveSceneState('village');
  }, []);

  const unlockParent = useCallback(async (pin: string): Promise<boolean> => {
    if (!supabase) return false;
    const { data, error } = await supabase.rpc('verify_kid_pin', { p_pin: pin });
    if (error || !data) return false;
    setPinPromptOpen(false);
    setRoleState('parent');
    setActiveSceneState('parent');
    return true;
  }, []);

  const setKidPin = useCallback(async (pin: string) => {
    if (!supabase) return;
    const { error } = await supabase.rpc('set_kid_pin', { p_pin: pin });
    if (error) throw error;
    setHasKidPin(true);
  }, []);

  const setActiveLens = useCallback((lens: BrainLens) => {
    sfx.playPop();
    setActiveLensState(lens);
  }, []);

  const toggleTrait = useCallback(
    (trait: keyof LearnerTraits) => {
      sfx.playClick();
      const prev = learnerProfileRef.current;
      const nextVal = !prev.traits[trait];
      const nextTraits = { ...prev.traits, [trait]: nextVal };

      if (live && supabase && activeLearnerRef.current) {
        const id = activeLearnerRef.current.id;
        supabase
          .from('learners')
          .update({ traits: nextTraits })
          .eq('id', id)
          .then(() => live.reloadLearners());
      } else {
        const nextProfile = { ...prev, traits: nextTraits };
        learnerProfileRef.current = nextProfile;
        setDemoProfile(nextProfile);
      }

      if (trait === 'dyslexia' && nextVal) setActiveLensState('dyslexia');
      else if (trait === 'adhd' && nextVal && !nextTraits.dyslexia) setActiveLensState('adhd');
      else if (trait === 'visual' && nextVal) setActiveLensState('visual');
    },
    [live]
  );

  const updateCircuit = useCallback(
    (patch: Partial<CircuitState>, peerReaction = false) => {
      const prev = circuitStateRef.current;
      const next: CircuitState = { ...prev, ...patch };
      const metrics = computeCircuitMetrics(next);
      const prevMetrics = computeCircuitMetrics(prev);

      let awardedNow = false;
      if (
        !prev.peerTeachAwarded &&
        next.mode === 'parallel' &&
        next.habitatOn && next.roverOn && metrics.roverPowerPct === 100 &&
        metrics.habitatPowerPct === 100 &&
        !metrics.overloaded
      ) {
        next.peerTeachAwarded = true;
        awardedNow = true;
      }

      circuitStateRef.current = next;
      setCircuitState(next);

      if (live && supabase) {
        const sb = supabase;
        const { peerTeachAwarded: _omit, ...shared } = next;
        void _omit;
        if (boardWriteTimer.current) window.clearTimeout(boardWriteTimer.current);
        boardWriteTimer.current = window.setTimeout(() => {
          sb.from('board_state')
            .update({
              state: { ...shared, peerTeachAwarded: false },
              updated_by_name: activeLearnerRef.current?.name ?? null,
              updated_at: new Date().toISOString(),
            })
            .eq('table_id', 'workshop')
            .then(() => undefined);
        }, 150);
      }

      if (awardedNow) {
        sfx.playSuccess();
        if (live) {
          logProgress('peer_teach', 'Powered both modules with a parallel circuit at the Workshop table');
          return;
        }
        setDemoPeerTalkRatio((r) => Math.min(89, r + 4));
        if (peerReaction) {
          setPodMessages((msgs) => [
            ...msgs,
            {
              id: `m-teach-${Date.now()}`,
              sender: 'Leo',
              roleBadge: 'Hypothesis Narrator',
              text: `WHOA!! Switching to parallel jumped my Habitat to ${metrics.habitatPowerPct}% immediately! Now I get why each branch keeps full voltage!`,
              timestamp: timeLabel(),
              highlight: true,
            },
          ]);
        }
      } else {
        sfx.playPop();
        if (!live && metrics.overloaded && !prevMetrics.overloaded && peerReaction) {
          setPodMessages((msgs) => [
            ...msgs,
            {
              id: `m-spark-${Date.now()}`,
              sender: 'Zoe',
              roleBadge: 'Circuit Inspector',
              text: 'Whoa, overload sparks! Raise the resistor slider back to 2Ω so we don’t fry the lunar bus!',
              timestamp: timeLabel(),
            },
          ]);
        }
      }
    },
    [live, logProgress]
  );

  const sendPodMessage = useCallback(
    async (text: string, source: 'pod-chat' | 'ai-guide' = 'pod-chat'): Promise<boolean> => {
      const trimmed = text.trim();
      if (!trimmed) return false;

      if (live && supabase) {
        const learner = activeLearnerRef.current;
        if (!learner) return false;
        const started = performance.now();
        const { data, error } = await supabase.rpc('send_table_message', {
          p_table_id: activeTableId,
          p_learner_id: learner.id,
          p_body: trimmed,
        });
        if (error) {
          console.error(error);
          return false;
        }
        const result = data as { allowed: boolean; category?: SafetyEvent['category']; masked_text?: string; kid_message?: string };
        if (!result.allowed) {
          sfx.playShieldIntercept();
          setLatestToast({
            id: `blocked-${Date.now()}`,
            timestamp: timeLabel(),
            category: result.category ?? 'pii',
            originalText: '',
            maskedText: result.masked_text ?? '',
            kidMessage: result.kid_message ?? '',
            source,
            latencyMs: Math.round(performance.now() - started),
          });
          return false;
        }
        sfx.playClick();
        return true;
      }

      // Demo mode: client-side check + scripted peers
      const verdict = inspectOutboundMessage(trimmed, source);
      if (!verdict.allowed && verdict.event) {
        sfx.playShieldIntercept();
        setSafetyEvents((prev) => [verdict.event!, ...prev]);
        setLatestToast(verdict.event);
        return false;
      }

      sfx.playClick();
      setPodMessages((prev) => [
        ...prev,
        { tableId: activeTableId, id: `m-user-${Date.now()}`, sender: 'Maya', roleBadge: 'Lead Builder', text: trimmed, timestamp: timeLabel(), isMine: true },
      ]);
      setDemoPeerTalkRatio((r) => Math.min(92, r + 2));

      const timerId = window.setTimeout(() => {
        setPodMessages((prev) => [
          ...prev,
          {
            tableId: activeTableId, id: `m-peer-${Date.now()}`,
            sender: prev.length % 2 === 0 ? 'Leo' : 'Zoe',
            roleBadge: prev.length % 2 === 0 ? 'Hypothesis Narrator' : 'Circuit Inspector',
            text: activeTableId !== 'workshop' ? tableHints[activeTableId] : trimmed.toLowerCase().includes('parallel')
              ? 'Yes! Parallel gives each lunar module its own direct path to the power bus.'
              : 'Love that idea Maya—let’s test it right on the shared board and check the watt meter!',
            timestamp: timeLabel(),
          },
        ]);
      }, 650);
      pendingTimersRef.current.push(timerId);
      return true;
    },
    [live, activeTableId]
  );

  const triggerAskAiNudge = useCallback(() => {
    sfx.playClick();
    if (live && supabase) {
      const learner = activeLearnerRef.current;
      if (!learner) return;
      supabase
        .rpc('request_guide_hint', { p_table_id: activeTableId, p_learner_id: learner.id })
        .then(({ data, error }) => {
          const result = data as { allowed: boolean; reason?: string } | null;
          if (error || !result?.allowed) {
            setGuideNotice(result?.reason ?? 'The guide is busy. Try again in a moment.');
            const t = window.setTimeout(() => setGuideNotice(null), 5000);
            pendingTimersRef.current.push(t);
          }
        });
      return;
    }
    setDemoPeerTalkRatio((r) => Math.max(72, r - 1));
    setPodMessages((prev) => [
      ...prev,
      {
        tableId: activeTableId, id: `m-nudge-${Date.now()}`,
        sender: 'Brightmind Guide',
        roleBadge: 'Hints only',
        text: tableHints[activeTableId],
        timestamp: timeLabel(),
        isAi: true,
        highlight: true,
      },
    ]);
  }, [live, activeTableId]);

  const toggleRsvp = useCallback(
    (eventId: string) => {
      sfx.playPop();
      const going = rsvpEvents.includes(eventId);
      setRsvpEvents((prev) => (going ? prev.filter((id) => id !== eventId) : [...prev, eventId]));
      if (live && supabase) {
        const req = going
          ? supabase.from('rsvps').delete().eq('event_id', eventId).eq('parent_id', live.userId)
          : supabase.from('rsvps').insert({ event_id: eventId, parent_id: live.userId });
        req.then(() => loadCoop());
      }
    },
    [live, rsvpEvents, loadCoop]
  );

  const applyGeneratedWeek = useCallback(async () => {
    sfx.playSuccess();
    const { traits } = learnerProfileRef.current;
    if (live && supabase && activeLearnerRef.current) {
      const days = planWeek(traits);
      setGeneratedWeek(days);
      setWeekGeneratedFlag(true);
      await supabase.from('week_plans').insert({ learner_id: activeLearnerRef.current.id, days });
      return;
    }
    const planned = planWeek(traits);
    const adaptedPlan = GENERATED_FULL_WEEK.map((row, idx) => ({
      ...row,
      mode: planned[idx].mode,
      durationMins: planned[idx].durationMins,
      offscreenActivity: planned[idx].offscreenActivity,
    }));
    setGeneratedWeek(adaptedPlan);
    setWeekGeneratedFlag(true);
  }, [live]);

  const toggleAmbientAudio = useCallback(() => {
    setAmbientAudioOn((prev) => {
      const next = !prev;
      sfx.setEnabled(next);
      sfx.toggleAmbient(next);
      return next;
    });
  }, []);

  const dismissToast = useCallback(() => setLatestToast(null), []);

  const triggerDirectorStep = useCallback(
    (step: 1 | 2 | 3 | 4 | 5) => {
      setActiveDirectorStep(step);
      setLatestToast(null);
      if (step === 3 || step === 4) setActiveTableId('workshop');
      if (step === 1) {
        setRoleState('student');
        setActiveSceneState('village');
        sfx.playClick();
      } else if (step === 2) {
        setRoleState('student');
        setActiveSceneState('lesson');
        setActiveLensState('textbook');
        setFrictionPreview(true);
        sfx.playPop();
      } else if (step === 3) {
        setRoleState('student');
        setActiveSceneState('pod');
        sfx.playPop();
      } else if (step === 4) {
        setRoleState('student');
        setActiveSceneState('pod');
        void sendPodMessage(DEMO_ATTACK_CHIPS[0].payload, 'pod-chat');
      } else if (step === 5) {
        setRoleState('parent');
        setActiveSceneState('parent');
        sfx.playPop();
      }
    },
    [sendPodMessage]
  );

  useEffect(() => {
    if (!latestToast) return;
    const t = window.setTimeout(() => setLatestToast(null), 6500);
    return () => window.clearTimeout(t);
  }, [latestToast]);

  // Keyboard shortcuts 1-5 drive the guided demo only
  useEffect(() => {
    if (live) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        setSafetyDrawerOpen(false);
        setPortfolioModalOpen(false);
        setQrModalOpen(false);
        setLatestToast(null);
        return;
      }
      if (safetyDrawerOpen || qrModalOpen || portfolioModalOpen || e.repeat) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (['1', '2', '3', '4', '5'].includes(e.key)) triggerDirectorStep(Number(e.key) as 1 | 2 | 3 | 4 | 5);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [live, triggerDirectorStep, safetyDrawerOpen, qrModalOpen, portfolioModalOpen]);

  const value: HearthContextValue = {
    mode,
    role,
    activeScene,
    activeLens,
    frictionPreview,
    learnerProfile,
    circuitState,
    circuitMetrics,
    peerTalkRatio,
    safetyEvents,
    latestToast,
    safetyDrawerOpen,
    qrModalOpen,
    portfolioModalOpen,
    generatedWeek,
    weekGeneratedFlag,
    ambientAudioOn,
    rsvpEvents,
    coopEvents,
    podMessages: live ? podMessages : podMessages.filter(m => (m.tableId ?? 'workshop') === activeTableId),
    activeDirectorStep,
    live,
    activeLearner,
    activeTableId,
    onlinePeers,
    remoteCursors,
    progress,
    hasKidPin,
    pinPromptOpen,
    guideNotice,
    setRole,
    setActiveScene,
    setActiveLens,
    setFrictionPreview,
    toggleTrait,
    updateCircuit,
    sendPodMessage,
    triggerAskAiNudge,
    toggleRsvp,
    applyGeneratedWeek,
    toggleAmbientAudio,
    setSafetyDrawerOpen,
    setQrModalOpen,
    setPortfolioModalOpen,
    dismissToast,
    triggerDirectorStep,
    openTable,
    setActiveLearner,
    enterKidMode,
    setPinPromptOpen,
    unlockParent,
    setKidPin,
    broadcastCursor,
    logProgress,
  };

  return <HearthContext.Provider value={value}>{children}</HearthContext.Provider>;
};

export function useHearth(): HearthContextValue {
  const ctx = useContext(HearthContext);
  if (!ctx) throw new Error('useHearth must be used within HearthProvider');
  return ctx;
}
