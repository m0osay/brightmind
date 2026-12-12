import {createContext, useContext, useEffect, useRef, useState} from 'react';
import type {BrainLens, BuildingId, CircuitState, LearnerTraits, PodMessage, SafetyEvent} from '../types/hearth';
import {computeCircuitMetrics, INITIAL_COOP_EVENTS, INITIAL_POD_MESSAGES, INITIAL_SAFETY_EVENTS} from './hearthData';
import {evidence, hints, members, titles, topics, week, type Mission} from './missions';
import {planWeek} from '../lib/planWeek';
import {inspectOutboundMessage} from '../lib/sentinel';
import {sfx} from '../lib/sfx';

const original: CircuitState = {mode:'series',solarOn:true,batteryOn:false,resistorOhms:2,habitatOn:true,roverOn:true,peerTeachAwarded:false};
const startingTraits = {visual:true, dyslexia:false, adhd:true, kinesthetic:true};
const starters = {
  observatory:'I put my Moon right next to Earth, but the real gap looks much bigger. How can we scale it?',
  greenhouse:'There are tiny drops on the inside of the glass. Where did they come from?',
  campfire:'I think the crew should collect dew. Which line could we use to back that up?',
};
const replies = {
  workshop:['I’ll try that on the rover. What changed on your meter?', 'Could we keep the habitat bright if the rover shuts down?'],
  observatory:['Let’s mark each Earth diameter on a tape measure and count them.', 'What would happen if we doubled the size of our Earth?'],
  greenhouse:['I can see drops running down the glass toward the roots!', 'What would change if we took the lid off?'],
  campfire:['Let’s compare that with how much water they need each day.', 'Should they test the collector on a dry morning too?'],
};
const seed: PodMessage[] = [...INITIAL_POD_MESSAGES, ...Object.entries(starters).map(([key,text])=>({
  id:key, tableId:key as BuildingId, sender:members[key as BuildingId][0],text,timestamp:'10:31 AM'
}))];
type Step = 1|2|3|4|5;
export function useDemoState(){
  const [entry] = useState(()=>{
    const query = new URLSearchParams(location.search);
    const selected = week.find(id=>id===query.get('lesson'));
    return {step:(query.has('parent') ? 5 : selected ? 2 : 1) as Step,mission:selected??'workshop'};
  });
  const [step, setStep] = useState<Step>(entry.step);
  const [mission, setMission] = useState<Mission>(entry.mission);
  const [campusDay,setCampusDay] = useState<Mission>(entry.mission);
  const [activeLens,setActiveLens] = useState<BrainLens>('visual');
  const [frictionPreview,setFrictionPreview] = useState(false);
  const [traits,setTraits] = useState<LearnerTraits>(startingTraits);
  const [planned,setPlanned] = useState(startingTraits);
  const [weekGeneratedFlag,setGenerated] = useState(false);
  const [circuitState,setCircuit] = useState(original);
  const [completed,setCompleted] = useState<Mission[]>([]);
  const [sprint,setSprint] = useState<number[]>([]);
  const [seconds,setSeconds] = useState(240);
  const [distance,setDistance] = useState(25);
  const [cycle,setCycle] = useState<string[]>([]);
  const [claim,setClaim] = useState(-1);
  const [journal,setJournal] = useState({note:'',question:''});
  const [saved,setSaved] = useState(journal);
  const [messages,setMessages] = useState(seed);
  const [drafts,setDrafts] = useState<Partial<Record<BuildingId,string>>>({});
  const [safetyEvents,setSafety] = useState(INITIAL_SAFETY_EVENTS);
  const [latestToast,setToast] = useState<SafetyEvent|null>(null);
  const [modal,setModal] = useState<'portfolio'|'safety'|'qr'|'recap'|null>(null);
  const [rsvpEvents,setBookings] = useState(['coop-circuits']);
  const [ambientAudioOn,setAudio] = useState(false);
  const [parentTab,setParentTab] = useState('Overview');
  const [collapsed,setCollapsed] = useState(false);
  const timers = useRef<number[]>([]);
  const serial = useRef(0);
  const activeTableId = mission === 'journal' ? 'greenhouse' : mission;
  const podMessages = messages.filter(m=>(m.tableId ?? 'workshop') === activeTableId);
  const peerMessages = messages.filter(m=>!m.isAi).length;
  const aiHints = messages.length - peerMessages;
  const peerTalkRatio = Math.round(peerMessages / messages.length * 100);
  const learnerProfile = {name:'Maya', grade:'Grade 7', traits};
  const coopEvents = INITIAL_COOP_EVENTS;
  const bookings = coopEvents.filter(e=>rsvpEvents.includes(e.id));
  const generatedWeek = planWeek(planned).map((row,i)=>({...row,unit:titles[week[i]],subject:topics[week[i]],
    ...(i===4 ? {mode:'Field notes',peerPod:bookings.find(e=>e.id==='coop-botanic')?.title ?? 'Independent nature walk',offscreenActivity:'Observe a plant outdoors and record a question in your journal.',durationMins:30} : {})}));
  const complete = (id:Mission)=>{
    if(!completed.includes(id)) sfx.playSuccess();
    setCompleted(old=>old.includes(id)?old:[...old,id]);
  };
  function navigate(next:Step){
    if(next===1 && step!==1)setCampusDay(completed.includes(mission)?week.find(id=>!completed.includes(id))??mission:mission);
    if(step===1 && (next===2||next===3))setMission(campusDay==='journal'&&next===3?'greenhouse':campusDay);
    setStep(next);setToast(null);setModal(null);sfx.playClick();
    if(next===3 && step!==1 && mission==='journal')setMission('greenhouse');
    if(next===5)setParentTab('Overview');
  }
  function openLesson(id:Mission){
    navigate(2);setMission(id);
    setActiveLens(traits.dyslexia?'dyslexia':traits.visual?'visual':traits.adhd?'adhd':'textbook');
    setFrictionPreview(false);
  }
  function openTable(id:BuildingId){navigate(3);setMission(id)}
  function triggerDirectorStep(next:Step){
    if(next===2 && step===1 && campusDay==='workshop'){
      setActiveLens('textbook');setFrictionPreview(false);
    }
    navigate(next);
  }
  function append(tableId:BuildingId, sender:string,text:string){
    const message={tableId,sender,text,id:'demo-'+(++serial.current),isMine:sender==='Maya',isAi:sender==='Brightmind Guide',timestamp:'Just now'};
    setMessages(prev=>[...prev,message]);
  }
  function updateCircuit(patch:Partial<CircuitState>,peerReaction=false){
    const next={...circuitState,...patch};
    const m=computeCircuitMetrics(next);
    if(next.mode==='parallel' && !m.overloaded && m.roverPowerPct===100 && m.habitatPowerPct===100){
      if(peerReaction && !completed.includes('workshop'))append('workshop','Leo','Both lights are at 100%! Why does giving each bulb a separate path help?');
      complete('workshop');next.peerTeachAwarded=true;
    } else sfx.playPop();
    setCircuit(next);
  }
  function checkMessage(text:string,notify=false){
    const {event}=inspectOutboundMessage(text,'pod-chat');
    if(event){
      setSafety(old=>[event,...old]);
      if(notify)setToast(event);
      sfx.playShieldIntercept();
    }
    return event;
  }
  async function sendPodMessage(text:string){
    const clean=text.trim();
    if(!clean || checkMessage(clean,true))return false;
    const room=activeTableId;
    append(room,'Maya',clean);
    const i=podMessages.filter(m=>m.isMine).length%2;
    timers.current.push(window.setTimeout(()=>append(room,members[room][i],replies[room][i]),850));
    return true;
  }
  function triggerAskAiNudge(){
    append(activeTableId,'Brightmind Guide',hints[activeTableId][podMessages.filter(m=>m.isAi).length%2]);
  }
  useEffect(()=>{const ids=timers.current;return()=>{ids.forEach(clearTimeout);sfx.setEnabled(false)}},[]);
  useEffect(()=>{
    if(!latestToast)return;
    const timer=setTimeout(()=>setToast(null),5500);return()=>clearTimeout(timer);
  },[latestToast]);
  useEffect(()=>{
    function keys(e:KeyboardEvent){
      if(e.key==='Escape'){setToast(null);setModal(null);return}
      if(modal || e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable]'))return;
      if(/^[1-5]$/.test(e.key))triggerDirectorStep(Number(e.key) as Step);
    }
    window.addEventListener('keydown',keys);return()=>window.removeEventListener('keydown',keys);
  });
  return {
    step,activeDirectorStep:step,role:step===5?'parent':'student',mode:'demo',navigate,triggerDirectorStep,openLesson,openTable,mission,activeTableId,campusDay,setCampusDay,
    activeLens,setActiveLens,frictionPreview,setFrictionPreview,learnerProfile,
    toggleTrait:(key:keyof LearnerTraits)=>setTraits(t=>({...t,[key]:!t[key]})),
    generatedWeek,weekGeneratedFlag,dirty:JSON.stringify(traits)!==JSON.stringify(planned),
    applyGeneratedWeek:()=>{setPlanned(traits);setGenerated(true);sfx.playSuccess()},
    completed,complete,results:completed.map(id=>({id,text:evidence[id]})),sprint,setSprint,seconds,setSeconds,
    distance,setDistance,cycle,setCycle,claim,setClaim,journal,setJournal,saved,saveJournal:()=>{setSaved(journal);complete('journal')},
    circuitState,circuitMetrics:computeCircuitMetrics(circuitState),updateCircuit,
    messages,podMessages,peerMessages,aiHints,peerTalkRatio,sendPodMessage,triggerAskAiNudge,drafts,setDrafts,
    checkMessage,safetyEvents,latestToast,dismissToast:()=>setToast(null),
    modal,setModal,safetyDrawerOpen:modal==='safety',qrModalOpen:modal==='qr',portfolioModalOpen:modal==='portfolio',
    setSafetyDrawerOpen:(v:boolean)=>setModal(v?'safety':null),setQrModalOpen:(v:boolean)=>setModal(v?'qr':null),
    setPortfolioModalOpen:(v:boolean)=>setModal(v?'portfolio':null),
    rsvpEvents,coopEvents,bookings,toggleRsvp:(id:string)=>setBookings(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]),
    ambientAudioOn,toggleAmbientAudio:()=>{sfx.setEnabled(!ambientAudioOn);sfx.toggleAmbient(!ambientAudioOn);setAudio(!ambientAudioOn)},
    parentTab,setParentTab,collapsed,setCollapsed,
  };
}
export const Context=createContext<ReturnType<typeof useDemoState>|null>(null);
export function useHearth(){
  const value=useContext(Context);
  if(!value)throw new Error('Missing demo provider');
  return value;
}
