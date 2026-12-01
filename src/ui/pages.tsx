import { lazy, Suspense, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getConfig, getExercises, getModes, getStage, getStages } from '../services/catalogue';
import { getStimulusSettings, isPracticeId } from '../features/handEye/config';
import { PRACTICE_ORDER } from '../features/handEye/types';
import type { HandEyeConfig, PracticeId } from '../features/handEye/types';
import { en, modeCopy } from '../i18n/en';
import { AdSlot, Breadcrumb, Icon, Key, LoadState, NotFound, useLoad } from './components';
import { usePracticeSession } from './SessionContext';
import { exerciseRegistry } from './registry';
const PreparationGuide = lazy(() => import('../features/preparation/PreparationGuide').then(module => ({ default: module.PreparationGuide })));

export function HomePage() {
  const stages = useLoad(getStages, []);
  return <div className="page home-page"><h1 className="home-title">{en.brand}</h1><LoadState {...stages}><div className="menu-grid stage-buttons">{stages.data?.map(stage => <Link to={`/stages/${stage.slug}`} className={`menu-button pastel-${stage.slug}`} key={stage.slug}><span>{stage.title}</span>{stage.status !== 'available' && <small>{en.comingSoon}</small>}</Link>)}</div></LoadState><AdSlot/></div>;
}

export function StagePage() {
  const { stage = '' } = useParams();
  if (!['1', '2', '3', '4'].includes(stage)) return <NotFound/>;
  if (stage === '3' || stage === '4') return <Suspense fallback={<div className="page load-state" role="status">{en.loading}</div>}><PreparationGuide stage={stage} key={stage}/></Suspense>;
  return <StageContent stage={stage}/>;
}
function StageContent({ stage }: { stage: string }) {
  const data = useLoad(() => Promise.all([getStage(stage), getExercises(stage)]), [stage]);
  return <div className="page menu-page"><Breadcrumb items={[{ label: `${en.stage} ${stage}` }]}/><h1>{en.stage} {stage}</h1><LoadState {...data}>{data.data && (data.data[0].status !== 'available' ? <p className="coming-label">{en.comingSoon}</p> : <div className="menu-grid exercise-buttons">{data.data[1].map((exercise, index) => exercise.status === 'available' && exerciseRegistry[exercise.slug] ? <Link className={`menu-button pastel-${index % 4 + 1}`} to={`/stages/${stage}/${exercise.slug}`} key={exercise.slug}>{exercise.title}</Link> : <button className="menu-button" disabled key={exercise.slug}><span>{exercise.title}</span><small>{en.comingSoon}</small></button>)}</div>)}</LoadState><AdSlot/></div>;
}

export function ModesPage() {
  const { stage = '1', exercise = 'hand-eye' } = useParams();
  const modes = useLoad(() => getModes(stage, exercise), [stage, exercise]);
  return <div className="page menu-page"><Breadcrumb items={[{ label: `${en.stage} ${stage}`, to: `/stages/${stage}` }, { label: en.exerciseTitle }]}/><h1>{en.exerciseTitle}</h1><LoadState {...modes}><div className="menu-grid mode-buttons">{modes.data?.map((mode, index) => {
    if (!isPracticeId(mode.slug)) return null;
    return <Link className={`menu-button pastel-${index % 4 + 1} ${mode.slug === 'full-practice' ? 'full-mode' : ''}`} to={`/stages/${stage}/${exercise}/${mode.slug}/intro`} key={mode.slug}><span>{modeCopy[mode.slug].title}</span><small>{mode.slug === 'full-practice' ? en.fullMinutes : en.minutes}</small></Link>;
  })}</div></LoadState><AdSlot/></div>;
}

export function Controls({ practice }: { practice: PracticeId }) {
  const reversed = practice === 'reversed' || practice === 'mixed';
  const concentration = practice === 'concentration' || practice === 'mixed' || practice === 'full-practice';
  return <div className="controls"><div className="control-row"><Key>W</Key><span>{reversed ? en.clockwise : en.counterclockwise}</span><Key>P</Key><span>{reversed ? en.counterclockwise : en.clockwise}</span></div><div className="control-row"><Key>SPACE</Key><span>{en.respawn}</span></div>{concentration && <div className="control-row colour-keys"><Key>R</Key><span>{en.red}</span><Key>G</Key><span>{en.green}</span><Key>Y</Key><span>{en.yellow}</span></div>}</div>;
}

