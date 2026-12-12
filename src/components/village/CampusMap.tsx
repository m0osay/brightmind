import { ArrowUpRight, Users } from 'lucide-react';
import { CAMPUS_BUILDINGS, type CampusBuilding } from './campusData';
import type { BuildingId } from '../../types/hearth';

const locations = {
  workshop: 'left-[23%] top-[23%]',
  greenhouse: 'left-[76%] top-[23%]',
  campfire: 'left-[23%] top-[74%]',
  observatory: 'left-[76%] top-[74%]',
};

interface MapProps {
  onSelectBuilding: (building: CampusBuilding) => void;
  onHoverBuilding: (id: BuildingId | null) => void;
  hoveredBuilding: BuildingId | null;
}

export function CampusMap({onSelectBuilding, onHoverBuilding, hoveredBuilding}: MapProps) {
  return (
    <section aria-label="Campus map" className="campus-map overflow-hidden rounded-3xl border border-[#ded9c9] bg-white shadow-sm">
      <div className="relative">
        <img src="/campus.jpg" alt="" width="1586" height="992" className="block w-full" />
        {CAMPUS_BUILDINGS.map(b => (
          <button key={b.id} aria-label={'Open ' + b.name + ' lesson'}
            className={'absolute flex h-[43%] w-[45%] -translate-1/2 items-end justify-center rounded-3xl focus-visible:outline-4 focus-visible:outline-white ' + locations[b.id]}
            onClick={() => onSelectBuilding(b)} onMouseEnter={() => onHoverBuilding(b.id)} onMouseLeave={() => onHoverBuilding(null)}>
            <span data-active={hoveredBuilding === b.id}
              className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1.5 text-[11px] font-bold shadow-lg transition data-[active=true]:-translate-y-1 data-[active=true]:bg-[#193629] data-[active=true]:text-white sm:px-4 sm:py-2 sm:text-sm">
              {b.name.replace('The ', '').replace(' Lounge', '')}<ArrowUpRight size={14} />
            </span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs font-semibold text-[#506158]">
        <span className="flex items-center gap-2 text-[#296243]"><Users size={16}/>4 places to learn</span>
        Select a landmark to start
      </div>
    </section>
  );
}
