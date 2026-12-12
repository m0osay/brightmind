import { Art } from '../components/Shared';
import { subjects, titles, topics } from '../store/missions';
import { ArrowRight, BookOpen, CalendarDays, CirclePlay, Flame, Users } from 'lucide-react';

const steps = [
  { icon: CalendarDays, title: 'Plan your week', text: 'Choose how your child learns best and build a week of lessons, projects, and outings.' },
  { icon: BookOpen, title: 'Explore a lesson', text: 'Read about a topic or try an interactive activity, like building a circuit on the moon.' },
  { icon: Users, title: 'Learn with peers', text: 'Join a small study table to share ideas. Messages are checked before they’re sent, and there’s no private chat.' },
];

export function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#18231E]">
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-6 sm:px-10 lg:px-16">
        <a href="?" className="flex items-center gap-2 font-editorial text-xl font-bold sm:text-2xl">
          <span className="rounded-xl bg-[#D96B43] p-2 text-white"><Flame size={21} aria-hidden /></span>
          Brightmind
        </a>
        <nav className="flex items-center gap-7 text-sm font-semibold sm:gap-9">
          <a href="#how" className="hidden hover:underline sm:block">How it works</a>
          <a href="?signin" className="hover:underline">Sign in</a>
          <a href="?demo" className="hidden rounded-full bg-[#203E32] px-6 py-3 text-white hover:bg-[#315846] sm:block">Try the demo</a>
        </nav>
      </header>
      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-9 px-5 pt-9 pb-14 sm:px-10 md:grid-cols-[1fr_1.08fr] md:py-16 lg:px-16 lg:py-20">
          <div>
            <h1 className="text-[clamp(2.6rem,5.4vw,4.75rem)] leading-[1.06] font-semibold tracking-[-0.045em]">
              Homeschooling<br />at <em className="text-[#BC522E]">their pace.</em>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-[#506158] lg:text-lg">
              Plan your week, explore hands-on lessons, and connect your child with a small group of peers who learn together.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 text-sm font-bold">
              <a href="?demo" className="inline-flex items-center gap-3 rounded-full bg-[#BE502B] px-6 py-4 text-white hover:bg-[#A84220]">Try the demo <ArrowRight size={18} aria-hidden /></a>
              <a href="?signup" className="inline-flex items-center gap-2 py-3 hover:underline"><CirclePlay size={21} aria-hidden />Parent preview</a>
            </div>
          </div>
          <img src="/learning-together.jpg" alt="A mother and daughter examining leaves with a magnifying glass at home" width="1402" height="1122" className="mx-auto w-full max-w-xl mix-blend-multiply" />
        </section>
        <section id="how" className="bg-[#E9EFE5] px-6 py-16 sm:px-10 lg:py-20">
          <h2 className="text-center text-4xl font-semibold tracking-tight">How Brightmind works</h2>
          <div className="mx-auto mt-12 grid max-w-5xl gap-10 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon size={30} className="text-[#38654C]" aria-hidden />
                <h3 className="mt-4 text-2xl font-semibold">{title}</h3>
                <p className="mt-3 leading-7 text-[#46584D]">{text}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:px-16">
          <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">Step inside Maya’s week</h2>
          <p className="mx-auto mt-3 max-w-lg text-center text-sm leading-6 text-[#506158]">Pick an activity to try it with Maya’s sample profile.</p>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {subjects.map(id=><a href={'?demo&lesson='+id} className="group" key={id}>
              <Art id={id} className="w-full rounded-2xl transition-transform group-hover:-translate-y-1"/>
              <p className="mt-4 text-xs font-bold text-[#526b5c]">{topics[id]}</p>
              <h3 className="mt-1 flex items-center justify-between gap-2 text-lg font-semibold leading-tight">{titles[id]} <ArrowRight className="shrink-0" size={16}/></h3>
            </a>)}
          </div>
        </section>
      </main>
      <footer className="flex flex-wrap items-center justify-center gap-5 bg-[#18231E] px-5 py-10 text-white">
        <span className="font-editorial text-2xl">Ready to begin?</span>
        <a href="?demo" className="inline-flex items-center gap-2 font-semibold text-[#F4BD79] hover:underline">Start the demo <ArrowRight size={17} aria-hidden /></a>
      </footer>
    </div>
  );
}
