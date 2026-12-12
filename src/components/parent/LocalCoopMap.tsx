import React, { useState } from 'react';
import { MapPin, Check, Calendar, ShieldCheck, Users } from 'lucide-react';
import { useHearth } from '../../store/demoSession';

export const LocalCoopMap: React.FC = () => {
  const { coopEvents, rsvpEvents, toggleRsvp } = useHearth();
  const [selectedId, setSelectedId] = useState<string>(coopEvents[0].id);

  const selected = coopEvents.find((e) => e.id === selectedId) ?? coopEvents[0];
  const isRsvped = rsvpEvents.includes(selected.id);

  return (
    <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#3E7C59]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#2B5D41]">
            <MapPin className="h-3 w-3" />
            Local co-ops
          </span>
          <h2 className="mt-1 font-editorial text-xl font-bold text-[#18231E]">
            Meet families in person
          </h2>
        </div>
        <span className="rounded-full border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-1 text-xs font-bold text-[#18231E]">
          {rsvpEvents.length} going
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">{coopEvents.map(e=><button className="secondary" aria-pressed={e.id===selected.id} key={e.id} onClick={()=>setSelectedId(e.id)}>{e.dateLabel} · {e.title.split(' ')[0]}</button>)}</div>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Stylized Interactive SVG Map of Bethesda / Silver Spring / College Park / DC */}
        <div className="relative overflow-hidden rounded-2xl border border-[#E5DEC9] bg-[#EEF3EA] lg:col-span-7">
          <svg viewBox="0 0 500 300" className="h-auto w-full select-none">
            {/* Soft Map Terrain & Potomac River */}
            <rect width="500" height="300" fill="#EDF2E8" />
            <path
              d="M 10 230 Q 120 190 210 245 T 490 270"
              fill="none"
              stroke="#B7D4E3"
              strokeWidth="22"
              strokeLinecap="round"
            />
            {/* Beltway I-495 Arc */}
            <ellipse
              cx="265"
              cy="170"
              rx="165"
              ry="105"
              fill="none"
              stroke="#D9CEB8"
              strokeWidth="6"
              strokeDasharray="10 6"
            />
            {/* Secondary roads */}
            <path d="M 120 40 L 340 240" stroke="#E2DAC8" strokeWidth="3" />
            <path d="M 265 25 L 265 275" stroke="#E2DAC8" strokeWidth="3" />

            {/* Region Labels */}
            <text x="85" y="132" fontSize="11" fontWeight="700" fill="#6F7D75">
              BETHESDA
            </text>
            <text x="225" y="102" fontSize="11" fontWeight="700" fill="#6F7D75">
              SILVER SPRING
            </text>
            <text x="352" y="122" fontSize="11" fontWeight="700" fill="#6F7D75">
              COLLEGE PARK
            </text>
            <text x="305" y="238" fontSize="11" fontWeight="700" fill="#6F7D75">
              WASHINGTON, DC
            </text>

            {/* Clickable Meetup Pins */}
            {coopEvents.map((ev) => {
              const cx = (ev.x / 100) * 500;
              const cy = (ev.y / 100) * 300;
              const isSelected = ev.id === selected.id;
              const joined = rsvpEvents.includes(ev.id);
              return (
                <g
                  key={ev.id} tabIndex={0} role="button" aria-label={ev.title} aria-pressed={isSelected}
                  onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelectedId(ev.id)}}}
                  transform={`translate(${cx}, ${cy})`}
                  className="cursor-pointer"
                  onClick={() => setSelectedId(ev.id)}
                >
                  {isSelected && (
                    <circle
                      cx="0"
                      cy="0"
                      r="22"
                      fill={joined ? '#3E7C59' : '#D96B43'}
                      opacity="0.22"
                    />
                  )}
                  <circle
                    cx="0"
                    cy="0"
                    r={isSelected ? 12 : 9.5}
                    fill={joined ? '#3E7C59' : '#D96B43'}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    {ev.familiesCount + Number(joined)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Meetup Detail & 1-Click RSVP Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#FAF7F2] p-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#D96B43] border border-[#E5DEC9]">
                {selected.subject}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3E7C59]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Parent host
              </span>
            </div>

            <h3 className="mt-2.5 font-editorial text-lg font-bold text-[#18231E]">
              {selected.title}
            </h3>
            <p className="mt-1 text-xs font-semibold text-[#5A6660]">
              {selected.location} · {selected.city}
            </p>

            <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-[#18231E]">
              <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 border border-[#E5DEC9]">
                <Calendar className="h-3.5 w-3.5 text-[#D96B43]" />
                {selected.dateLabel}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 border border-[#E5DEC9]">
                <Users className="h-3.5 w-3.5 text-[#3E7C59]" />
                {selected.familiesCount + (isRsvped ? 1 : 0)} families going
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#5A6660]">{selected.description}</p>
            <p className="mt-2 text-[11px] font-semibold text-[#18231E]">Host: {selected.hostName}</p>
          </div>

          <button
            onClick={() => toggleRsvp(selected.id)}
            className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition active:scale-[0.98] ${
              isRsvped
                ? 'bg-[#3E7C59] text-white'
                : 'bg-[#18231E] text-white hover:bg-[#2A3B34]'
            }`}
          >
            {isRsvped ? (
              <>
                <Check className="h-4 w-4" />
                You’re going · Cancel
              </>
            ) : (
              'RSVP for our family'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
