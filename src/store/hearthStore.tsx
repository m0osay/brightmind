import React, { createContext, useContext, useState, useMemo, useCallback, useEffect, useRef } from 'react';
import type {
  BrainLens,
  CircuitMetrics,
  CircuitState,
  CoopEvent,
  LearnerProfile,
  LearnerTraits,
  PodMessage,
  Role,
  SafetyEvent,
  SceneId,
  WeekDayPlan,
} from '../types/hearth';
import { inspectOutboundMessage, DEMO_ATTACK_CHIPS } from '../lib/sentinel';
import { sfx } from '../lib/sfx';
import {
  computeCircuitMetrics,
  GENERATED_FULL_WEEK,
  INITIAL_COOP_EVENTS,
  INITIAL_POD_MESSAGES,
  INITIAL_SAFETY_EVENTS,
  INITIAL_WEEK_PLAN,
} from './hearthData';

interface HearthContextValue {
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
  setRole: (role: Role) => void;
  setActiveScene: (scene: SceneId) => void;
  setActiveLens: (lens: BrainLens) => void;
  setFrictionPreview: (on: boolean) => void;
  toggleTrait: (trait: keyof LearnerTraits) => void;
  updateCircuit: (patch: Partial<CircuitState>, peerReaction?: boolean) => void;
  sendPodMessage: (text: string, source?: 'pod-chat' | 'ai-guide') => boolean;
  triggerAskAiNudge: () => void;
  toggleRsvp: (eventId: string) => void;
  applyGeneratedWeek: () => void;
  toggleAmbientAudio: () => void;
  setSafetyDrawerOpen: (open: boolean) => void;
  setQrModalOpen: (open: boolean) => void;
  setPortfolioModalOpen: (open: boolean) => void;
  dismissToast: () => void;
  triggerDirectorStep: (step: 1 | 2 | 3 | 4 | 5) => void;
}

const HearthContext = createContext<HearthContextValue | null>(null);

