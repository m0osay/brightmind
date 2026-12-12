import {Flame, Volume2,VolumeX,QrCode,Compass,BookOpen,Users,ShieldCheck,PanelsTopLeft} from 'lucide-react';
import {useHearth} from '../store/demoSession';
import {Avatar} from './Shared';

const links = [
  [1,Compass,'Campus'],[2,BookOpen,'Lessons'],[3,Users,'Study tables'],[4,ShieldCheck,'Safety'],[5,PanelsTopLeft,'Parent'],
] as const;
export function TopBar(){
  const {step,navigate,ambientAudioOn,toggleAmbientAudio,setModal}=useHearth();
  return <header className="top no-print"><div className="top-inner">
    <a href="?" className="flex items-center gap-2 font-editorial text-[22px] font-bold tracking-tight"><span className="rounded-xl bg-[#ce6039] p-2 text-white"><Flame size={21}/></span>Brightmind</a>
    <nav aria-label="Main navigation" className="app-nav">{links.map(([id,Icon,title])=>
      <button key={id} aria-current={id===step?'page':undefined} onClick={()=>navigate(id)}><Icon size={17}/>{title}</button>)}</nav>
    <div className="flex items-center gap-2">
      {location.protocol==='https:' && <button className="circle" onClick={()=>setModal('qr')} aria-label="Share demo"><QrCode size={17}/></button>}
      <button className="circle" onClick={toggleAmbientAudio} aria-label={ambientAudioOn?'Mute sounds':'Turn on sounds'}>{ambientAudioOn?<Volume2 size={17}/>:<VolumeX size={17}/>}</button>
      <button className="flex items-center gap-2 text-sm font-bold" title={step===5?'Back to Maya’s campus':'View Maya’s progress'} onClick={()=>navigate(step===5?1:5)}><Avatar name="Maya" size={38}/><span className="hidden xl:block">Maya</span></button>
    </div>
  </div></header>
}
