import type { LearnerTraits, WeekDayPlan } from '../types/hearth';

interface UnitTemplate {
  day: string;
  subject: string;
  unit: string;
  table: string;
  time: string;
  offscreen: { kinesthetic: string; default: string };
  standardCode: string;
  durationMins: number;
}

const UNITS: UnitTemplate[] = [
  {
    day: 'Mon',
    subject: 'Physics',
    unit: 'Lunar Power Grid: Series vs. Parallel',
    table: 'The Workshop',
    time: '10:30 AM',
    offscreen: {
      kinesthetic: 'Foil and coin-cell LED branch test at the kitchen table (15m)',
      default: 'Find three parallel circuits around the house and sketch one (15m)',
    },
    standardCode: 'NGSS MS-PS2-3',
    durationMins: 45,
  },
  {
    day: 'Tue',
    subject: 'Space Math',
    unit: 'Orbital Scale Ratios & Proportions',
    table: 'The Observatory',
    time: '1:00 PM',
    offscreen: {
      kinesthetic: 'Measure a hallway solar system with painter’s tape (15m)',
      default: 'Scale-drawing of Earth and Moon on graph paper (15m)',
    },
    standardCode: 'CCSS 7.RP.A.2',
    durationMins: 40,
  },
  {
    day: 'Wed',
    subject: 'Botany',
    unit: 'Closed-Loop Habitat Ecosystems',
    table: 'The Greenhouse',
    time: '11:00 AM',
    offscreen: {
      kinesthetic: 'Build a jar terrarium and start a moisture log (20m)',
      default: 'Observe a houseplant for 10 minutes and note what changes (15m)',
    },
    standardCode: 'NGSS MS-LS2-3',
    durationMins: 45,
  },
  {
    day: 'Thu',
    subject: 'Reading & Debate',
    unit: 'Survival Engineering Claims in The Martian',
    table: 'The Campfire Lounge',
    time: '2:00 PM',
    offscreen: {
      kinesthetic: 'Act out one scene and storyboard it on index cards (15m)',
      default: 'Three-panel storyboard on index cards (15m)',
    },
    standardCode: 'CCSS RI.7.8',
    durationMins: 40,
  },
  {
    day: 'Fri',
    subject: 'Field Co-Op',
    unit: 'Real-World Botany & Solar Bench',
    table: 'Local co-op meetup',
    time: '10:00 AM',
    offscreen: {
      kinesthetic: 'Field journal and sketching at a local meetup (90m)',
      default: 'Field journal and sketching at a local meetup (90m)',
    },
    standardCode: 'COMAR 13A.10.01.01',
    durationMins: 90,
  },
];

function lensFor(traits: LearnerTraits, idx: number): string {
  const parts: string[] = [];
  if (traits.visual) parts.push(idx === 3 ? 'Visual Map' : 'Visual Lab');
  if (traits.adhd) parts.push('4-Min Sprints');
  if (traits.dyslexia) parts.push('Read-Aloud');
  if (parts.length === 0) parts.push('Guided Reading');
  return parts.join(' + ');
}

/** Builds a week plan shaped by the learner's traits. (Rule-based until the Claude planner is connected.) */
export function planWeek(traits: LearnerTraits): WeekDayPlan[] {
  return UNITS.map((u, idx) => ({
    day: u.day,
    subject: u.subject,
    unit: u.unit,
    mode: u.day === 'Fri' ? 'In-person co-op' : lensFor(traits, idx),
    offscreenActivity: traits.kinesthetic ? u.offscreen.kinesthetic : u.offscreen.default,
    peerPod: `${u.table} · ${u.time}`,
    standardCode: u.standardCode,
    durationMins: traits.adhd && u.durationMins > 40 ? u.durationMins - 5 : u.durationMins,
  }));
}
