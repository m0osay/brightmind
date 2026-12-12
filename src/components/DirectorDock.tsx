import {ArrowRight, ChevronLeft, ChevronDown, ChevronUp, RotateCcw} from 'lucide-react';
import {useHearth} from '../store/demoSession';
import {rooms} from '../store/missions';

export function DirectorDock(){
  const {step,setModal,triggerDirectorStep:go,collapsed,setCollapsed,mission,activeLens,activeTableId,completed}=useHearth();
  const hints=['Choose a landmark or follow Maya’s day.',mission==='journal'?'Record an observation and a question for the portfolio.':mission==='workshop'&&activeLens==='textbook'?'Switch to the visual lab to see the same idea in action.':completed.includes(mission)?'Your work is in the portfolio. Share it with the group.':'Try the activity, then bring your ideas to the table.',
    'Ask for a hint or share a discovery in the '+rooms[activeTableId]+'.','Check a sample message and open the parent log.','Review Maya’s work and customize her week.'];
  const ids=[1,2,3,4,5] as const;
  if(collapsed)return <button className="show-tour no-print" onClick={()=>setCollapsed(false)}>Show tour <ChevronUp size={16}/></button>;
  return <nav className="tour no-print" aria-label="Guided demo">
    <button title="Hide tour" aria-label="Hide tour" onClick={()=>setCollapsed(true)}><ChevronDown size={18}/></button>
    <span className="font-bold text-[#ffcc8c]">Tour {step}/5</span>
    <div className="dots">{ids.map(id=><button key={id} aria-label={'Go to step '+id} title={['Campus','Lessons','Study tables','Safety','Parent'][id-1]} aria-current={step===id?'step':undefined} onClick={()=>go(id)}/>)}</div>
    <span aria-live="polite" className="hidden min-[900px]:block">{hints[step-1]}</span>
    <a className="ml-auto" href="?demo" title="Reset demo"><RotateCcw size={15}/>Reset</a>
    <button disabled={step===1} aria-label="Previous step" onClick={()=>go(ids[step-2])}><ChevronLeft size={19}/></button>
    {step===5?<button className="advance" onClick={()=>setModal('recap')}>Finish</button>:<button className="advance" onClick={()=>go(ids[step])}>Next <ArrowRight size={16}/></button>}
  </nav>
}
