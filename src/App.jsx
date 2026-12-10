import { useEffect, useState } from 'react';
import Nav from './components/Nav.jsx';
import Viz from './components/Viz.jsx';
import Blueprint from './components/Blueprint.jsx';
import Wayfinder from './components/Wayfinder.jsx';
import Showcase from './components/Showcase.jsx';
import ProjectPage from './components/ProjectPage.jsx';
import { About, Contact } from './components/Sections.jsx';
import Brief from './components/Brief.jsx';
import A11yMenu from './components/A11yMenu.jsx';
import { FollowLabel, useGemLive, useReveal, useScrollVars } from './components/Motion.jsx';
import RannHome from './rann/RannHome.jsx';
import { PROJECTS } from './data.js';

/* Rann Mahal version. The home page opens with the Rann Mahal scroll film
   (five chapters on a sticky stage), then carries on with the gallery,
   projects, about and contact. #p-<slug> opens a project. */
const read = () => decodeURIComponent(location.hash.replace('#', ''));
const projectOf = (h) => (h.startsWith('p-') && PROJECTS.some((p) => p.slug === h.slice(2)) ? h.slice(2) : null);
const WORK = ['viz', 'projects', 'about', 'contact'];

export default function App() {
  const [hash, setHash] = useState(read);
  const [brief, setBrief] = useState(false);
  const project = projectOf(hash);
  const view = project ? 'project' : 'home';
  useReveal(project || view);
  useScrollVars(project || view);
  useGemLive();

  useEffect(() => {
    if (history.scrollRestoration) history.scrollRestoration = 'manual';
    const on = () => setHash(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  useEffect(() => {
    if (view === 'home' && WORK.includes(hash)) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'auto' }));
    else { window.scrollTo(0, 0); if (view === 'project') document.getElementById('main')?.focus({ preventScroll: true }); }
  }, [hash, view]);

  const open = () => setBrief(true);
  const toViz = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still');
    document.getElementById('viz')?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  };

  return (
    <>
      {view === 'project' && <Nav onBrief={open} />}
      <main id="main" tabIndex={-1} className={view === 'home' ? 'rn-after' : undefined}>
        {view === 'home' && (<><RannHome onBrief={open} onNext={toViz} /><Viz /><Blueprint /><Showcase /><About /></>)}
        {view === 'project' && <ProjectPage key={project} slug={project} onBrief={open} />}
      </main>
      <Contact onBrief={open} />
      <Brief open={brief} onClose={() => setBrief(false)} />
      {view === 'home' && <Wayfinder />}
      <A11yMenu />
      <FollowLabel />
    </>
  );
}