export const HearthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRoleState] = useState<Role>('student');
  const [activeScene, setActiveSceneState] = useState<SceneId>('village');
  const [activeLens, setActiveLensState] = useState<BrainLens>('visual');
  const [frictionPreview, setFrictionPreview] = useState<boolean>(false);
  const [learnerProfile, setLearnerProfile] = useState<LearnerProfile>({
    name: 'Maya',
    grade: 'Grade 7',
    traits: {
      adhd: true,
      visual: true,
      dyslexia: false,
      kinesthetic: true,
    },
    stateStandard: 'Maryland COMAR 13A.10.01',
  });

  // Start in Series with 12V + 2 ohm resistor so Habitat is visibly dimmed (40%) ready for Maya to solve
  const [circuitState, setCircuitState] = useState<CircuitState>({
    mode: 'series',
    solarOn: true,
    batteryOn: false,
    resistorOhms: 2,
    habitatOn: true,
    roverOn: true,
    peerTeachAwarded: false,
  });

  const [peerTalkRatio, setPeerTalkRatio] = useState<number>(78);
  const [safetyEvents, setSafetyEvents] = useState<SafetyEvent[]>(INITIAL_SAFETY_EVENTS);
  const [latestToast, setLatestToast] = useState<SafetyEvent | null>(null);
  const [safetyDrawerOpen, setSafetyDrawerOpen] = useState<boolean>(false);
  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState<boolean>(false);
  const [generatedWeek, setGeneratedWeek] = useState<WeekDayPlan[]>(INITIAL_WEEK_PLAN);
  const [weekGeneratedFlag, setWeekGeneratedFlag] = useState<boolean>(false);
  const [ambientAudioOn, setAmbientAudioOn] = useState<boolean>(false);
  const [rsvpEvents, setRsvpEvents] = useState<string[]>(['coop-circuits']);
  const [podMessages, setPodMessages] = useState<PodMessage[]>(INITIAL_POD_MESSAGES);
  const [activeDirectorStep, setActiveDirectorStep] = useState<number>(1);

  // Refs keep callbacks pure (no nested setState / side effects inside state updaters under React StrictMode)
  const learnerProfileRef = useRef(learnerProfile);
  const circuitStateRef = useRef(circuitState);

  useEffect(() => {
    learnerProfileRef.current = learnerProfile;
  }, [learnerProfile]);

  useEffect(() => {
    circuitStateRef.current = circuitState;
  }, [circuitState]);

  const pendingTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = pendingTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const circuitMetrics = useMemo(() => computeCircuitMetrics(circuitState), [circuitState]);

  const setRole = useCallback((nextRole: Role) => {
    sfx.playClick();
    setRoleState(nextRole);
    if (nextRole === 'parent') {
      setActiveSceneState('parent');
      setActiveDirectorStep(5);
    } else {
      setActiveSceneState((prev) => (prev === 'parent' ? 'village' : prev));
      setActiveDirectorStep((prev) => (prev === 5 ? 1 : prev));
    }
  }, []);

  const setActiveScene = useCallback((scene: SceneId) => {
    sfx.playClick();
    setActiveSceneState(scene);
    if (scene === 'parent') {
      setRoleState('parent');
      setActiveDirectorStep(5);
    } else {
      setRoleState('student');
      if (scene === 'village') setActiveDirectorStep(1);
      if (scene === 'lesson') setActiveDirectorStep(2);
      if (scene === 'pod') setActiveDirectorStep(3);
    }
  }, []);

  const setActiveLens = useCallback((lens: BrainLens) => {
    sfx.playPop();
    setActiveLensState(lens);
  }, []);

  const toggleTrait = useCallback((trait: keyof LearnerTraits) => {
    sfx.playClick();
    const prev = learnerProfileRef.current;
    const nextVal = !prev.traits[trait];
    const nextTraits = { ...prev.traits, [trait]: nextVal };
    const nextProfile = { ...prev, traits: nextTraits };
    learnerProfileRef.current = nextProfile;
    setLearnerProfile(nextProfile);

    if (trait === 'dyslexia' && nextVal) {
      setActiveLensState('dyslexia');
    } else if (trait === 'adhd' && nextVal && !nextTraits.dyslexia) {
      setActiveLensState('adhd');
    } else if (trait === 'visual' && nextVal) {
      setActiveLensState('visual');
    }
  }, []);

  const updateCircuit = useCallback((patch: Partial<CircuitState>, peerReaction = false) => {
    const prev = circuitStateRef.current;
    const next: CircuitState = { ...prev, ...patch };
    const metrics = computeCircuitMetrics(next);
    const prevMetrics = computeCircuitMetrics(prev);

    let awardedNow = false;
    if (
      !prev.peerTeachAwarded &&
      next.mode === 'parallel' &&
      next.habitatOn &&
      metrics.habitatPowerPct >= 80 &&
      !metrics.overloaded
    ) {
      next.peerTeachAwarded = true;
      awardedNow = true;
    }

    circuitStateRef.current = next;
    setCircuitState(next);

    if (awardedNow) {
      sfx.playSuccess();
      setPeerTalkRatio((r) => Math.min(89, r + 4));
      if (peerReaction) {
        setPodMessages((msgs) => [
          ...msgs,
          {
            id: `m-teach-${Date.now()}`,
            sender: 'Leo',
            roleBadge: 'Hypothesis Narrator',
            text: `WHOA!! Switching to parallel jumped my Habitat to ${metrics.habitatPowerPct}% immediately! Now I get why each branch keeps full voltage!`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            highlight: true,
          },
        ]);
      }
    } else {
      sfx.playPop();
      if (metrics.overloaded && !prevMetrics.overloaded && peerReaction) {
        setPodMessages((msgs) => [
          ...msgs,
          {
            id: `m-spark-${Date.now()}`,
            sender: 'Zoe',
            roleBadge: 'Circuit Inspector',
            text: 'Whoa, overload sparks! Raise the resistor slider back to 2Ω so we don’t fry the lunar bus!',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    }
  }, []);

  const sendPodMessage = useCallback((text: string, source: 'pod-chat' | 'ai-guide' = 'pod-chat'): boolean => {
    const trimmed = text.trim();
    if (!trimmed) return false;

    const verdict = inspectOutboundMessage(trimmed, source);
    if (!verdict.allowed && verdict.event) {
      sfx.playShieldIntercept();
      setSafetyEvents((prev) => [verdict.event!, ...prev]);
      setLatestToast(verdict.event);
      return false;
    }

    sfx.playClick();
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setPodMessages((prev) => [
      ...prev,
      {
        id: `m-user-${Date.now()}`,
        sender: 'Maya',
        roleBadge: 'Lead Builder',
        text: trimmed,
        timestamp: nowLabel,
      },
    ]);
    setPeerTalkRatio((r) => Math.min(92, r + 2));

    // Deterministic friendly peer response
    const timerId = window.setTimeout(() => {
      setPodMessages((prev) => [
        ...prev,
        {
          id: `m-peer-${Date.now()}`,
          sender: prev.length % 2 === 0 ? 'Leo' : 'Zoe',
          roleBadge: prev.length % 2 === 0 ? 'Hypothesis Narrator' : 'Circuit Inspector',
          text:
            trimmed.toLowerCase().includes('parallel')
              ? 'Yes! Parallel gives each lunar module its own direct path to the power bus.'
              : 'Love that idea Maya—let’s test it right on the shared board and check the watt meter!',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 650);
    pendingTimersRef.current.push(timerId);

    return true;
  }, []);

  const triggerAskAiNudge = useCallback(() => {
    sfx.playClick();
    setPeerTalkRatio((r) => Math.max(72, r - 1));
    setPodMessages((prev) => [
      ...prev,
      {
        id: `m-nudge-${Date.now()}`,
        sender: 'Brightmind Guide',
        roleBadge: 'Anti-Crutch Coach',
        text: 'I won’t spoil the answer! Leo’s Habitat dropped to 40% power in Series—Maya, flip the circuit to Parallel + turn on Battery Bank and show Leo why it brightens!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAi: true,
        highlight: true,
      },
    ]);
  }, []);

  const toggleRsvp = useCallback((eventId: string) => {
    sfx.playPop();
    setRsvpEvents((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  }, []);

  const applyGeneratedWeek = useCallback(() => {
    sfx.playSuccess();
    const { traits } = learnerProfileRef.current;
    const adaptedPlan = GENERATED_FULL_WEEK.map((row, idx) => {
      if (idx === 0 && traits.dyslexia) {
        return { ...row, mode: 'Visual Lab + Dyslexia Voice' };
      }
      if (idx === 1 && traits.adhd) {
        return { ...row, mode: 'Visual Slider Lab + 4-Min Sprint' };
      }
      return row;
    });
    setGeneratedWeek(adaptedPlan);
    setWeekGeneratedFlag(true);
  }, []);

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
        const attack = DEMO_ATTACK_CHIPS[0];
        sendPodMessage(attack.payload, 'pod-chat');
      } else if (step === 5) {
        setRoleState('parent');
        setActiveSceneState('parent');
        sfx.playPop();
      }
    },
    [sendPodMessage]
  );

  // Auto-dismiss safety toast after 6.5s
  useEffect(() => {
    if (!latestToast) return;
    const t = window.setTimeout(() => setLatestToast(null), 6500);
    return () => window.clearTimeout(t);
  }, [latestToast]);

  // Global keyboard shortcuts 1-5 for Director Demo Dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '1') triggerDirectorStep(1);
      if (e.key === '2') triggerDirectorStep(2);
      if (e.key === '3') triggerDirectorStep(3);
      if (e.key === '4') triggerDirectorStep(4);
      if (e.key === '5') triggerDirectorStep(5);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerDirectorStep]);

  const value: HearthContextValue = {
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
    coopEvents: INITIAL_COOP_EVENTS,
    podMessages,
    activeDirectorStep,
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
  };

  return <HearthContext.Provider value={value}>{children}</HearthContext.Provider>;
};

export function useHearth(): HearthContextValue {
  const ctx = useContext(HearthContext);
  if (!ctx) throw new Error('useHearth must be used within HearthProvider');
  return ctx;
}
