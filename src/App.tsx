import { useLayoutEffect } from 'react';
import { DemoProvider } from './store/DemoProvider';
import { useHearth } from './store/demoSession';
import { TopBar } from './components/TopBar';
import { DirectorDock } from './components/DirectorDock';
import { VillageView } from './components/VillageView';
import { LessonStudio } from './components/LessonStudio';
import { StudyPod } from './components/StudyPod';
import { ParentDashboard } from './components/ParentDashboard';
import { SafetyDrawer } from './components/SafetyDrawer';
import { SafetyToast } from './components/SafetyToast';
import { QrModal } from './components/QrModal';
import { PortfolioModal } from './components/parent/PortfolioModal';
import { HomePage } from './live/HomePage';
import { AuthScreen } from './live/AuthScreen';
import { SafetyDemo } from './components/SafetyDemo';
import {TourSummary} from './components/TourSummary';
import './styles/demo.css';

function Demo(){
  const {step,mission,modal,collapsed}=useHearth();
  useLayoutEffect(()=>{window.scrollTo(0,0)},[step,mission]);
  useLayoutEffect(()=>{
    if(!modal)return;
    const previous=document.activeElement as HTMLElement;
    const dialog=document.getElementById('overlay') as HTMLDialogElement;
    dialog.showModal();
    document.body.style.overflow='hidden';
    return ()=>{dialog.close(); document.body.style.overflow='';previous?.focus({preventScroll:true})};
  },[modal]);
  const View=[VillageView,LessonStudio,StudyPod,SafetyDemo,ParentDashboard][step-1];
  return <div className="demo" data-compact={collapsed}>
    <TopBar/>
    <main key={step+'-'+mission} className="demo-main no-print" id="activity-scroll"><View/></main>
    <DirectorDock/>
    <SafetyToast/>
    {modal && <dialog id="overlay" aria-label={modal==='portfolio'?'Portfolio':modal==='safety'?'Safety log':modal==='recap'?'Tour recap':'Share demo'}>
      <TourSummary/><QrModal/><SafetyDrawer/><PortfolioModal/>
    </dialog>}
  </div>;
}
export default function App(){
  const query = new URLSearchParams(location.search);
  if(query.has('demo'))return <DemoProvider><Demo/></DemoProvider>;
  return query.has('signup')||query.has('signin')?<AuthScreen/>:<HomePage/>;
}
