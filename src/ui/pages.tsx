import { Suspense, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getConfig, getExercises, getModes, getStage, getStages } from '../services/catalogue';
import { getStimulusSettings, isPracticeId } from '../features/handEye/config';
import { PRACTICE_ORDER } from '../features/handEye/types';
import type { HandEyeConfig, PracticeId } from '../features/handEye/types';
import { en, modeCopy } from '../i18n/en';
import { AdSlot, Breadcrumb, Icon, Key, LoadState, NotFound, useLoad } from './components';
import { usePracticeSession } from './SessionContext';
import { exerciseRegistry } from './registry';
import type { Stage, Exercise, ExerciseMode } from '../services/types';
import { getSearchPage, INDEPENDENCE, packages, stages as stagePages } from '../seo/content';
import { usePrerenderData } from '../seo/Seo';
import { PreparationGuide } from '../features/preparation/PreparationGuide';

export function HomePage() {
  return <div className="page home-page"><h1 className="home-title">{en.brand}</h1><p className="search-intro">Free pilot aptitude test practice.</p><div className="menu-grid package-buttons">{packages.map(item => <Link className="menu-button pastel-1" to={`/${item.slug}`} key={item.slug}>{item.label}</Link>)}</div><AdSlot/></div>;
}

export function WapaPage() {
  const stages = useLoad(getStages, [], usePrerenderData<Stage[]>('stages'));
  return <div className="page menu-page"><Breadcrumb items={[{label:'WAPA'}]}/><h1>WAPA</h1><p className="search-intro">Wizz Air Pilot Academy · Stages 1–4</p><LoadState {...stages}><div className="menu-grid stage-buttons">{stages.data?.map(stage => <Link to={`/wapa/stages/${stage.slug}`} className={`menu-button pastel-${stage.slug}`} key={stage.slug}><span>{stage.title}</span><small>{['Pilot aptitude tests','Psychological assessment','Group exercise','Personal interview'][Number(stage.slug)-1]}</small></Link>)}</div></LoadState><details className="search-about"><summary>About WAPA preparation</summary><p>Practise pilot aptitude skills, explore the Stage 2 exercises, rehearse a group task and prepare for the personal interview. The published WAPA selection process has two online stages followed by a group exercise and an interview in Budapest. Follow your invitation for current arrangements.</p><p>{INDEPENDENCE}</p><a href="https://careers.wizzair.com/go/Pilot-Academy/5382601/" target="_blank" rel="noopener noreferrer">Official Wizz Air Pilot Academy information</a></details><AdSlot/></div>;
}

export function StagePage() {
  const { stage = '' } = useParams();
  if (!['1', '2', '3', '4'].includes(stage)) return <NotFound/>;
  if (stage === '3' || stage === '4') return <Suspense fallback={<div className="page load-state" role="status">{en.loading}</div>}><PreparationGuide stage={stage} key={stage}/></Suspense>;
  return <StageContent stage={stage}/>;
}
function StageContent({ stage }: { stage: string }) {
  const data = useLoad(() => Promise.all([getStage(stage), getExercises(stage)]), [stage], usePrerenderData<[Stage, Exercise[]]>(`stage:${stage}`));
  return <div className="page menu-page"><Breadcrumb items={[{label:'WAPA',to:'/wapa'},{ label: `${en.stage} ${stage}` }]}/><h1>WAPA · {en.stage} {stage}</h1><p className="search-intro">{stagePages[Number(stage)-1].description}</p><LoadState {...data}>{data.data && (data.data[0].status !== 'available' ? <p className="coming-label">{en.comingSoon}</p> : <div className="menu-grid exercise-buttons">{data.data[1].map((exercise, index) => exercise.status === 'available' && exerciseRegistry[exercise.slug] ? <Link className={`menu-button pastel-${index % 4 + 1}`} to={`/wapa/stages/${stage}/${exercise.slug}`} key={exercise.slug}>{exercise.title}</Link> : <button className="menu-button" disabled key={exercise.slug}><span>{exercise.title}</span><small>{en.comingSoon}</small></button>)}</div>)}</LoadState><AdSlot/></div>;
}

export function ExerciseLanding() {
  const { stage = '', exercise = '' } = useParams();
  const path = `/wapa/stages/${stage}/${exercise}`;
  const page = getSearchPage(path);
  const modes = useLoad(() => getModes(stage, exercise), [stage, exercise], usePrerenderData<ExerciseMode[]>(`modes:${stage}:${exercise}`));
  if (!page || !exerciseRegistry[exercise]) return <NotFound/>;
  return <div className="page menu-page"><Breadcrumb items={[{label:`Stage ${stage}`,to:`/wapa/stages/${stage}`}]}/><h1>{page.label}</h1><p className="search-intro">{page.description}</p><LoadState {...modes}><div className="menu-grid mode-buttons">{modes.data?.filter(mode=>mode.status==='available').map((mode,index)=><Link className={`menu-button pastel-${index % 4 + 1} ${mode.slug === 'full-practice' ? 'full-mode' : ''}`} key={mode.slug} to={`${path}/${mode.slug}/intro`}><span>{exercise==='hand-eye' && isPracticeId(mode.slug) ? modeCopy[mode.slug].title : 'Practice'}</span>{exercise==='hand-eye' && <small>{mode.slug==='full-practice'?en.fullMinutes:en.minutes}</small>}</Link>)}</div></LoadState><AdSlot/></div>;
}

export function ModesPage() {
  const { stage = '1', exercise = 'hand-eye' } = useParams();
  const modes = useLoad(() => getModes(stage, exercise), [stage, exercise]);
  return <div className="page menu-page"><Breadcrumb items={[{ label: `${en.stage} ${stage}`, to: `/wapa/stages/${stage}` }, { label: en.exerciseTitle }]}/><h1>{en.exerciseTitle}</h1><LoadState {...modes}><div className="menu-grid mode-buttons">{modes.data?.map((mode, index) => {
    if (!isPracticeId(mode.slug)) return null;
    return <Link className={`menu-button pastel-${index % 4 + 1} ${mode.slug === 'full-practice' ? 'full-mode' : ''}`} to={`/wapa/stages/${stage}/${exercise}/${mode.slug}/intro`} key={mode.slug}><span>{modeCopy[mode.slug].title}</span><small>{mode.slug === 'full-practice' ? en.fullMinutes : en.minutes}</small></Link>;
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
  return <div className="page intro-page"><Breadcrumb items={[{ label: en.exerciseTitle, to: `/wapa/stages/${stage}/${exercise}` }]}/><LoadState {...resource}>{resource.data && <Briefing key={`${practice}-${resource.data.version}`} practice={practice} config={resource.data} base={`/wapa/stages/${stage}/${exercise}`}/>}</LoadState><AdSlot/></div>;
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
