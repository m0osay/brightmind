import React, { useEffect, useState } from 'react';
import { Sparkles, Users, ArrowRight } from 'lucide-react';
import type { BuildingId, PresencePeer } from '../../types/hearth';
import { CAMPUS_BUILDINGS, type CampusBuilding } from './campusData';

interface PeerWalker {
  id: string;
  name: string;
  color: string;
  bubble: string;
  path: Array<{ x: number; y: number }>;
}

const WALKERS: PeerWalker[] = [
  {
    id: 'leo',
    name: 'Leo',
    color: '#4F5BD5',
    bubble: 'Wait why did bulb 2 dim?',
    path: [
      { x: 310, y: 295 },
      { x: 385, y: 315 },
      { x: 345, y: 260 },
    ],
  },
  {
    id: 'zoe',
    name: 'Zoe',
    color: '#1D8A8A',
    bubble: 'Just hit 120W in parallel!',
    path: [
      { x: 470, y: 270 },
      { x: 420, y: 335 },
      { x: 500, y: 315 },
    ],
  },
  {
    id: 'sam',
    name: 'Sam',
    color: '#3E7C59',
    bubble: 'Look at this monocot leaf!',
    path: [
      { x: 525, y: 255 },
      { x: 565, y: 285 },
      { x: 510, y: 295 },
    ],
  },
];

interface IsometricCampusProps {
  hoveredBuilding: BuildingId | null;
  onHoverBuilding: (id: BuildingId | null) => void;
  onSelectBuilding: (building: CampusBuilding) => void;
  zoomingBuilding: BuildingId | null;
  /** Live mode: real learners online (replaces the sample walkers and counts) */
  livePeers?: PresencePeer[];
}

