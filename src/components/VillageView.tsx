import {useState} from 'react';
import {ArrowRight, CheckCircle2, Clock3, Users, MapPin} from 'lucide-react';
import {useHearth} from '../store/demoSession';
import {days,week,titles,topics,rooms,questions,members} from '../store/missions';
import type {BuildingId} from '../types/hearth';
import {CampusMap} from './village/CampusMap';
import {Art,Avatar,WeekStrip} from './Shared';

export function VillageView(){
  const {campusDay,setCampusDay,completed,openLesson,openTable,generatedWeek,bookings,navigate,setParentTab}=useHearth();
  const [hover,setHover]=useState<BuildingId|null>(null);
  const day=week.indexOf(campusDay);
  const current=week[day], plan=generatedWeek[day], done=completed.includes(current);
  return <div className="wrap">
    <div className="page-heading">
      <div><p className="overline">Maya’s campus · Grade 7</p><h1>Welcome back, Maya!</h1></div>
      <button className="progress-link" onClick={()=>document.getElementById('week')?.scrollIntoView({behavior:'smooth'})}>
        <span>Weekly progress <strong>{completed.length} of 5</strong></span>
        <span className="track">{week.map(key=><i key={key} data-done={completed.includes(key)}/>)}</span>
      </button>
    </div>
    <div className="campus-grid">
      <CampusMap hoveredBuilding={hover} onHoverBuilding={setHover} onSelectBuilding={b=>openLesson(b.id)}/>
      <section className="mission-panel">
        <div className="flex items-center justify-between"><h2>My week</h2><span className="flex items-center gap-1 text-xs text-white/80"><Clock3 size={14}/>{plan.durationMins} min</span></div>
        <div className="days">{week.map((key,n)=><button key={key} onClick={()=>setCampusDay(key)} aria-pressed={day===n} aria-label={days[n]}>{days[n].slice(0,3)}{completed.includes(key)&&<CheckCircle2 size={12}/>}</button>)}</div>
        <div className="mission-detail" key={current}>
          <Art id={current} className="mission-art"/>
          <div><p className="overline">{topics[current]} · {days[day]}</p><h3>{titles[current]}</h3></div>
        </div>
        <p className="text-sm leading-relaxed text-white/80">{questions[current]}</p>
        <button className="primary w-full" onClick={()=>openLesson(current)}>{done?'Review activity':current==='journal'?'Open journal':'Start lesson'} <ArrowRight size={17}/></button>
        {current!=='journal'?<button className="table-invite" onClick={()=>openTable(current)}>
          <span className="flex -space-x-2">{members[current].map(name=><Avatar key={name} name={name} size={30}/>)}</span>
          Join the {rooms[current]} <ArrowRight size={15}/></button>:<button className="table-invite" onClick={()=>{navigate(5);setParentTab('Meetups')}}><MapPin size={16}/>See family meetups</button>}
      </section>
    </div>
    <section id="week" className="mt-9"><div className="mb-4 flex items-center justify-between"><h2>Weekly adventures</h2><button className="text-link" onClick={()=>openTable('workshop')}><Users size={16}/>Workshop table</button></div><WeekStrip/></section>
    <section className="panel mt-6"><div className="line"><h2>Family outings</h2><button className="text-link" onClick={()=>{navigate(5);setParentTab('Meetups')}}>Browse meetups <ArrowRight size={16}/></button></div>
      {bookings.length?bookings.map(e=><p key={e.id} className="mt-3 flex items-center gap-2 text-sm"><MapPin size={16}/>{e.dateLabel} · {e.title}</p>):<p className="mt-3 text-sm">Choose a meetup together in the parent view.</p>}
    </section>
  </div>
}
