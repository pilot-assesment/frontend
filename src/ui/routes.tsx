import { Suspense } from 'react';
import { PreparationGuide } from '../features/preparation/PreparationGuide';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { en } from '../i18n/en';
import { Layout, NotFound } from './components';
import { ExerciseLanding, HomePage, PrivacyPage, StagePage, WapaPage } from './pages';
import { exerciseRegistry } from './registry';

function ExerciseRoute({ screen }: { screen: 'Modes' | 'Intro' | 'Play' | 'Results' }) {
  const { exercise = '' } = useParams();
  const definition = exerciseRegistry[exercise];
  if (!definition) return <NotFound/>;
  const Screen = definition[screen];
  return <Suspense fallback={<div className="page load-state" role="status">{en.loading}</div>}><Screen/></Suspense>;
}

export const routeObjects = [{ element: <Layout/>, errorElement: <NotFound/>, children: [
  { path: '/', element: <HomePage/> },
  { path: '/wapa', element: <WapaPage/> },
  { path: '/stages/*', element: <LegacyRedirect/> },
  { path: '/wapa/stages/3/:section', element: <GuideRoute stage="3"/> },
  { path: '/wapa/stages/4/:section', element: <GuideRoute stage="4"/> },
  { path: '/wapa/stages/:stage', element: <StagePage/> },
  { path: '/wapa/stages/:stage/:exercise', element: <ExerciseLanding/> },
  { path: '/wapa/stages/:stage/:exercise/:mode/intro', element: <ExerciseRoute screen="Intro"/> },
  { path: '/wapa/stages/:stage/:exercise/:mode/play', element: <ExerciseRoute screen="Play"/> },
  { path: '/wapa/stages/:stage/:exercise/:mode/results', element: <ExerciseRoute screen="Results"/> },
  { path: '/privacy', element: <PrivacyPage/> },
  { path: '*', element: <NotFound/> },
] }];

function LegacyRedirect() { const location = useLocation(); return <Navigate replace to={`/wapa${location.pathname}${location.search}${location.hash}`}/>; }
function GuideRoute({stage}:{stage:"3"|"4"}) { return <Suspense fallback={<p>Loading…</p>}><PreparationGuide stage={stage}/></Suspense>; }
