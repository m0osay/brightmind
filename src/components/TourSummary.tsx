import { ArrowRight, RotateCcw, X } from 'lucide-react';
import {useHearth} from '../store/demoSession';
import {Avatar,Art} from './Shared';
import {titles,week} from '../store/missions';

export function TourSummary(){
  const {modal,setModal,completed,messages,bookings,navigate,openLesson}=useHearth();
  if(modal!=='recap')return null;
  const count=messages.filter(m=>m.isMine).length;
  return <div className="fixed inset-0 grid place-items-center bg-[#132c24]/60 p-4" onClick={()=>setModal(null)}>
    <section className="panel max-h-[92dvh] w-full max-w-xl overflow-auto" onClick={e=>e.stopPropagation()}>
      <div className="line mb-5"><Avatar name="Maya" size={60}/><button className="circle" aria-label="Close recap" onClick={()=>setModal(null)}><X size={16}/></button></div>
      <p className="overline">Maya’s week · Tour recap</p>
      <h2>{completed.length===5?'All five adventures complete!':'A week of learning together'}</h2>
      <div className="my-5 flex gap-2">{week.map(id=><button key={id} onClick={()=>openLesson(id)} className="min-w-0 flex-1" aria-label={'Open '+titles[id]} title={titles[id]}><Art id={id} className="w-full rounded-lg"/></button>)}</div>
      <p className="text-sm leading-6">Maya finished {completed.length} of 5 activities and shared {count} {count===1?'idea':'ideas'} at her study tables. Her family has {bookings.length} {bookings.length===1?'outing':'outings'} planned.</p>
      <div className="line mt-5"><button className="primary" onClick={()=>setModal('portfolio')}>See the portfolio <ArrowRight size={16}/></button><button className="secondary" onClick={()=>navigate(1)}>Keep exploring</button></div>
      <div className="line mt-5 border-t border-[#dedfd4] pt-3"><a className="text-link" href="?demo"><RotateCcw size={14}/>Restart tour</a><a className="text-link" href="?">Return home</a></div>
    </section>
  </div>
}
