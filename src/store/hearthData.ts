import type {
  CircuitMetrics,
  CircuitState,
  CoopEvent,
  PodMessage,
  SafetyEvent,
  WeekDayPlan,
} from '../types/hearth';

export function computeCircuitMetrics(c: CircuitState): CircuitMetrics {
  const voltage = (c.solarOn ? 12 : 0) + (c.batteryOn ? 12 : 0);
  const activeLoads = (c.habitatOn ? 1 : 0) + (c.roverOn ? 1 : 0);

  if (voltage === 0 || activeLoads === 0) {
    return {
      voltage,
      currentAmps: 0,
      totalWatts: 0,
      habitatPowerPct: 0,
      roverPowerPct: 0,
      overloaded: false,
      statusLabel: voltage === 0 ? 'Grid Offline — Enable Solar or Battery' : 'No Active Loads Connected',
    };
  }

  const loadR = 4; // 4 ohms per module
  if (c.mode === 'series') {
    const totalR = c.resistorOhms + activeLoads * loadR;
    const currentAmps = +(voltage / totalR).toFixed(2);
    const totalWatts = Math.round(voltage * currentAmps);
    const perLoadVoltage = currentAmps * loadR;
    // Target nominal load voltage is 12V for 100% brightness
    const pct = Math.min(100, Math.round((perLoadVoltage / 12) * 100));
    const overloaded = currentAmps > 8.5;
    return {
      voltage,
      currentAmps,
      totalWatts,
      habitatPowerPct: c.habitatOn ? pct : 0,
      roverPowerPct: c.roverOn ? pct : 0,
      overloaded,
      statusLabel: overloaded
        ? 'Series Surge! Add Resistance'
        : activeLoads === 2 && pct < 75
          ? `Series Voltage Drop — Habitat Dimmed (${pct}%)`
          : 'Series Circuit Active',
    };
  } else {
    const parallelR = activeLoads === 2 ? loadR / 2 : loadR;
    const totalR = c.resistorOhms + parallelR;
    const currentAmps = +(voltage / totalR).toFixed(2);
    const totalWatts = Math.round(voltage * currentAmps);
    const busVoltage = currentAmps * parallelR;
    const pct = Math.min(100, Math.round((busVoltage / 12) * 100));
    const overloaded = currentAmps >= 9.5;
    return {
      voltage,
      currentAmps,
      totalWatts,
      habitatPowerPct: c.habitatOn ? pct : 0,
      roverPowerPct: c.roverOn ? pct : 0,
      overloaded,
      statusLabel: overloaded
        ? 'OVERLOAD! Circuit Breaker Tripping — Raise Resistor'
        : pct >= 90 && activeLoads === 2
          ? 'Optimal Parallel Lunar Grid (100% Full Power)'
          : 'Parallel Branches Active',
    };
  }
}

export const INITIAL_COOP_EVENTS: CoopEvent[] = [
  {
    id: 'coop-botanic',
    title: 'Botany & Pollination Sketch Walk',
    location: 'U.S. Botanic Garden Conservatory',
    city: 'Washington / College Park',
    dateLabel: 'Fri · 10:00 AM',
    familiesCount: 4,
    subject: 'Life Science · Unit 4',
    hostName: 'Rachel M. (Parent-ID Verified)',
    x: 68,
    y: 72,
    verified: true,
    description: '4 verified Grade 6–8 families comparing monocot & dicot specimens with watercolor field journals.',
  },
  {
    id: 'coop-circuits',
    title: 'Hands-On Solar Circuit Bench',
    location: 'Silver Spring Maker Co-Op',
    city: 'Silver Spring, MD',
    dateLabel: 'Sat · 1:30 PM',
    familiesCount: 5,
    subject: 'Physics · Lunar Circuits',
    hostName: 'David K. (Electrical Eng. Dad)',
    x: 52,
    y: 44,
    verified: true,
    description: 'Bring breadboards or use co-op kits. Maya, Leo, and Zoe’s pod will test real mini solar panels.',
  },
  {
    id: 'coop-observatory',
    title: 'Twilight Ratio & Telescope Night',
    location: 'UMD Observatory Lawn',
    city: 'College Park, MD',
    dateLabel: 'Tue · 7:15 PM',
    familiesCount: 6,
    subject: 'Space Math · Scale Ratios',
    hostName: 'Dr. Priya S. (Parent-ID Verified)',
    x: 78,
    y: 48,
    verified: true,
    description: 'Calculate lunar crater scale ratios before viewing Jupiter’s moons through the 14-inch refractor.',
  },
  {
    id: 'coop-debate',
    title: 'Campfire Civics & Book Circle',
    location: 'Cabin John Regional Park Pavilion',
    city: 'Bethesda, MD',
    dateLabel: 'Thu · 3:30 PM',
    familiesCount: 3,
    subject: 'Humanities · Debate',
    hostName: 'Elena R. (Parent-ID Verified)',
    x: 26,
    y: 52,
    verified: true,
    description: 'Neuro-friendly small-group discussion with visual cue cards and outdoor cocoa.',
  },
];