export function IntroPage() {
  const { stage = '1', exercise = 'hand-eye', mode = '' } = useParams();
  if (!isPracticeId(mode)) return <NotFound/>;
  return <IntroContent stage={stage} exercise={exercise} practice={mode}/>;
}
function IntroContent({ stage, exercise, practice }: { stage: string; exercise: string; practice: PracticeId }) {
  const resource = useLoad(async () => {
    const [config, modes] = await Promise.all([getConfig(stage, exercise), getModes(stage, exercise)]);
    if (!modes.some(mode => mode.slug === practice && mode.status === 'available')) throw new Error(en.notFoundText);
    return config;
  }, [stage, exercise, practice]);
  return <div className="page intro-page"><Breadcrumb items={[{ label: en.exerciseTitle, to: `/stages/${stage}/${exercise}` }]}/><LoadState {...resource}>{resource.data && <Briefing key={`${practice}-${resource.data.version}`} practice={practice} config={resource.data} base={`/stages/${stage}/${exercise}`}/>}</LoadState><AdSlot/></div>;
}

function Briefing({ practice, config, base }: { practice: PracticeId; config: HandEyeConfig; base: string }) {
  const [difficulty, setDifficulty] = useState(config.concentration.defaultDifficulty);
  const { begin } = usePracticeSession();
  const navigate = useNavigate();
  const hasColors = practice === 'concentration' || practice === 'mixed' || practice === 'full-practice';
  const settings = getStimulusSettings(config, difficulty);
  return <><h1>{modeCopy[practice].title}</h1><p className="intro-duration">{practice === 'full-practice' ? en.fullMinutes : en.minutes} · {en.targets}</p><section className="instruction-box"><p>{en.objectiveText}</p><Controls practice={practice}/><p className="short-rule">{en.holdKeys} {en.respawnRule}</p>{hasColors && <p className="short-rule">{en.colorRule}</p>}<p className="short-rule">{en.focusRule}</p><div className="target-order"><span>{en.targetOrder}: </span>{config.targetSequence.join(' → ')}</div>{practice === 'full-practice' && <div className="practice-sequence"><strong>{PRACTICE_ORDER.map(mode => modeCopy[mode].title).join(' → ')}</strong><p>{en.fullRule}</p></div>}<p className="measured-note">{en.measuredText} {hasColors && en.measuredColor}</p></section>{hasColors && <section className="speed-control"><label htmlFor="signal-speed"><strong>{en.speedTitle}</strong><span>{difficulty}/10</span></label><input id="signal-speed" aria-valuetext={en.signalPaceAria(difficulty, settings.intervalMin.toFixed(1), settings.intervalMax.toFixed(1))} type="range" min="1" max="10" step="1" value={difficulty} onChange={event => setDifficulty(Number(event.target.value))}/><div className="range-labels"><span>{en.calm}</span><span>{en.fast}</span></div><div className="speed-values"><span>{en.nextSignal}: <strong>{settings.intervalMin.toFixed(1)}–{settings.intervalMax.toFixed(1)} {en.seconds}</strong></span><span>{en.visible}: <strong>{settings.visibleFor.toFixed(2)} {en.seconds}</strong></span></div></section>}<p className="keyboard-notice"><Icon name="keyboard" size={18}/>{en.desktopNotice}</p><div className="launch-buttons"><button className="button start-button" onClick={() => { begin(practice, config, difficulty); navigate(`${base}/${practice}/play`); }}>{practice === 'full-practice' ? en.startFull : en.start}</button></div></>;
}

export function PrivacyPage() { return <div className="page narrow"><Breadcrumb items={[{ label: en.privacy }]}/><h1>{en.privacyTitle}</h1><div className="prose"><p>{en.privacyBody}</p><p>{en.privacyBody2}</p><p>{en.privacyBody3}</p></div></div>; }
