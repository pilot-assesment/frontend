import { useEffect, useRef, useState } from 'react';
import { Link, useBlocker, useNavigate, useParams } from 'react-router-dom';
import { getConfig } from '../services/catalogue';
import { isPracticeId } from '../features/handEye/config';
import { createSession } from '../features/handEye/engine';
import { PRACTICE_ORDER } from '../features/handEye/types';
import type { GameSnapshot, HandEyeConfig, ModeId, ModeResult, PracticeId, SessionController } from '../features/handEye/types';
import { en, modeCopy } from '../i18n/en';
import { Icon, Key, LoadState, NotFound, timeLabel, useLoad } from './components';
import { Controls } from './pages';
import { usePracticeSession } from './SessionContext';
import type { PracticeSession } from './SessionContext';
import './gameplay.css';

export function PlayPage() {
  const { stage = '1', exercise = 'hand-eye', mode = '' } = useParams();
  if (!isPracticeId(mode)) return <NotFound/>;
  return <PlayLoader stage={stage} exercise={exercise} practice={mode}/>;
}
function PlayLoader({ stage, exercise, practice }: { stage: string; exercise: string; practice: PracticeId }) {
  const { session } = usePracticeSession();
  const resource = useLoad(() => session?.practice === practice && stage === '1' && exercise === 'hand-eye' ? Promise.resolve(session.config) : getConfig(stage, exercise), [stage, exercise, practice]);
  return <div className="page gameplay-page"><LoadState {...resource}>{resource.data && <PlayLoaded config={resource.data} practice={practice} base={`/wapa/stages/${stage}/${exercise}`}/>}</LoadState></div>;
}
function PlayLoaded({ config, practice, base }: { config: HandEyeConfig; practice: PracticeId; base: string }) {
  const { session, begin } = usePracticeSession();
  const matching = session?.practice === practice;
  useEffect(() => { if (!matching) begin(practice, config, config.concentration.defaultDifficulty, false); }, [matching, config, practice, begin]);
  if (!matching || !session) return <div className="load-state" role="status">{en.loading}</div>;
  return <ActivePractice key={session.id} initial={session} base={base}/>;
}

type Phase = 'ready' | 'playing' | 'between' | 'finished';
const initialSnapshot: GameSnapshot = { lifecycle: 'ready', elapsed: 0, totalRemaining: 210, segmentRemaining: 30, segmentIndex: 0, targetSegment: 3, falls: 0, respawns: 0, accuracy: 0, ballState: 'dropping', stimulus: null };

