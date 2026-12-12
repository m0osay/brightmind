import {useState,useEffect,useRef} from 'react';
import {ArrowRight, CheckCircle2, Loader2, Sparkles} from 'lucide-react';
import {useHearth} from '../../store/demoSession';
import {days,week} from '../../store/missions';
import {Art} from '../Shared';

export function AgentOrchestrator(){
  const {generatedWeek,weekGeneratedFlag,applyGeneratedWeek,completed,openLesson,dirty,setParentTab,learnerProfile}=useHearth();
  const [running,setRunning]=useState(false);
  const timer=useRef(0);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  function run(){
    setRunning(true);
    timer.current=window.setTimeout(()=>{applyGeneratedWeek();setRunning(false)},900);
  }
  const t=learnerProfile.traits;
  return <section className="panel">
    <div className="line"><h2>Weekly plan</h2>
      <button className="primary" disabled={running} onClick={run}>{running?<Loader2 size={17} className="animate-spin"/>:<Sparkles size={17}/>}{running?'Planning…':dirty?'Update week':weekGeneratedFlag?'Rebuild week':'Plan this week'}</button></div>
    <p className="mt-3 text-sm text-[#516157]">{[t.visual?'Visual activities':'Guided reading',t.adhd&&'Focus sprints',t.dyslexia&&'Reading support',t.kinesthetic&&'Hands-on projects'].filter(Boolean).join(' · ')} <button className="text-link ml-2" onClick={()=>setParentTab('Overview')}>Edit preferences</button></p>
    <div role="status">{running?<p className="notice">Matching activities to Maya’s preferences…</p>:dirty?<p className="notice">Update the week to apply these changes to Maya’s campus.</p>:weekGeneratedFlag&&<p className="success"><CheckCircle2 size={18}/>Maya’s campus and portfolio now show this plan.</p>}</div>
    {generatedWeek.map((item,i)=><div className="agenda" key={item.day}>
      <Art id={week[i]} className="rounded-xl"/>
      <div><p className="overline">{days[i]} · {item.durationMins} min</p><h3>{item.unit}</h3><p>{item.mode}</p></div>
      <div><strong>{item.peerPod}</strong><p>{item.offscreenActivity}</p></div>
      <button className="text-link" onClick={()=>openLesson(week[i])}>{completed.includes(week[i])?'Review':'Open'} <ArrowRight size={16}/></button>
    </div>)}
  </section>
}
