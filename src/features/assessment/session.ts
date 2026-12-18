import { normaliseSpeed } from './memory';
import { definitions } from './config';
import { emptyAnswer, generate, mark } from './generators';
import type { Answer, AssessmentConfig, Phase, Question } from './types';

/** A browser-independent state machine. All time is active time in seconds. */
export class AssessmentRun {
  questions: Question[];
  answers: Answer[];
  index = 0;
  phase: Phase = 'answer';
  phaseElapsed = 0;
  elapsed = 0;
  paused = false;
  cancelled = 0;
  audioError: string | null = null;
  revision = 0;
  private replaceOnResume = false;
  readonly cubeVisualAid: boolean;
  readonly memorySpeed: number;
  constructor(readonly config: AssessmentConfig, readonly random: () => number = Math.random, options: { cubeVisualAid?: boolean; memorySpeed?: number } = {}) {
    this.memorySpeed = normaliseSpeed(options.memorySpeed);
    this.cubeVisualAid = config.contentId === 'spatial-orientation-iii' && options.cubeVisualAid === true;
    this.questions = generate(config, random);
    this.answers = this.questions.map(emptyAnswer);
    this.enterQuestion();
  }
  get current(): Question { return this.questions[this.index]; }
  get answer(): Answer { return this.answers[this.index]; }
  get finished() { return this.phase === 'finished'; }
  get phaseLimit(): number { return this.phase === 'prepare' ? this.config.prepareSeconds : this.phase === 'exposure' ? this.config.exposureSeconds : this.phase === 'reading' ? this.config.readingSeconds : this.phase === 'answer' ? this.config.answerSeconds : 0; }
  private enterQuestion() { this.phaseElapsed = 0; this.phase = this.current.reading ? 'reading' : this.current.speech || this.current.dials ? 'prepare' : 'answer'; this.revision++; }
  tick(seconds: number) {
    if (this.paused || this.finished || seconds <= 0 || !Number.isFinite(seconds)) return;
    let remaining = seconds;
    while (remaining > 0 && !this.finished) {
      const totalLeft = this.config.totalSeconds ? this.config.totalSeconds - this.elapsed : Infinity;
      const phaseLeft = this.phaseLimit ? this.phaseLimit - this.phaseElapsed : Infinity;
      const step = Math.min(remaining, totalLeft, phaseLeft);
      this.elapsed += step; this.phaseElapsed += step; remaining -= step;
      if (this.config.totalSeconds && this.elapsed >= this.config.totalSeconds - 1e-8) { this.finish(); break; }
      if (this.phaseLimit && this.phaseElapsed >= this.phaseLimit - 1e-8) {
        if (this.phase === 'prepare') this.changePhase(this.current.speech ? 'audio' : 'exposure');
        else if (this.phase === 'exposure' || this.phase === 'reading') this.changePhase('answer');
        else this.next();
      } else break;
    }
    this.revision++;
  }
  private changePhase(phase: Phase) { this.phase = phase; this.phaseElapsed = 0; this.revision++; }
  audioEnded() { if (this.phase === 'audio' && !this.paused && !this.audioError) this.changePhase('answer'); }
  failAudio(message: string) { this.audioError = message; this.pause(); }
  setAnswer(answer: Answer) { if (!this.paused && this.phase === 'answer') { this.answers[this.index] = structuredClone(answer); this.revision++; } }
  next() {
    if (this.paused || this.phase !== 'answer') return;
    if (this.index === this.questions.length - 1) this.finish(); else { this.index++; this.enterQuestion(); }
  }
  previous() { if (!this.paused && this.phase === 'answer' && definitions[this.config.contentId].review && this.index > 0) { this.index--; this.enterQuestion(); } }
  finishReading() { if (!this.paused && this.phase === 'reading') this.changePhase('answer'); }
  finish() { this.phase = 'finished'; this.paused = false; this.revision++; }
  pause() {
    if (this.finished || this.paused) return;
    this.paused = true;
    this.replaceOnResume = !!(this.current.speech || this.current.dials);
    this.revision++;
  }
  resume() {
    if (!this.paused || this.finished) return;
    if (this.replaceOnResume) {
      const replacement = generate(this.config, this.random)[this.index];
      this.questions[this.index] = replacement; this.answers[this.index] = emptyAnswer(replacement);
      this.cancelled++; this.enterQuestion(); this.replaceOnResume = false;
    }
    this.audioError = null; this.paused = false; this.revision++;
  }
  results() {
    const marks = this.questions.map((q,i)=>mark(q,this.answers[i]));
    return { marks, earned: marks.reduce((s,m)=>s+m.earned,0), possible: marks.reduce((s,m)=>s+m.possible,0), correct: marks.filter(m=>m.correct).length, unanswered: marks.filter(m=>!m.answered).length };
  }
}
