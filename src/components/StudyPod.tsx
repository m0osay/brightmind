import { useState } from 'react';
import { BookOpen, ShieldCheck, MousePointer2 } from 'lucide-react';
import { useHearth } from '../store/demoSession';
import { LunarCircuitLab } from './lesson/LunarCircuitLab';
import { Activity } from './lesson/Activities';
import { PeerCursors } from './pod/PeerCursors';
import { PodChat } from './pod/PodChat';
import { Avatar, MissionMenu } from './Shared';
import { members, rooms } from '../store/missions';

export function StudyPod(){
  const {activeTableId:id,openLesson,updateCircuit,completed,navigate}=useHearth();
  const [cursors,setCursors]=useState(true);
  return <div className="wrap">
    <div className="page-heading"><div><p className="overline">Study tables · Small group</p><h1>The {rooms[id]}</h1></div><MissionMenu table/></div>
    <div className="line mb-5">
      <div className="flex flex-wrap gap-3">{['Maya',...members[id]].map(name=><span className="flex items-center gap-1.5 text-sm font-bold" key={name}><Avatar name={name} size={30}/>{name}{name==='Maya'?' (you)':''}</span>)}</div>
      <button className="text-link" onClick={()=>openLesson(id)}><BookOpen size={16}/>Back to lesson</button>
    </div>
    <div className="study-grid">
      <div className="min-w-0">{id==='workshop'?<>
        <div className="relative"><LunarCircuitLab compact peerReaction/>{cursors&&<PeerCursors/>}</div>
        <div className="line mt-4"><button aria-pressed={cursors} className="text-link" onClick={()=>setCursors(!cursors)}><MousePointer2 size={16}/>{cursors?'Hide':'Show'} peer cursors</button>
        {completed.includes(id)?<strong className="text-sm text-[#27634a]">Circuit challenge complete</strong>:<button className="secondary" onClick={()=>updateCircuit({mode:'parallel',solarOn:true,habitatOn:true,roverOn:true,batteryOn:true,resistorOhms:2},true)}>Show the fix</button>}</div>
      </>:<Activity shared/>}</div>
      <div className="min-w-0"><PodChat key={id}/>
        <button className="text-link mt-4" onClick={()=>navigate(4)}><ShieldCheck size={16}/>Try the safety check</button>
      </div>
    </div>
  </div>
}
