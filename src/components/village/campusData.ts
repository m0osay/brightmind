import type { BuildingId } from '../../types/hearth';

export interface CampusBuilding {
  id: BuildingId;
  name: string;
  subtitle: string;
  peersCount: number;
  highlightTag: string;
  neuroTags: string[];
  x: number;
  y: number;
  accent: string;
  roof: string;
  wallLeft: string;
  wallRight: string;
  actionTarget: 'lesson' | 'pod';
}

export const CAMPUS_BUILDINGS: CampusBuilding[] = [
  {
    id: 'workshop',
    name: 'The Workshop',
    subtitle: 'Physics & Lunar Circuits · Maya’s Pod',
    peersCount: 3,
    highlightTag: 'Maya’s Active Pod',
    neuroTags: ['Visual Lab', 'Hands-On', 'ADHD Sprint'],
    x: 235,
    y: 235,
    accent: '#D96B43',
    roof: '#D96B43',
    wallLeft: '#F5E7D8',
    wallRight: '#E5D0BA',
    actionTarget: 'lesson',
  },
  {
    id: 'greenhouse',
    name: 'The Greenhouse',
    subtitle: 'Botany & Closed-Loop Ecosystems',
    peersCount: 4,
    highlightTag: '4 peers active',
    neuroTags: ['Calm Pace', 'Field Sketch'],
    x: 560,
    y: 195,
    accent: '#3E7C59',
    roof: '#5EA27A',
    wallLeft: '#E6F2EA',
    wallRight: '#CEE4D6',
    actionTarget: 'pod',
  },
  {
    id: 'observatory',
    name: 'The Observatory',
    subtitle: 'Ratios & Orbital Space Math',
    peersCount: 2,
    highlightTag: '2 peers active',
    neuroTags: ['Visual Sliders', 'Dyslexia Voice'],
    x: 615,
    y: 375,
    accent: '#4F5BD5',
    roof: '#5A67DC',
    wallLeft: '#EAEBF9',
    wallRight: '#D6D9F2',
    actionTarget: 'lesson',
  },
  {
    id: 'campfire',
    name: 'The Campfire Lounge',
    subtitle: 'Book Club, Civics & Debate',
    peersCount: 5,
    highlightTag: '5 peers active',
    neuroTags: ['Voice-First', 'Cue Cards'],
    x: 265,
    y: 410,
    accent: '#E09F3E',
    roof: '#E09F3E',
    wallLeft: '#FBF0DC',
    wallRight: '#EEDAB8',
    actionTarget: 'pod',
  },
];
