import { Link, useParams } from 'react-router-dom';
import { isPracticeId } from '../features/handEye/config';
import type { Color, ConcentrationResult, ModeResult } from '../features/handEye/types';
import { PRACTICE_ORDER } from '../features/handEye/types';
import { en, modeCopy } from '../i18n/en';
import { AdSlot, Breadcrumb, Icon, NotFound, timeLabel } from './components';
import { usePracticeSession } from './SessionContext';
import { aggregateResults, responseStatistics } from './results';

function percentage(success: number, total: number) { return total > 0 ? `${(success / total * 100).toFixed(1)}%` : en.noData; }
function Metric({ label, value, small = false }: { label: string; value: string | number; small?: boolean }) { return <div className={`metric ${small ? 'metric-small' : ''}`}><span>{label}</span><strong>{value}</strong></div>; }

export function ResultsPage() {
  const { stage = '1', exercise = 'hand-eye', mode = '' } = useParams();
  const { session } = usePracticeSession();
  if (!isPracticeId(mode)) return <NotFound/>;
  const base = `/wapa/stages/${stage}/${exercise}`;
  const results = session?.practice === mode ? session.results : [];
  const full = mode === 'full-practice';
  const complete = results.length === (full ? PRACTICE_ORDER.length : 1);
  if (!complete) return <div className="page narrow notice-panel"><Icon name="plane" size={44}/><h1>{en.noResultsTitle}</h1><p>{en.noResultsBody}</p><Link className="button" to={`${base}/${mode}/intro`}>{en.start}<Icon/></Link><Link className="text-link" to={base}>{en.backExercise}</Link></div>;
  const aggregate = aggregateResults(results);
  return <div className="page results-page"><Breadcrumb items={[{ label: `${en.stage} ${stage}`, to: `/wapa/stages/${stage}` }, { label: en.exerciseTitle, to: base }, { label: modeCopy[mode].title }]}/><header className="page-heading results-heading"><div><p className="eyebrow">{en.resultsEyebrow} / {modeCopy[mode].title}</p><h1>{en.resultsTitle}</h1><p>{en.resultsBody}</p></div><span className="completion-stamp"><Icon name="check" size={30}/>{en.finishedTitle}</span></header>
    <div className="headline-metrics"><Metric label={en.accuracy} value={percentage(aggregate.inTarget, aggregate.duration)}/><Metric label={en.targetTime} value={`${aggregate.inTarget.toFixed(1)} ${en.seconds}`}/><Metric label={en.falls} value={aggregate.falls}/><Metric label={en.duration} value={timeLabel(aggregate.duration)}/></div>
    <div className="result-time-bar" aria-label={`${en.onTarget} ${aggregate.inTarget.toFixed(1)} ${en.seconds}, ${en.offTarget} ${aggregate.outOfTarget.toFixed(1)} ${en.seconds}, ${en.offBoard} ${aggregate.offBoard.toFixed(1)} ${en.seconds}`}><span className="in-target" style={{ width: `${aggregate.inTarget / aggregate.duration * 100}%` }}/><span className="out-target" style={{ width: `${aggregate.outOfTarget / aggregate.duration * 100}%` }}/><span className="off-board" style={{ width: `${aggregate.offBoard / aggregate.duration * 100}%` }}/></div>
    <div className="result-legend"><span><i className="in-target"/>{en.onTarget}</span><span><i className="out-target"/>{en.offTarget}</span><span><i className="off-board"/>{en.offBoard}</span></div>
    <div className="secondary-metrics"><Metric small label={en.respawns} value={aggregate.respawns}/><Metric small label={en.longest} value={`${aggregate.longestStreak.toFixed(1)} ${en.seconds}`}/><Metric small label={en.deviation} value={aggregate.meanDeviation === null ? en.noData : `${aggregate.meanDeviation.toFixed(2)} ${en.deviationUnit}`}/></div>
    {full && <><section className="result-section"><div className="section-heading"><div><p className="eyebrow">{en.aggregate}</p><h2>{en.comparisons}</h2></div></div><div className="comparison-grid"><Comparison title={en.balanceComparison} results={results.filter(result => result.mode === 'normal' || result.mode === 'reversed')}/><Comparison title={en.focusComparison} results={results.filter(result => result.mode === 'concentration' || result.mode === 'mixed')}/></div></section>{aggregate.concentration && <ColorResults result={aggregate.concentration}/>}<section className="result-section"><div className="section-heading"><h2>{en.modeBreakdowns}</h2></div><div className="mode-results">{results.map((result, index) => <details key={result.mode} open={index === 0}><summary><span><b>0{index + 1}</b>{modeCopy[result.mode].title}</span><span>{percentage(result.inTarget, result.duration)}<Icon size={18}/></span></summary><div className="mode-result-content"><div className="secondary-metrics"><Metric small label={en.targetTime} value={`${result.inTarget.toFixed(1)} ${en.seconds}`}/><Metric small label={en.falls} value={result.falls}/><Metric small label={en.respawns} value={result.respawns}/><Metric small label={en.longest} value={`${result.longestStreak.toFixed(1)} ${en.seconds}`}/><Metric small label={en.deviation} value={result.meanDeviation === null ? en.noData : `${result.meanDeviation.toFixed(2)} ${en.deviationUnit}`}/></div><SegmentResults result={result}/>{result.concentration && <ColorResults result={result.concentration}/>}</div></details>)}</div></section></>}
    {!full && <><SegmentResults result={results[0]}/>{results[0].concentration && <ColorResults result={results[0].concentration}/>}</>}
    <div className="results-actions"><Link className="button" to={`${base}/${mode}/intro`}>{full ? en.retryFull : en.retryPractice}<Icon name="reverse"/></Link><Link className="button button-quiet" to={base}>{en.backExercise}</Link><Link className="text-link" to="/wapa/stages/1">{en.backStage}<Icon size={17}/></Link></div><p className="memory-note">{en.resultMemory}</p><AdSlot/>
  </div>;
}

