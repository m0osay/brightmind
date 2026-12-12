import {Printer,X} from 'lucide-react';
import {useHearth} from '../../store/demoSession';
import {titles,week} from '../../store/missions';
import {Art} from '../Shared';

export function PortfolioModal(){
  const {portfolioModalOpen,setModal,generatedWeek,results,bookings,saved,sprint,messages}=useHearth();
  if(!portfolioModalOpen)return null;
  const shared=messages.filter(m=>m.isMine);
  return <div className="fixed inset-0 grid place-items-center bg-[#132c24]/60 p-3 print-portfolio-backdrop" onClick={()=>setModal(null)}>
    <section className="max-h-[92dvh] w-full max-w-3xl overflow-auto rounded-3xl bg-white p-6 sm:p-9 print-portfolio-sheet" onClick={e=>e.stopPropagation()}>
      <div className="line"><p className="overline">Brightmind · Grade 7 · Sample week</p><button aria-label="Close portfolio" className="circle no-print" onClick={()=>setModal(null)}><X size={18}/></button></div>
      <h2 className="my-4">Maya’s learning portfolio</h2>
      <p className="text-sm">{results.length} of 5 complete · {generatedWeek.reduce((n,item)=>n+item.durationMins,0)} minutes planned · {shared.length} table {shared.length===1?'contribution':'contributions'}</p>
      <h3 className="mt-7 mb-3 text-xl font-semibold">Completed work</h3>
      {!results.length && <p className="notice">Maya’s first finished activity will appear here.</p>}
      {results.map(r=><div className="mb-4 flex break-inside-avoid items-start gap-4" key={r.id}><Art id={r.id} className="w-20 shrink-0 rounded-lg"/><div className="text-sm [overflow-wrap:anywhere]"><strong>{titles[r.id]}</strong><p>{r.text}</p>{r.id==='journal'&&<p className="mt-2">“{saved.note}”<br/>“{saved.question}”</p>}</div></div>)}
      {sprint.length>0&&<p className="text-sm">Focus sprint · {sprint.length}/3 steps checked</p>}
      {shared.length>0&&<><h3 className="mt-6 text-xl font-semibold">From the study tables</h3>{shared.map(m=><p key={m.id} className="mt-2 text-sm [overflow-wrap:anywhere]">{titles[m.tableId??'workshop']} · “{m.text}”</p>)}</>}
      <h3 className="mt-6 mb-2 text-xl font-semibold">Planned activities</h3>
      {generatedWeek.map((item,i)=><div key={item.day} className="flex break-inside-avoid gap-4 border-t border-[#e9e4d9] py-3 text-sm"><strong className="w-9 shrink-0">{item.day}</strong><div><strong>{titles[week[i]]} · {item.durationMins} min</strong><p>{item.offscreenActivity}</p></div></div>)}
      {bookings.length>0&&<><h3 className="mt-5 text-xl font-semibold">Family outings</h3>{bookings.map(e=><p className="mt-2 text-sm" key={e.id}>{e.dateLabel} · {e.title}</p>)}</>}
      <button className="primary mt-6 no-print" onClick={()=>window.print()}><Printer size={17}/>Print / Save as PDF</button>
    </section></div>
}
