import { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Lightbulb, RotateCcw, Users } from 'lucide-react';
import { useHearth } from '../../store/demoSession';
import { examples, hints, questions, rooms, titles, week } from '../../store/missions';
import { Art } from '../Shared';

const stages=['Evaporation','Condensation','Rainfall'];
const choices=['The crew packed a silver water collector.', 'The collector caught 2 liters each morning for seven days.', 'The crew hoped for a longer trip.'];

export function Activity({shared=false}:{shared?:boolean}){
  const {mission:id,distance,setDistance,cycle,setCycle,claim,setClaim,complete,completed,generatedWeek,openTable,setDrafts,learnerProfile}=useHearth();
  const [feedback,setFeedback]=useState('');
  const [help,setHelp]=useState(false);
  if(id==='journal')return <Journal/>;
  const done=completed.includes(id);
  const answer=id==='observatory'?distance===60:id==='greenhouse'?cycle.join()===stages.join():claim===1;
  const check=()=>{
    if(answer){complete(id);setFeedback('')}
    else setFeedback(id==='observatory'?(distance<60?'A little farther.':'A little closer.')+' Try multiplying 2 cm by 30.':id==='greenhouse'?'Think about the order. Water rises as vapor before it forms droplets.':'Which detail gives the crew a number they can use to plan?');
  };
  const solved=done&&answer;
  return <div className={shared?'':'activity-grid'}>
    <section className="panel">
      <div className="line"><span className="overline">{rooms[id]} challenge</span>
        <button className="text-link" onClick={()=>{setFeedback('');setHelp(false);if(id==='observatory')setDistance(25);if(id==='greenhouse')setCycle([]);if(id==='campfire')setClaim(-1)}}><RotateCcw size={15}/>Try again</button>
      </div>
      <h2 className="my-4">{questions[id]}</h2>
      {id==='observatory' && <>
        <p>The Moon is roughly 30 Earth diameters away. Move the Moon to build a scale model.</p>
        <div aria-label="Distance model, sizes exaggerated" className="orbit"><span className="earth"/><span className="orbit-line"/><span className="moon" style={{left:(10+distance*.79)+'%'}}/><strong>{distance} cm</strong></div>
        <input type="range" min="10" max="100" step="5" aria-label="Moon distance in centimeters" className="w-full accent-[#28614a]" value={distance} onChange={e=>{setDistance(+e.target.value);setFeedback('')}}/>
        <div className="line text-xs"><span>10 cm</span><span>Sizes exaggerated</span><span>100 cm</span></div>
      </>}
      {id==='greenhouse' && <>
        <p>Start with damp soil. Put the steps in order to show how water returns to the roots.</p>
        <div className="my-5 grid grid-cols-3 gap-2">{stages.map((x,n)=><button key={x} disabled={!cycle[n]} onClick={()=>{setCycle(cycle.filter((_,i)=>i!==n));setFeedback('')}} className="cycle-slot"><span>{n+1}</span>{cycle[n]??'Choose'}</button>)}</div>
        <p className="mb-3 text-xs">Select a step to add it. Tap a filled spot to remove it.</p>
        <div className="flex flex-wrap gap-2">{[stages[2],stages[0],stages[1]].map(x=><button className="secondary" key={x} disabled={cycle.includes(x)} onClick={()=>{setCycle([...cycle,x]);setFeedback('')}}>{x}</button>)}</div>
      </>}
      {id==='campfire' && <>
        <blockquote className="my-4 rounded-xl bg-[#f7f1e4] p-5 font-editorial text-lg leading-relaxed">“The crew packed a silver water collector. It caught two liters of dew each morning for a week. The crew hoped for a longer trip.”</blockquote>
        <p className="mb-3">The crew says the collector can supply a liter a day. Choose the strongest evidence.</p>
        {choices.map((x,i)=><button key={x} aria-pressed={claim===i} className="choice" onClick={()=>{setClaim(i);setFeedback('')}}>{x}</button>)}
      </>}
      <div aria-live="polite">{feedback&&<p className="notice">{feedback}</p>}{solved&&<p className="success"><CheckCircle2 size={20}/>You got it! Your result is in your portfolio.</p>}</div>
      {help&&<p className="notice">{hints[id][0]}</p>}
      <div className="line mt-5">
        {solved?<button className="primary" onClick={()=>{setDrafts(prev=>({...prev,[id]:prev[id]||examples[id]}));openTable(id);requestAnimationFrame(()=>document.getElementById('compose')?.focus())}}><Users size={17}/>Draft a table message</button>:
          <button className="primary" disabled={id==='greenhouse'?cycle.length!==3:id==='campfire'&&claim<0} onClick={check}>Check my work <ArrowRight size={16}/></button>}
        <button className="text-link" onClick={()=>setHelp(!help)}><Lightbulb size={17}/>{help?'Hide hint':'Show hint'}</button>
      </div>
    </section>
    {!shared&&<aside className="panel"><Art id={id} className="mb-5 w-full rounded-2xl"/><h2>Take it offline</h2><p className="mt-3">{generatedWeek[week.indexOf(id)].offscreenActivity}</p>
      <p className="mt-4 text-sm text-[#526457]">{learnerProfile.traits.adhd?'Try four minutes at a time, then pause to stretch.':'Take a break whenever you need one.'}</p></aside>}
  </div>
}

function Journal(){
  const {journal,setJournal,saveJournal,saved,bookings,navigate,setParentTab,setModal}=useHearth();
  const clean=!!saved.note && saved.note===journal.note&&saved.question===journal.question;
  return <div className="activity-grid"><form className="panel" onSubmit={e=>{e.preventDefault();saveJournal()}}>
    <p className="overline">Friday · Field notes</p><h2 className="my-4">{questions.journal}</h2>
    {(['note','question'] as const).map(key=><label className="mb-5 block text-sm font-bold" key={key}>{key==='note'?'I noticed…':'I wonder…'}
      <textarea className="mt-2 block w-full rounded-xl border border-[#dadcd0] bg-[#faf9f3] p-4 font-normal" maxLength={400} rows={3} value={journal[key]} onChange={e=>setJournal({...journal,[key]:e.target.value})} required/></label>)}
    <div className="line"><button className="primary" disabled={clean||!journal.note.trim()||!journal.question.trim()}>{clean?'Saved to portfolio':'Save entry'}</button>
      {saved.note&&<button type="button" className="text-link" onClick={()=>setModal('portfolio')}><BookOpen size={16}/>View portfolio</button>}</div>
  </form><aside className="panel"><Art id="journal" className="mb-5 w-full rounded-xl"/><h2>{titles.journal}</h2><p className="mt-3">{bookings.find(e=>e.id==='coop-botanic')?'Bring your notes to Friday’s botany walk.':'Take a nature walk near home or join a family outing.'}</p>
    <button className="text-link mt-4" onClick={()=>{navigate(5);setParentTab('Meetups')}}>Family outings <ArrowRight size={15}/></button></aside></div>
}
