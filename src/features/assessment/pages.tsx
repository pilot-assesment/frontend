import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, Navigate, useBlocker, useNavigate, useParams } from 'react-router-dom';
import { getAssessmentConfig } from '../../services/catalogue';
import { AdSlot, Breadcrumb, LoadState, NotFound, timeLabel, useLoad } from '../../ui/components';
import { definitions, isAssessmentId } from './config';
import { AssessmentRun } from './session';
import { memorySpeed, speakDigits } from './memory';
import { RULES } from './generators';
import { Clock, Instruments, PhysicsDiagram } from './visuals';
import { GuidedCube } from './GuidedCube';
import type { Answer, AssessmentConfig, AssessmentId, Field } from './types';
import './styles.css';

const Context = createContext<{
  run: AssessmentRun | null;
  begin: (c: AssessmentConfig, cubeVisualAid?: boolean, speed?: number) => void;
}>({ run: null, begin: () => {} });
export function AssessmentProvider({ children }: { children: ReactNode }) {
  const [run, setRun] = useState<AssessmentRun | null>(null);
  return (
    <Context.Provider
      value={{
        run,
        begin: (c, cubeVisualAid = false, speed) =>
          setRun(new AssessmentRun(c, Math.random, { cubeVisualAid, memorySpeed: speed })),
      }}
    >
      {children}
    </Context.Provider>
  );
}
const base = (id: string) => `/wapa/stages/1/${id}/standard`;
function valid(stage: string | undefined, id: string | undefined, mode?: string) {
  return stage === '1' && !!id && isAssessmentId(id) && (!mode || mode === 'standard');
}
export function AssessmentModes() {
  const { stage, exercise } = useParams();
  return valid(stage, exercise) ? <Navigate replace to={`${base(exercise!)}/intro`} /> : <NotFound />;
}
export function AssessmentIntro() {
  const { stage, exercise, mode } = useParams();
  if (!valid(stage, exercise, mode)) return <NotFound />;
  return <Intro id={exercise as AssessmentId} />;
}
function Intro({ id }: { id: AssessmentId }) {
  const resource = useLoad(() => getAssessmentConfig('1', id), [id]),
    { begin } = useContext(Context),
    navigate = useNavigate(),
    def = definitions[id];
  const [audioStatus, setAudioStatus] = useState(''),
    [cubeVisualAid, setCubeVisualAid] = useState(false);
  const [speed, setSpeed] = useState(memorySpeed.normal);
  const preview = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      preview.current?.();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    },
    [id],
  );
  const testAudio = () => {
    if (!('speechSynthesis' in window)) {
      setAudioStatus('Speech is unavailable in this browser.');
      return;
    }
    if (id === 'acoustic-memory') {
      preview.current?.();
      setAudioStatus('');
      preview.current = speakDigits(
        ['2', '9', '0', '7', '4'],
        speed,
        () => setAudioStatus('Sound check finished.'),
        () => setAudioStatus('Could not play sound. Check your browser audio settings.'),
      );
      return;
    }
    const utterance = new SpeechSynthesisUtterance('Ready for practice. One, two, three.');
    utterance.lang = 'en-GB';
    utterance.onend = () => setAudioStatus('Sound check finished.');
    utterance.onerror = () => setAudioStatus('Could not play sound. Check your browser audio settings.');
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };
  const auditory = ['mental-arithmetic', 'acoustic-memory', 'spatial-orientation-iii'].includes(id);
  return (
    <div className="page assessment-intro">
      <Breadcrumb items={[{ label: 'Stage 1', to: '/wapa/stages/1' }]} />
      <h1>{def.title}</h1>
      <LoadState {...resource}>
        {resource.data && (
          <>
            <p>
              {def.count} questions{def.seconds ? ` · ${timeLabel(def.seconds)}` : ''}
            </p>
            <section className="instruction-box">
              <p>{def.instructions}</p>
              {id === 'concentration' && (
                <>
                  <ol>
                    {RULES.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ol>
                  <p>Example: rule 3, a = 2, b = 5: −3 and 7 give −37.</p>
                </>
              )}
              <p>Switching tabs pauses the session. Press Continue to resume.</p>
              {auditory && <p>A cancelled audio question is replaced when you continue.</p>}
            </section>
            {id === 'acoustic-memory' && (
              <div className="memory-speed">
                <label htmlFor="memory-speed">
                  Reading speed <strong>{speed.toFixed(2)}×</strong>
                </label>
                <input
                  id="memory-speed"
                  type="range"
                  min={memorySpeed.min}
                  max={memorySpeed.max}
                  step={memorySpeed.step}
                  value={speed}
                  list="memory-speeds"
                  aria-valuetext={speed.toFixed(2) + '×'}
                  onChange={(e) => {
                    preview.current?.();
                    setAudioStatus('');
                    setSpeed(e.target.valueAsNumber);
                  }}
                />
                <datalist id="memory-speeds">
                  <option value={memorySpeed.normal} />
                </datalist>
                <div>
                  <span>0.6×</span>
                  <button
                    type="button"
                    onClick={() => {
                      preview.current?.();
                      setAudioStatus('');
                      setSpeed(memorySpeed.normal);
                    }}
                  >
                    Default 1×
                  </button>
                  <span>1.4×</span>
                </div>
              </div>
            )}
            {id === 'spatial-orientation-iii' && (
              <label className="cube-help-option">
                <input type="checkbox" checked={cubeVisualAid} onChange={(e) => setCubeVisualAid(e.target.checked)} />
                Visual help (easy)<small>Watch the marked cube turn with each spoken instruction.</small>
              </label>
            )}
            {auditory && (
              <>
                <button className="button" onClick={testAudio}>
                  Test sound
                </button>
                <p role="status">{audioStatus}</p>
              </>
            )}
            <button
              className="button start-button"
              disabled={auditory && !('speechSynthesis' in window)}
              onClick={() => {
                preview.current?.();
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                begin(resource.data!, cubeVisualAid, speed);
                navigate(`${base(id)}/play`);
              }}
            >
              Start
            </button>
          </>
        )}
      </LoadState>
      <AdSlot />
    </div>
  );
}
export function AssessmentPlay() {
  const { stage, exercise, mode } = useParams(),
    { run } = useContext(Context);
  if (!valid(stage, exercise, mode)) return <NotFound />;
  if (!run || run.config.contentId !== exercise) return <Navigate replace to={`${base(exercise!)}/intro`} />;
  return <Active run={run} />;
}
function Active({ run }: { run: AssessmentRun }) {
  const [, render] = useState(0),
    last = useRef(performance.now()),
    navigate = useNavigate(),
    audioToken = useRef(0),
    q = run.current,
    def = definitions[run.config.contentId];
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [speechStep, setSpeechStep] = useState({ word: -1, completed: 0 });
  const refresh = () => render((n) => n + 1);
  const updateTime = () => {
    const now = performance.now();
    run.tick((now - last.current) / 1000);
    last.current = now;
  };
  const act = (action: () => void) => {
    updateTime();
    action();
    refresh();
  };
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => !run.finished && currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    last.current = performance.now();
    const tick = setInterval(() => {
      const now = performance.now();
      run.tick((now - last.current) / 1000);
      last.current = now;
      render((n) => n + 1);
    }, 50);
    const pause = () => {
      const now = performance.now();
      run.tick((now - last.current) / 1000);
      last.current = now;
      run.pause();
      render((n) => n + 1);
    };
    const hidden = () => {
      if (document.hidden) pause();
    };
    const unload = (e: BeforeUnloadEvent) => {
      if (!run.finished) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('beforeunload', unload);
    return () => {
      clearInterval(tick);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('beforeunload', unload);
    };
  }, [run]);
  useEffect(() => {
    if (blocker.state === 'blocked') {
      run.pause();
      render((n) => n + 1);
    }
  }, [blocker.state, run]);
  useEffect(() => {
    if (run.phase === 'prepare') setSpeechStep({ word: -1, completed: 0 });
  }, [run.phase, run.index, run.cancelled]);
  useEffect(() => {
    if (run.finished) navigate(`${base(run.config.contentId)}/results`, { replace: true });
  }, [run.finished, run, navigate]);
  useEffect(() => {
    if (run.phase !== 'audio' || run.paused) return;
    const synth = window.speechSynthesis,
      token = ++audioToken.current;
    let cancelled = false,
      timer: ReturnType<typeof setTimeout> | undefined,
      watchdog: ReturnType<typeof setTimeout> | undefined;
    const fail = () => {
      if (cancelled || audioToken.current !== token) return;
      run.failAudio('Sound could not finish. Check audio, then Continue with a new question.');
      render((n) => n + 1);
    };
    if (!synth) {
      fail();
      return;
    }
    const words = run.current.speech ?? [];
    let i = 0;
    if (run.config.contentId === 'acoustic-memory') {
      return speakDigits(
        words,
        run.memorySpeed,
        () => {
          if (!run.paused && !run.finished) {
            run.audioEnded();
            render((n) => n + 1);
          }
        },
        fail,
      );
    }
    setSpeechStep({ word: -1, completed: 0 });
    const speak = () => {
      if (cancelled || run.paused || audioToken.current !== token) return;
      if (i >= words.length) {
        run.audioEnded();
        render((n) => n + 1);
        return;
      }
      const wordIndex = i++;
      if (run.cubeVisualAid) setSpeechStep((step) => ({ ...step, word: wordIndex }));
      const utterance = new SpeechSynthesisUtterance(words[wordIndex]);
      utterance.lang = 'en-GB';
      utterance.rate = 0.9;
      const voices = synth.getVoices();
      utterance.voice =
        voices.find((v) => v.lang.startsWith('en') && v.localService) ??
        voices.find((v) => v.lang.startsWith('en')) ??
        null;
      utterance.onend = () => {
        clearTimeout(watchdog);
        if (cancelled || run.paused || audioToken.current !== token) return;
        if (run.cubeVisualAid) setSpeechStep({ word: wordIndex, completed: wordIndex });
        timer = setTimeout(speak, 450);
      };
      utterance.onerror = fail;
      watchdog = setTimeout(fail, 30000);
      synth.speak(utterance);
    };
    synth.cancel();
    speak();
    return () => {
      cancelled = true;
      audioToken.current++;
      clearTimeout(timer);
      clearTimeout(watchdog);
      synth.cancel();
    };
  }, [run, run.index, run.phase, run.paused, run.cancelled]);
  const submit = (a: Answer) => act(() => run.setAnswer(a));
  const progress = run.phaseLimit
    ? run.phaseElapsed / run.phaseLimit
    : run.config.totalSeconds
      ? run.elapsed / run.config.totalSeconds
      : run.index / run.questions.length;
  return (
    <div className="assessment-play">
      <header className="assessment-hud">
        <span>
          {def.title}
          {run.cubeVisualAid && <small className="practice-badge">Visual help · Easy</small>}
        </span>
        <strong>
          {run.index + 1} / {run.questions.length}
        </strong>
        <span>
          {run.config.totalSeconds ? `Total ${timeLabel(run.config.totalSeconds - run.elapsed)}` : ''}
          {run.phaseLimit ? ` · ${timeLabel(run.phaseLimit - run.phaseElapsed)}` : ''}
        </span>
        <button className="button" onClick={() => act(() => run.pause())}>
          Pause
        </button>
      </header>
      <progress aria-label="Time progress" value={Math.min(1, progress)} max="1" />
      {!run.paused && !confirmFinish && (
        <section className="assessment-task" key={`${q.id}-${run.cancelled}`}>
          {run.phase === 'prepare' && <p className="stimulus-prompt">{q.dials ? q.prompt : 'Prepare for question…'}</p>}
          {run.cubeVisualAid && q.initialFace && q.rotations && (run.phase === 'audio' || run.phase === 'answer') && (
            <GuidedCube
              initialFace={q.initialFace}
              rotations={q.rotations}
              completedTurns={speechStep.completed}
              spokenWord={speechStep.word}
            />
          )}
          {run.phase === 'audio' && !run.cubeVisualAid && (
            <p className="stimulus-prompt" role="status">
              Listen…
            </p>
          )}
          {run.phase === 'exposure' && q.dials && <Instruments dials={q.dials} />}
          {run.phase === 'reading' && (
            <>
              <p className="reading-passage">{q.reading}</p>
              <button className="button" onClick={() => act(() => run.finishReading())}>
                Finished reading
              </button>
            </>
          )}
          {run.phase === 'answer' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                act(() => {
                  if (run.index === run.questions.length - 1 && def.review) {
                    run.pause();
                    setConfirmFinish(true);
                  } else run.next();
                });
              }}
            >
              <p className="question-prompt">{q.dials ? 'Enter six digits, row by row.' : q.prompt}</p>
              {q.clock && <Clock value={q.clock} />} {q.diagram && <PhysicsDiagram value={q.diagram} />}
              {q.fields?.map((field, i) => (
                <AnswerField
                  key={i}
                  field={field}
                  index={i}
                  memory={run.config.contentId === 'acoustic-memory'}
                  value={run.answer.fields[i]}
                  change={(value) => {
                    const fields = [...run.answer.fields];
                    fields[i] = value;
                    submit({ ...run.answer, fields });
                  }}
                />
              ))}
              {q.options && (
                <fieldset className="answer-options">
                  <legend>{q.multiple ? 'Select all that match' : 'Select one answer'}</legend>
                  {q.options.map((option, i) => (
                    <label key={i} className={`answer-option ${run.answer.choices.includes(i) ? 'selected' : ''}`}>
                      <input
                        type={q.multiple ? 'checkbox' : 'radio'}
                        name={`answer-${q.id}`}
                        checked={run.answer.choices.includes(i)}
                        onChange={() =>
                          submit({
                            ...run.answer,
                            choices: q.multiple
                              ? run.answer.choices.includes(i)
                                ? run.answer.choices.filter((v) => v !== i)
                                : [...run.answer.choices, i]
                              : [i],
                          })
                        }
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </fieldset>
              )}
              <div className="assessment-actions">
                {def.review && (
                  <button
                    type="button"
                    className="button"
                    disabled={run.index === 0}
                    onClick={() => act(() => run.previous())}
                  >
                    Previous
                  </button>
                )}
                <button className="button start-button" type="submit">
                  {run.index === run.questions.length - 1 ? 'Finish' : 'Next'}
                </button>
              </div>
            </form>
          )}
        </section>
      )}
      {!run.paused && !confirmFinish && (
        <button
          className="button finish-session"
          onClick={() =>
            act(() => {
              run.pause();
              setConfirmFinish(true);
            })
          }
        >
          Finish session
        </button>
      )}
      {(run.paused || confirmFinish) && (
        <div
          className="assessment-pause"
          role="dialog"
          aria-modal="true"
          aria-label={confirmFinish ? 'Finish session' : 'Paused'}
        >
          <h2>{confirmFinish ? 'Finish session?' : 'Paused'}</h2>
          {run.audioError && <p role="alert">{run.audioError}</p>}
          {!confirmFinish && (q.speech || q.dials) && <p>The interrupted question will be replaced.</p>}
          {blocker.state === 'blocked' ? (
            <>
              <button className="button" onClick={() => blocker.reset()}>
                Stay
              </button>
              <button className="button" onClick={() => blocker.proceed()}>
                Leave
              </button>
            </>
          ) : confirmFinish ? (
            <>
              <button
                className="button"
                onClick={() => {
                  setConfirmFinish(false);
                  act(() => run.resume());
                }}
              >
                Continue session
              </button>
              <button className="button" onClick={() => act(() => run.finish())}>
                Finish
              </button>
            </>
          ) : (
            <>
              <button className="button start-button" onClick={() => act(() => run.resume())}>
                Continue
              </button>
              <Link className="button" to="/wapa/stages/1">
                Exit
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
function AnswerField({
  field,
  index,
  memory,
  value,
  change,
}: {
  field: Field;
  memory: boolean;
  index: number;
  value: string;
  change: (value: string) => void;
}) {
  if (field.options)
    return (
      <fieldset className="answer-options">
        <legend>{field.label}</legend>
        {field.options.map((option) => (
          <label className={`answer-option ${value === option ? 'selected' : ''}`} key={option}>
            <input type="radio" name={`part-${index}`} checked={value === option} onChange={() => change(option)} />
            <span>{option}</span>
          </label>
        ))}
      </fieldset>
    );
  return (
    <label className="answer-field">
      <span>{field.label}</span>
      <input
        autoFocus={index === 0}
        aria-label={field.label}
        autoComplete="off"
        spellCheck={false}
        inputMode={memory ? 'text' : field.format === 'sequence' ? 'numeric' : 'text'}
        placeholder={
          field.format === 'clock'
            ? 'HH:MM'
            : field.format === 'sequence'
              ? Array(field.expected.length).fill('–').join(' ')
              : ''
        }
        value={value}
        onChange={(e) =>
          change(memory ? e.target.value.replace(/[^0-9?]/g, '').slice(0, field.expected.length) : e.target.value)
        }
      />
    </label>
  );
}
export function AssessmentResults() {
  const { stage, exercise, mode } = useParams(),
    { run } = useContext(Context);
  if (!valid(stage, exercise, mode)) return <NotFound />;
  if (!run || run.config.contentId !== exercise || !run.finished)
    return (
      <div className="page">
        <h1>No completed session</h1>
        <Link className="button" to={`${base(exercise!)}/intro`}>
          Start practice
        </Link>
      </div>
    );
  const result = run.results();
  return (
    <div className="page assessment-results">
      <h1>{definitions[run.config.contentId].title}</h1>
      {run.cubeVisualAid && <p className="practice-badge">Visual help · Easy · Assisted practice result</p>}
      <div className="assessment-score">
        <strong>
          {result.earned} / {result.possible}
        </strong>
        <span>
          {exercise === 'acoustic-memory'
            ? 'Digits in the right position · ' + run.memorySpeed.toFixed(2) + '×'
            : 'Points'}
        </span>
      </div>
      <p>
        {result.correct} / {run.questions.length} correct · {result.unanswered} unanswered · {timeLabel(run.elapsed)}
        {run.cancelled ? ` · ${run.cancelled} interrupted attempts replaced` : ''}
      </p>
      <div className="assessment-actions">
        <Link className="button" to={`${base(exercise!)}/intro`}>
          Try again
        </Link>
        <Link className="button" to="/wapa/stages/1">
          Stage 1
        </Link>
      </div>
      <details className="answer-review">
        <summary>Review answers</summary>
        {exercise === 'acoustic-memory' && (
          <p>Your digits are on top. Below, ✓ means correct and a number shows the expected digit.</p>
        )}
        {run.questions.map((q, i) => (
          <article key={`${q.id}-${i}`}>
            <h3>
              {i + 1}. {result.marks[i].earned} / {result.marks[i].possible}
            </h3>
            <p className="question-prompt">{q.prompt}</p>
            {exercise === 'acoustic-memory' ? (
              <div className="memory-review">
                {Array.from(q.fields![0].expected, (digit, j) => {
                  const typed = run.answers[i].fields[0][j] ?? '–';
                  return (
                    <span
                      key={j}
                      className={typed === digit ? 'hit' : 'miss'}
                      aria-label={`Position ${j + 1}, entered ${typed}, expected ${digit}`}
                    >
                      <b>{typed}</b>
                      {typed === digit ? '✓' : digit}
                    </span>
                  );
                })}
              </div>
            ) : (
              <>
                <p>
                  Your answer:{' '}
                  {q.fields
                    ? run.answers[i].fields.map((v) => v || '—').join(' · ')
                    : run.answers[i].choices.map((j) => q.options?.[j]).join(' · ') || '—'}
                </p>
                <p>
                  Correct:{' '}
                  {q.fields
                    ? q.fields.map((f) => `${f.label}: ${f.expected}`).join(' · ')
                    : q.correct?.map((j) => q.options?.[j]).join(' · ')}
                </p>
                <p>{q.explanation}</p>
              </>
            )}
          </article>
        ))}
      </details>
      <AdSlot />
    </div>
  );
}