function ActivePractice({ initial, base }: { initial: PracticeSession; base: string }) {
  const { record, clear, begin } = usePracticeSession();
  const navigate = useNavigate();
  const isFull = initial.practice === 'full-practice';
  const modeCount = isFull ? PRACTICE_ORDER.length : 1;
  const initialPhase: Phase = initial.results.length >= modeCount ? 'finished' : initial.results.length > 0 ? 'between' : initial.autoStart ? 'playing' : 'ready';
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const [modeIndex, setModeIndex] = useState(Math.max(0, initial.results.length - 1));
  const [restartKey, setRestartKey] = useState(0);
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [engineError, setEngineError] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const controller = useRef<SessionController | null>(null);
  const startOnMount = useRef(initialPhase === 'playing');
  const completed = useRef(initialPhase === 'finished');
  const onFinish = useRef<(result: ModeResult) => void>(() => {});
  const mode: ModeId = isFull ? PRACTICE_ORDER[Math.min(modeIndex, PRACTICE_ORDER.length - 1)] : initial.practice as ModeId;
  const hasColors = mode === 'concentration' || mode === 'mixed';
  const protectedSession = !completed.current && (phase === 'playing' || phase === 'between');
  const blocker = useBlocker(({ currentLocation, nextLocation }) => protectedSession && !completed.current && currentLocation.pathname !== nextLocation.pathname);

  onFinish.current = result => {
    record(result);
    if (isFull && modeIndex < PRACTICE_ORDER.length - 1) setPhase('between');
    else {
      completed.current = true;
      setPhase('finished');
      navigate(`${base}/${initial.practice}/results`);
    }
  };

  useEffect(() => {
    if (!canvas.current) return;
    setEngineError(null);
    setSnapshot(initialSnapshot);
    let live = true;
    try {
      const engine = createSession(canvas.current, {
        config: initial.config, mode, difficulty: initial.difficulty,
        onSnapshot: value => { if (live) setSnapshot(value); },
        onFinish: value => { if (live) onFinish.current(value); },
      });
      controller.current = engine;
      if (startOnMount.current) engine.start();
      return () => { live = false; controller.current = null; engine.destroy(); };
    } catch (error) {
      setEngineError(error instanceof Error ? error.message : en.apiError);
    }
  }, [initial.config, initial.difficulty, mode, restartKey]);

  useEffect(() => {
    if (blocker.state === 'blocked') controller.current?.pause();
  }, [blocker.state]);

  useEffect(() => {
    if (!protectedSession) return;
    const beforeUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [protectedSession]);

  const start = () => { startOnMount.current = true; setPhase('playing'); controller.current?.start(); };
  const restart = () => { startOnMount.current = true; setPhase('playing'); setRestartKey(value => value + 1); };
  const startNext = () => { startOnMount.current = true; setPhase('playing'); setModeIndex(value => value + 1); };
  const nextMode = PRACTICE_ORDER[Math.min(modeIndex + 1, 3)];
  const overlay = phase !== 'playing' || snapshot.lifecycle === 'paused' || snapshot.lifecycle === 'interrupted' || engineError;

  return <>
    <div className="game-heading"><h1>{modeCopy[mode].title}{isFull && <small> · {modeIndex + 1} / 4</small>}</h1><div className="game-actions">{phase === 'playing' && snapshot.lifecycle === 'running' && <button className="button button-quiet button-small" onClick={() => controller.current?.pause()}>{en.pause}</button>}<Link className="text-link" to={base}>{en.exit}</Link></div></div>
    <div className="game-arena">
      <div className="level-indicator"><div className="level-progress" role="progressbar" aria-label={en.levelProgress} aria-valuemin={0} aria-valuemax={30} aria-valuenow={Math.max(0, Math.min(30, 30 - snapshot.segmentRemaining))}><span style={{ width: `${Math.max(0, Math.min(100, (30 - snapshot.segmentRemaining) / 30 * 100))}%` }}/></div><p className="level-number">{en.level} {Math.min(snapshot.segmentIndex + 1, 7)} / 7</p></div>
      <div className="game-canvas-region"><canvas ref={canvas} aria-label={`${en.exerciseTitle}. ${en.objectiveText}`} tabIndex={-1}/></div>
      {!overlay && <div className="arena-status" aria-live="polite">{snapshot.ballState === 'falling' || snapshot.ballState === 'awaitingRespawn' ? <span className="respawn-message"><Key>SPACE</Key>{en.respawnPrompt}</span> : snapshot.ballState === 'dropping' ? <span>{en.dropping}</span> : null}</div>}
      {overlay && <div className="arena-overlay"><div className="overlay-panel" role={snapshot.lifecycle === 'paused' ? 'dialog' : undefined} aria-label={snapshot.lifecycle === 'paused' ? en.pausedTitle : undefined}>
        {engineError ? <><Icon name="focus" size={34}/><h2>{en.interruptedTitle}</h2><p>{engineError}</p><button className="button" onClick={restart}>{en.restartMode}<Icon/></button></> : phase === 'between' ? <><p className="eyebrow">{en.modeComplete} · {modeCopy[mode].title}</p><h2>{en.nextModeTitle}</h2><p>{en.nextModeText}</p><div className="next-mode-card"><p className="eyebrow">{en.nextMode}</p><h3>{modeCopy[nextMode].title}</h3><p>{modeCopy[nextMode].description}</p><Controls practice={nextMode}/></div><button className="button" onClick={startNext}>{en.startNext}<Icon/></button></> : phase === 'finished' ? <><Icon name="check" size={36}/><h2>{en.finishedTitle}</h2><p>{en.finishedText}</p><Link className="button" to={`${base}/${initial.practice}/results`}>{en.viewResults}<Icon/></Link><button className="text-button" onClick={() => begin(initial.practice, initial.config, initial.difficulty)}>{en.retryPractice}</button></> : snapshot.lifecycle === 'interrupted' ? <><Icon name="focus" size={36}/><h2>{en.interruptedTitle}</h2><p>{en.interruptedText}</p><button className="button" onClick={restart}>{en.restartMode}<Icon/></button></> : snapshot.lifecycle === 'paused' ? <><Icon name="pause" size={34}/><h2>{en.pausedTitle}</h2><p>{en.pausedText}</p>{hasColors && <small>{en.pausedColor}</small>}<button className="button" onClick={() => controller.current?.resume()}>{en.continue}<Icon/></button></> : <><p className="eyebrow">{en.briefing}</p><h2>{en.readyTitle}</h2><p>{en.readyText}</p><Controls practice={mode}/><button className="button" onClick={start}>{en.start}<Icon/></button></>}
      </div></div>}
    </div>
    <div className="game-bottom"><dl className="game-metrics"><div><dt>{en.segmentTime}</dt><dd>{timeLabel(snapshot.segmentRemaining)}</dd></div><div><dt>{en.totalTime}</dt><dd>{timeLabel(snapshot.totalRemaining)}</dd></div><div><dt>{en.falls}</dt><dd>{snapshot.falls}</dd></div><div><dt>{en.onTarget}</dt><dd>{snapshot.accuracy.toFixed(1)}%</dd></div></dl><Controls practice={mode}/></div>
    {blocker.state === 'blocked' && <div className="modal-scrim"><div className="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="leave-title" aria-describedby="leave-body"><h2 id="leave-title">{en.leaveTitle}</h2><p id="leave-body">{en.leaveBody}</p><div className="button-row"><button className="button" autoFocus onClick={() => blocker.reset()}>{en.stay}</button><button className="button button-quiet" onClick={() => { clear(); blocker.proceed(); }}>{en.leave}</button></div></div></div>}
  </>;
}
