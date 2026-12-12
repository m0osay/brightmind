import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, FileText, MapPin, ShieldCheck, Users } from 'lucide-react';
import {useHearth} from '../store/demoSession';
import {evidence,titles,week} from '../store/missions';
import {Art,Avatar} from './Shared';
import {AgentOrchestrator} from './parent/AgentOrchestrator';
import {LocalCoopMap} from './parent/LocalCoopMap';

const preferences=[
  ['visual','Visual learning','Start with the interactive circuit lab.'],
  ['adhd','Focus sprints','Break lessons into four-minute activities.'],
  ['dyslexia','Reading support','Open the circuit reader first and space out lesson text.'],
  ['kinesthetic','Hands-on projects','Include activities away from the screen.'],
] as const;
export function ParentDashboard(){
  const {parentTab:tab,setParentTab,completed,openLesson,setModal,learnerProfile,toggleTrait,peerTalkRatio,peerMessages,aiHints,bookings,safetyEvents,sprint,dirty,weekGeneratedFlag}=useHearth();
  const remaining=week.find(id=>!completed.includes(id));
  return <div className="wrap">
    <div className="page-heading"><div><p className="overline">Parent view · Grade 7</p><h1>Maya’s week</h1></div>
      <div className="flex flex-wrap gap-2"><button className="secondary" onClick={()=>setModal('safety')}><ShieldCheck size={17}/>Safety log ({safetyEvents.length})</button>
      <button className="primary" onClick={()=>setModal('portfolio')}><FileText size={17}/>View portfolio</button></div></div>
    <nav aria-label="Parent sections" className="tabs">{['Overview','Weekly plan','Meetups'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setParentTab(t)}>{t}{t==='Weekly plan' && dirty?' •':''}</button>)}</nav>
    {tab==='Overview' && <>
      <div className="parent-grid">
        <section className="panel">
          <div className="line"><h2>Learning progress</h2><Avatar name="Maya" size={44}/></div>
          <p className="mt-4"><strong>{completed.length} of 5</strong> activities complete</p>
          <div className="track my-4">{week.map(id=><i key={id} data-done={completed.includes(id)}/>)}</div>
          {completed.map(id=><div key={id} className="mb-3 flex items-center gap-2 text-sm"><CheckCircle2 className="shrink-0 text-[#326447]" size={17}/>{evidence[id]}</div>)}
          {sprint.length>0&&<p className="mb-3 text-sm">Focus sprint · {sprint.length} of 3 steps checked</p>}
          {remaining?<button className="text-link" onClick={()=>openLesson(remaining)}>Up next · {titles[remaining]} <ArrowRight size={16}/></button>:<button className="text-link" onClick={()=>setModal('portfolio')}>Review the finished week <ArrowRight size={16}/></button>}
        </section>
        <section className="panel"><div className="line"><h2>Study table activity</h2><Users size={22}/></div>
          <p className="my-4"><strong className="font-editorial text-4xl text-[#285e44]">{peerTalkRatio}%</strong> of messages are from learners</p>
          <div className="mb-3 h-2 overflow-hidden rounded-lg bg-[#efb35a]"><div className="h-full bg-[#396e50]" style={{width:peerTalkRatio+'%'}}/></div>
          <div className="line text-sm"><span>{peerMessages} learner messages</span><span>{aiHints} guide hints</span></div>
        </section>
      </div>
      <div className="parent-grid mt-5"><section className="panel">
        <div className="line"><h2>How Maya learns</h2><BookOpen size={20}/></div>
        <p className="mt-2 text-sm text-[#53665c]">Try a preference now, then update the weekly plan.</p>
        {preferences.map(([key,title,detail])=><button role="switch" key={key} aria-checked={learnerProfile.traits[key]} onClick={()=>toggleTrait(key)} className="pref">
          <span><strong>{title}</strong><small>{detail}</small></span><span className="switch"><i/></span>
        </button>)}
        <button className="primary mt-4" onClick={()=>setParentTab('Weekly plan')}><CalendarDays size={17}/>{dirty?'Review changes':weekGeneratedFlag?'Review weekly plan':'Plan this week'}</button>
      </section>
      <div className="grid content-start gap-5"><section className="panel"><div className="line"><h2>Family outings</h2><MapPin size={20}/></div>
        {bookings.length?bookings.map(e=><p className="my-4 text-sm" key={e.id}><strong>{e.title}</strong><br/>{e.dateLabel} · {e.city}</p>):<p className="my-4">No outings selected yet.</p>}
        <button className="text-link" onClick={()=>setParentTab('Meetups')}>Manage meetups <ArrowRight size={16}/></button></section>
        <section className="panel"><h2>Portfolio preview</h2><div className="my-4 flex gap-2">{week.map(id=><Art key={id} id={id} className={'min-w-0 flex-1 rounded-lg '+(completed.includes(id)?'':'opacity-40')}/>)}</div>
          <button className="text-link" onClick={()=>setModal('portfolio')}>See Maya’s work <ArrowRight size={16}/></button></section></div>
      </div></>}
    {tab==='Weekly plan'&&<AgentOrchestrator/>}
    {tab==='Meetups'&&<LocalCoopMap/>}
  </div>
}