export const IsometricCampus: React.FC<IsometricCampusProps> = ({
  hoveredBuilding,
  onHoverBuilding,
  onSelectBuilding,
  zoomingBuilding,
  livePeers,
}) => {
  const isLive = Boolean(livePeers);
  const countFor = (b: CampusBuilding) =>
    livePeers ? livePeers.filter((p) => p.tableId === b.id).length : b.peersCount;
  const walkers: PeerWalker[] = livePeers
    ? livePeers.slice(0, 6).map((p, i) => ({
        id: p.key,
        name: p.name,
        color: p.color,
        bubble: '',
        path: WALKERS[i % WALKERS.length].path.map((pt) => ({ x: pt.x + Math.floor(i / 3) * 40, y: pt.y })),
      }))
    : WALKERS;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % 3), 3200);
    return () => window.clearInterval(id);
  }, []);

  const hovered = CAMPUS_BUILDINGS.find((b) => b.id === hoveredBuilding);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#E5DEC9] bg-gradient-to-b from-[#FBEED9] via-[#F7EFE1] to-[#ECE5D5] shadow-lg shadow-[#18231E]/6">
      {/* Golden Hour Top Pill */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E09F3E]/35 bg-white/90 px-3 py-1 text-xs font-bold text-[#18231E] shadow-xs backdrop-blur-xs">
          <span className="h-2 w-2 rounded-full bg-[#3E7C59]" />
          {isLive ? `${livePeers!.length} ${livePeers!.length === 1 ? 'learner' : 'learners'} online` : '14 learners online'}
        </span>
        <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#18231E]/80 px-3 py-1 text-[11px] font-semibold text-[#FAF7F2]">
          <Sparkles className="h-3 w-3 text-[#E09F3E]" />
          Tap a building to join its table
        </span>
      </div>

      {/* Main Isometric SVG */}
      <div
        className={`transition-transform duration-500 ease-out ${
          zoomingBuilding ? 'scale-115 opacity-60' : 'scale-100 opacity-100'
        }`}
      >
        <svg viewBox="0 0 860 540" className="h-auto w-full select-none">
          <defs>
            <radialGradient id="sunGlow" cx="18%" cy="10%" r="65%">
              <stop offset="0%" stopColor="#FFE1A8" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#FBEAD0" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#F7EFE1" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="meadowGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#D7E4C9" />
              <stop offset="55%" stopColor="#C3D7B6" />
              <stop offset="100%" stopColor="#B3CBA5" />
            </linearGradient>
            <linearGradient id="cliffGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C8B79E" />
              <stop offset="100%" stopColor="#A9967D" />
            </linearGradient>
            <filter id="softShadow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#18231E" floodOpacity="0.14" />
            </filter>
          </defs>

          {/* Golden Hour Sky Wash */}
          <rect width="860" height="540" fill="url(#sunGlow)" />

          {/* Drifting Clouds */}
          <g className="animate-drift-cloud" opacity="0.72">
            <ellipse cx="155" cy="72" rx="54" ry="18" fill="#FFFFFF" />
            <ellipse cx="188" cy="66" rx="34" ry="16" fill="#FFFFFF" />
            <ellipse cx="670" cy="86" rx="64" ry="18" fill="#FFFFFF" />
            <ellipse cx="712" cy="78" rx="36" ry="15" fill="#FFFFFF" />
          </g>

          {/* Floating Isometric Campus Island Base */}
          <g filter="url(#softShadow)">
            {/* Island underside cliff */}
            <path
              d="M 85 320 L 430 505 L 785 315 L 785 342 L 430 528 L 85 347 Z"
              fill="url(#cliffGrad)"
            />
            {/* Lush meadow diamond */}
            <path
              d="M 85 320 L 435 128 L 785 315 L 430 505 Z"
              fill="url(#meadowGrad)"
              stroke="#A3BD95"
              strokeWidth="2"
            />
          </g>

          {/* Warm Sandstone Walkways connecting all 4 buildings */}
          <g fill="none" stroke="#F4E8D2" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 245 270 Q 410 310 560 230" />
            <path d="M 275 405 Q 425 325 600 375" />
            <path d="M 425 312 L 425 312" strokeWidth="36" stroke="#F6ECD9" />
          </g>
          <g fill="none" stroke="#E2D3B8" strokeWidth="2" strokeDasharray="5 7" strokeLinecap="round">
            <path d="M 245 270 Q 410 310 560 230" />
            <path d="M 275 405 Q 425 325 600 375" />
          </g>

          {/* Central Campus Hearth Plaza */}
          <g transform="translate(425, 315)">
            <ellipse cx="0" cy="4" rx="34" ry="19" fill="#E6D7BC" />
            <ellipse cx="0" cy="0" rx="28" ry="15" fill="#FAF2E4" stroke="#D96B43" strokeWidth="1.5" />
            <circle cx="0" cy="-2" r="5" fill="#D96B43" />
            <circle cx="0" cy="-2" r="10" fill="#E09F3E" opacity="0.25" className="animate-pulse" />
          </g>

          {/* Decorative Stylized Trees */}
          {[
            { x: 165, y: 315, s: 1 },
            { x: 380, y: 175, s: 0.9 },
            { x: 705, y: 295, s: 1.05 },
            { x: 455, y: 450, s: 0.95 },
            { x: 195, y: 365, s: 0.8 },
          ].map((tree, i) => (
            <g key={i} transform={`translate(${tree.x}, ${tree.y}) scale(${tree.s})`}>
              <ellipse cx="0" cy="14" rx="14" ry="7" fill="#18231E" opacity="0.12" />
              <rect x="-3" y="-4" width="6" height="17" rx="2" fill="#8C6D51" />
              <circle cx="0" cy="-14" r="15" fill="#4B8B66" />
              <circle cx="-7" cy="-9" r="11" fill="#3E7C59" />
              <circle cx="7" cy="-10" r="10" fill="#63A37D" />
            </g>
          ))}

          {/* 4 Interactive 2.5D Buildings */}
          {CAMPUS_BUILDINGS.map((b) => {
            const isHovered = hoveredBuilding === b.id;
            const isWorkshop = b.id === 'workshop';
            return (
              <g
                key={b.id}
                transform={`translate(${b.x}, ${b.y}) ${isHovered ? 'translate(0, -6)' : ''}`}
                className="cursor-pointer transition-transform duration-300"
                onMouseEnter={() => onHoverBuilding(b.id)}
                onMouseLeave={() => onHoverBuilding(null)}
                onClick={() => onSelectBuilding(b)}
              >
                {/* Ground shadow */}
                <ellipse
                  cx="0"
                  cy="44"
                  rx={isHovered ? 68 : 62}
                  ry={isHovered ? 32 : 28}
                  fill="#18231E"
                  opacity={isHovered ? 0.18 : 0.11}
                />

                {/* Active pulse ring for the Workshop */}
                {isWorkshop && (
                  <ellipse
                    cx="0"
                    cy="40"
                    rx="72"
                    ry="34"
                    fill="none"
                    stroke="#D96B43"
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                    opacity="0.75"
                  />
                )}

                {/* Isometric Walls */}
                <polygon points="-50,8 0,34 0,-18 -50,-42" fill={b.wallLeft} stroke="#18231E" strokeOpacity="0.14" />
                <polygon points="0,34 50,8 50,-42 0,-18" fill={b.wallRight} stroke="#18231E" strokeOpacity="0.14" />

                {/* Building-Specific Roofs */}
                {b.id === 'observatory' ? (
                  <g>
                    <path d="M -42,-36 C -42,-78 42,-78 42,-36 Z" fill={b.roof} stroke="#18231E" strokeOpacity="0.15" />
                    <path d="M -8,-72 L 10,-40" stroke="#FAF7F2" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
                    <circle cx="14" cy="-58" r="6" fill="#FAF7F2" stroke="#18231E" strokeOpacity="0.2" />
                  </g>
                ) : b.id === 'greenhouse' ? (
                  <g>
                    <polygon points="-54,-38 0,-68 54,-38 0,-12" fill="#8CD0A7" fillOpacity="0.82" stroke="#3E7C59" strokeWidth="1.5" />
                    <line x1="-26" y1="-53" x2="26" y2="-25" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.65" />
                    <line x1="26" y1="-53" x2="-26" y2="-25" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.65" />
                  </g>
                ) : (
                  <polygon points="-56,-38 0,-70 56,-38 0,-10" fill={b.roof} stroke="#18231E" strokeOpacity="0.16" />
                )}

                {/* Warm Lit Windows */}
                <rect x="-34" y="-14" width="14" height="16" rx="2" fill="#FFF4D1" stroke="#D96B43" strokeOpacity="0.35" transform="skewY(25)" />
                <rect x="18" y="-2" width="14" height="16" rx="2" fill="#FFF4D1" stroke="#D96B43" strokeOpacity="0.35" transform="skewY(-25)" />

                {/* Floating Nameplate */}
                <g transform="translate(0, -84)">
                  <rect
                    x="-68"
                    y="-18"
                    width="136"
                    height="32"
                    rx="11"
                    fill={isHovered || isWorkshop ? '#18231E' : '#FFFFFF'}
                    stroke={b.accent}
                    strokeWidth={isHovered || isWorkshop ? 2 : 1.2}
                  />
                  <text
                    x="0"
                    y="-3"
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill={isHovered || isWorkshop ? '#FAF7F2' : '#18231E'}
                  >
                    {b.name}
                  </text>
                  <text
                    x="0"
                    y="9"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="600"
                    fill={isHovered || isWorkshop ? '#E09F3E' : '#5A6660'}
                  >
                    {countFor(b)} at table · {isWorkshop ? 'Lesson →' : 'Join →'}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Animated Verified Peer Avatars + Speech Bubbles */}
          {walkers.map((w) => {
            const pos = w.path[tick % w.path.length];
            const bubbleWidth = Math.max(148, w.bubble.length * 6.2 + 24);
            return (
              <g
                key={w.id}
                style={{
                  transform: `translate(${pos.x}px, ${pos.y}px)`,
                  transition: 'transform 2.8s cubic-bezier(0.45, 0, 0.55, 1)',
                }}
              >
                <ellipse cx="0" cy="11" rx="9" ry="4.5" fill="#18231E" opacity="0.18" />
                <circle cx="0" cy="0" r="10" fill={w.color} stroke="#FFFFFF" strokeWidth="2.5" />
                <text x="0" y="3.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#FFFFFF">
                  {w.name[0]}
                </text>
                {/* Floating speech bubble */}
                {w.bubble && <g transform="translate(12, -26)">
                  <rect x="0" y="0" width={bubbleWidth} height="22" rx="11" fill="#FFFFFF" stroke="#E5DEC9" strokeWidth="1" />
                  <text x="10" y="14" fontSize="9.5" fontWeight="600" fill="#18231E">
                    “{w.bubble}”
                  </text>
                </g>}
              </g>
            );
          })}

          {/* Subtle Golden Fireflies */}
          {[
            { cx: 335, cy: 205 },
            { cx: 495, cy: 365 },
            { cx: 385, cy: 405 },
            { cx: 655, cy: 255 },
          ].map((f, idx) => (
            <circle
              key={idx}
              cx={f.cx}
              cy={f.cy}
              r="3"
              fill="#F3B84E"
              className="animate-float-slow"
              opacity="0.85"
            />
          ))}
        </svg>
      </div>

      {/* Hover Detail Floating Card */}
      {hovered && (
        <div className="pointer-events-none absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 rounded-2xl border border-[#E5DEC9] bg-white/95 p-3.5 shadow-xl backdrop-blur-md animate-toast-in">
          <div className="flex items-center justify-between">
            <span className="font-editorial text-base font-bold text-[#18231E]">{hovered.name}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#3E7C59]/12 px-2 py-0.5 text-[11px] font-bold text-[#2B5D41]">
              <Users className="h-3 w-3" />
              {countFor(hovered)} at table
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#5A6660]">{hovered.subtitle}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {hovered.neuroTags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[#F1ECE3] px-2 py-0.5 text-[10px] font-semibold text-[#18231E]"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-2.5 flex items-center gap-1 text-xs font-bold text-[#D96B43]">
            Click building to join
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </div>
      )}
    </div>
  );
};