function SegmentResults({ result }: { result: ModeResult }) {
  return <section className="result-section"><div className="section-heading"><div><h2>{en.breakdown}</h2><p>{en.breakdownText}</p></div></div><div className="table-scroll"><table className="segment-table"><thead><tr><th scope="col">{en.target}</th><th scope="col">{en.targetTime}</th><th scope="col">{en.offTarget}</th><th scope="col">{en.offBoard}</th><th scope="col">{en.falls}</th><th scope="col">{en.accuracyShort}</th></tr></thead><tbody>{result.segments.map(segment => <tr key={segment.segment}><th scope="row"><span className="segment-number">{segment.segment}</span></th><td><div className="table-target-time"><span>{segment.inTarget.toFixed(1)} / {segment.duration.toFixed(1)} {en.seconds}</span><div className="mini-bar"><span style={{ width: `${segment.inTarget / segment.duration * 100}%` }}/></div></div></td><td>{segment.outOfTarget.toFixed(1)} {en.seconds}</td><td>{segment.offBoard.toFixed(1)} {en.seconds}</td><td>{segment.falls}</td><td><strong>{percentage(segment.inTarget, segment.duration)}</strong></td></tr>)}</tbody></table></div></section>;
}

function ColorResults({ result }: { result: ConcentrationResult }) {
  const responses = responseStatistics(result.reactions);
  const closed = result.correct + result.wrong + result.missed;
  return <section className="result-section color-results"><div className="section-heading"><div><p className="eyebrow">{en.colorTask}</p><h2>{en.signalResults}</h2></div><div className="signal-score"><span>{en.signalAccuracy}</span><strong>{percentage(result.correct, closed)}</strong></div></div><div className="signal-counts"><Metric small label={en.presented} value={result.presented}/><Metric small label={en.correct} value={result.correct}/><Metric small label={en.wrong} value={result.wrong}/><Metric small label={en.missed} value={result.missed}/><Metric small label={en.cancelled} value={result.cancelled}/></div><p className="muted-note">{en.cancelledNote}</p>{responses ? <div className="response-metrics"><Metric small label={en.averageRt} value={`${Math.round(responses.average)} ${en.ms}`}/><Metric small label={en.medianRt} value={`${Math.round(responses.median)} ${en.ms}`}/><Metric small label={en.fastestRt} value={`${Math.round(responses.fastest)} ${en.ms}`}/><Metric small label={en.slowestRt} value={`${Math.round(responses.slowest)} ${en.ms}`}/></div> : <p className="no-responses">{en.noResponses}</p>}<div className="color-breakdown"><h3>{en.colorBreakdown}</h3>{(['red', 'green', 'yellow'] as Color[]).map(color => { const data = result.byColor[color]; const scored = data.presented - data.cancelled; return <div className="color-result-row" key={color}><span><i className={`color-dot ${color}`}/>{en[color]}</span><div className="mini-bar"><span style={{ width: `${scored ? data.correct / scored * 100 : 0}%` }}/></div><strong>{percentage(data.correct, scored)}</strong><small>{data.correct} / {scored}</small></div>; })}</div></section>;
}

function Comparison({ title, results }: { title: string; results: ModeResult[] }) {
  return <div className="comparison"><h3>{title}</h3>{results.map(result => <div className="comparison-row" key={result.mode}><span>{modeCopy[result.mode].title}</span><strong>{percentage(result.inTarget, result.duration)}</strong><div className="mini-bar"><span style={{ width: `${result.inTarget / result.duration * 100}%` }}/></div></div>)}</div>;
}
