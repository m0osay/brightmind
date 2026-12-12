import { Check, ChevronDown } from 'lucide-react';
import {useHearth} from '../store/demoSession';
import {days,rooms,subjects,titles,week,type Mission} from '../store/missions';

export function Art({id,className=''}:{id:Mission;className?:string}){
  const i=week.indexOf(id);
  return <span aria-hidden className={'art '+className} style={{backgroundPosition:(i%2?'100%':'0%')+' '+(i>1?'100%':'0%'), ...(id==='journal'?{backgroundImage:"url('/learning-together.jpg')",backgroundSize:'cover',backgroundPosition:'center'}:{})}}/>;
}
export function Avatar({name,size=34}:{name:string;size?:number}){
  const i=['Maya','Leo','Zoe','Sam'].indexOf(name);
  return <span title={name} aria-hidden className="portrait" style={{width:size,height:size,backgroundPosition:(i%2?'100%':'0%')+' '+(i>1?'100%':'0%')}}/>;
}
export function MissionMenu({table=false}:{table?:boolean}){
  const {mission,openLesson,openTable}=useHearth();
  return <label className="relative inline-flex max-w-full items-center">
    <select aria-label={table?'Switch study table':'Choose lesson'} className="max-w-full cursor-pointer appearance-none rounded-full border border-[#d8dace] bg-white py-2.5 pl-4 pr-10 text-sm font-semibold" value={mission}
      onChange={e=>{const id=e.target.value as Mission;if(table && id!=='journal')openTable(id);else openLesson(id)}}>
      {table?subjects.map(id=><option key={id} value={id}>{rooms[id]}</option>):week.map((id,i)=><option key={id} value={id}>{days[i]} · {titles[id]}</option>)}
    </select><ChevronDown className="pointer-events-none absolute right-3" size={16}/>
  </label>
}
export function WeekStrip(){
  const {campusDay,completed,openLesson,generatedWeek}=useHearth();
  return <div className="week-strip">{week.map((id,i)=>
    <button className="week-tile" key={id} onClick={()=>openLesson(id)} data-selected={campusDay===id}>
      <Art id={id} className="w-full rounded-xl"/>
      <span className="mt-3 flex items-center justify-between text-xs font-bold text-[#53685d]">{days[i]} {completed.includes(id)&&<Check size={17} aria-hidden="true"/>}</span>
      <strong className="mt-1 block text-sm">{titles[id]}</strong>
      <span className="mt-1 block text-xs text-[#58685f]">{completed.includes(id)?'Completed':generatedWeek[i].durationMins+' min'}</span>
    </button>)}</div>
}