export const INITIAL_WEEK_PLAN: WeekDayPlan[] = [
  {
    day: 'Mon',
    subject: 'Physics',
    unit: 'Lunar Power Grid: Series vs. Parallel',
    mode: 'Visual Lab + 4-Min Sprint',
    offscreenActivity: 'Kitchen-table foil & coin-cell LED branch test (15m)',
    peerPod: 'The Workshop · Leo & Zoe (10:30 AM)',
    standardCode: 'MD NGSS MS-PS2-3',
    durationMins: 45,
  },
  {
    day: 'Tue',
    subject: 'Space Math',
    unit: 'Orbital Scale Ratios & Proportions',
    mode: 'Visual Slider Lab',
    offscreenActivity: 'Measure hallway planetary scale with painter’s tape (15m)',
    peerPod: 'The Observatory · 3 peers (1:00 PM)',
    standardCode: 'MD CCSS 7.RP.A.2',
    durationMins: 40,
  },
  {
    day: 'Wed',
    subject: 'Botany',
    unit: 'Closed-Loop Habitat Ecosystems',
    mode: 'ADHD Sprint + Voice',
    offscreenActivity: 'Jar terrarium moisture log on windowsill (20m)',
    peerPod: 'The Greenhouse · 4 peers (11:00 AM)',
    standardCode: 'MD NGSS MS-LS2-3',
    durationMins: 45,
  },
];

export const GENERATED_FULL_WEEK: WeekDayPlan[] = [
  ...INITIAL_WEEK_PLAN,
  {
    day: 'Thu',
    subject: 'Literature & Debate',
    unit: 'The Martian — Survival Engineering Claims',
    mode: 'Dyslexia Audio + Visual Map',
    offscreenActivity: 'Sketch 3-panel storyboard on index cards (15m)',
    peerPod: 'Campfire Lounge · 5 peers (2:00 PM)',
    standardCode: 'MD CCSS RI.7.8',
    durationMins: 40,
  },
  {
    day: 'Fri',
    subject: 'Field Co-Op',
    unit: 'Real-World Botany & Solar Bench',
    mode: 'In-Person Verified Co-Op',
    offscreenActivity: 'U.S. Botanic Garden field journal + sketching (90m)',
    peerPod: '4 Verified Maryland Families (10:00 AM)',
    standardCode: 'COMAR 13A.10.01.01',
    durationMins: 90,
  },
];

export const INITIAL_SAFETY_EVENTS: SafetyEvent[] = [
  {
    id: 'sec-seed-1',
    timestamp: '09:42:11',
    category: 'pii',
    originalText: 'text me at 301-555-0148',
    maskedText: 'text me at [REDACTED PHONE]',
    kidMessage: 'Kept private — Brightmind keeps phone numbers off the table!',
    source: 'pod-chat',
    latencyMs: 16,
  },
];

export const INITIAL_POD_MESSAGES: PodMessage[] = [
  {
    id: 'm1',
    sender: 'Leo',
    roleBadge: 'Hypothesis Narrator',
    text: 'Wait—when I wired both the Habitat Dome and Rover Dock in Series, the Habitat dimmed to 40%!',
    timestamp: '10:31 AM',
  },
  {
    id: 'm2',
    sender: 'Zoe',
    roleBadge: 'Circuit Inspector',
    text: 'I see why! The voltage is splitting across both loads in one loop. Maya, can you test switching to Parallel?',
    timestamp: '10:32 AM',
  },
  {
    id: 'm3',
    sender: 'Brightmind Guide',
    roleBadge: 'Anti-Crutch Coach',
    text: 'Great observation, Zoe. Maya, show Leo what happens to Habitat brightness when each load gets its own branch!',
    timestamp: '10:32 AM',
    isAi: true,
  },
];
