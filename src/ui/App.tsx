import { Suspense } from 'react';
import { createBrowserRouter, RouterProvider, useParams } from 'react-router-dom';
import { en } from '../i18n/en';
import { Layout, NotFound } from './components';
import { HomePage, PrivacyPage, StagePage } from './pages';
import { SessionProvider } from './SessionContext';
import { exerciseRegistry } from './registry';
import { AssessmentProvider } from '../features/assessment/pages';
import { StageTwoProvider } from '../features/stageTwo/pages';

function ExerciseRoute({ screen }: { screen: 'Modes' | 'Intro' | 'Play' | 'Results' }) {
  const { exercise = '' } = useParams();
  const definition = exerciseRegistry[exercise];
  if (!definition) return <NotFound/>;
  const Screen = definition[screen];
  return <Suspense fallback={<div className="page load-state" role="status">{en.loading}</div>}><Screen/></Suspense>;
}

const router = createBrowserRouter([{ element: <Layout/>, errorElement: <NotFound/>, children: [
  { path: '/', element: <HomePage/> },
  { path: '/stages/:stage', element: <StagePage/> },
  { path: '/stages/:stage/:exercise', element: <ExerciseRoute screen="Modes"/> },
  { path: '/stages/:stage/:exercise/:mode/intro', element: <ExerciseRoute screen="Intro"/> },
  { path: '/stages/:stage/:exercise/:mode/play', element: <ExerciseRoute screen="Play"/> },
  { path: '/stages/:stage/:exercise/:mode/results', element: <ExerciseRoute screen="Results"/> },
  { path: '/privacy', element: <PrivacyPage/> },
  { path: '*', element: <NotFound/> },
] }]);

export default function App() { return <SessionProvider><AssessmentProvider><StageTwoProvider><RouterProvider router={router}/></StageTwoProvider></AssessmentProvider></SessionProvider>; }
