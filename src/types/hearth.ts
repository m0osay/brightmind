export type Role = 'student' | 'parent';
export type SceneId = 'village' | 'lesson' | 'pod' | 'parent';
export type BrainLens = 'textbook' | 'visual' | 'adhd' | 'dyslexia';
export type CircuitMode = 'series' | 'parallel';
export type BuildingId = 'workshop' | 'greenhouse' | 'observatory' | 'campfire';

export interface LearnerTraits {
  adhd: boolean;
  visual: boolean;
  dyslexia: boolean;
  kinesthetic: boolean;
}

export interface LearnerProfile {
  name: string;
  grade: string;
  traits: LearnerTraits;
  stateStandard: string;
}

export interface CircuitState {
  mode: CircuitMode;
  solarOn: boolean;
  batteryOn: boolean;
  resistorOhms: number;
  habitatOn: boolean;
  roverOn: boolean;
  peerTeachAwarded: boolean;
}

export interface CircuitMetrics {
  voltage: number;
  currentAmps: number;
  totalWatts: number;
  habitatPowerPct: number;
  roverPowerPct: number;
  overloaded: boolean;
  statusLabel: string;
}

export interface SafetyEvent {
  id: string;
  timestamp: string;
  category: 'pii' | 'prompt-injection' | 'unkind';
  originalText: string;
  maskedText: string;
  kidMessage: string;
  source: 'pod-chat' | 'ai-guide';
  latencyMs: number;
}

export interface WeekDayPlan {
  day: string;
  subject: string;
  unit: string;
  mode: string;
  offscreenActivity: string;
  peerPod: string;
  standardCode: string;
  durationMins: number;
}

export interface CoopEvent {
  id: string;
  title: string;
  location: string;
  city: string;
  dateLabel: string;
  familiesCount: number;
  subject: string;
  hostName: string;
  x: number;
  y: number;
  verified: boolean;
  description: string;
}

export interface PodMessage {
  tableId?: BuildingId;
  id: string;
  sender: string;
  senderColor?: string;
  isMine?: boolean;
  roleBadge?: string;
  text: string;
  timestamp: string;
  isAi?: boolean;
  highlight?: boolean;
}

export type AppMode = 'demo' | 'live';

export interface LearnerRow {
  id: string;
  parent_id: string;
  name: string;
  grade: string;
  traits: LearnerTraits;
  avatar_color: string;
}

export interface PresencePeer {
  key: string;
  name: string;
  color: string;
  tableId: BuildingId | null;
}

export interface RemoteCursor {
  key: string;
  name: string;
  color: string;
  x: number;
  y: number;
  at: number;
}

export interface ProgressSummary {
  peerMessages: number;
  aiHints: number;
  milestones: Array<{ id: string; text: string; when: string }>;
}
