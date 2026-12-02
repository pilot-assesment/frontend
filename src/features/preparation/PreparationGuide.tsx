import { useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { AdSlot, Breadcrumb, NotFound } from '../../ui/components';
import { plan, stageFour, stageThree } from './content';
import type { GuideCard, GuideSection } from './content';
import { clueCards, debrief, drills, flightRows } from './drills';
import { questionCount, questionGroups } from './questions';
import { REVIEWED, sources } from './sources';
import type { SourceId, SourceKind } from './sources';
import './preparation.css';
import { guideTopics } from '../../seo/content';

function SourceLinks({ ids }: { ids?: SourceId[] }) {
  if (!ids?.length) return null;
  return <p className="prep-citations">Sources: {ids.map((id, index) => <span key={id}>{index > 0 && ' · '}<a href={sources[id].url} target="_blank" rel="noopener noreferrer">{sources[id].title}</a></span>)}</p>;
}

function CardBody({ card }: { card: GuideCard }) {
  return <>{card.kind && <span className="prep-label">{card.kind}</span>}{card.paragraphs?.map(text => <p key={text}>{text}</p>)}{card.bullets && <ul>{card.bullets.map(text => <li key={text}>{text}</li>)}</ul>}<SourceLinks ids={card.sources}/></>;
}

function Section({ section }: { section: GuideSection }) {
  return <><h2>{section.title}</h2>{section.intro && <p>{section.intro}</p>}<div className="prep-stack">{section.cards.map(card => <details className="prep-card" key={card.title}><summary>{card.title}</summary><div className="prep-body"><CardBody card={card}/></div></details>)}</div></>;
}

function GroupPractice() {
  return <><h2>4 group exercises</h2><p>Original practice tasks. Work with other people when possible; these are not reproductions of Wizz Air’s assessment.</p><div className="prep-stack">{drills.map((card, index) => <details className="prep-card" key={card.title}><summary>{card.title}</summary><div className="prep-body"><CardBody card={card}/>{index === 0 && <>
    <div className="prep-table-wrap"><table><caption>Public departure board</caption><thead><tr>{['Aircraft', 'Departure', 'Colour', 'Cargo', 'Destination'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{flightRows.map(row => <tr key={row[0]}><th scope="row">{row[0]}</th><td>{row[1]}</td><td>?</td><td>?</td><td>?</td></tr>)}</tbody></table></div>
    <h3>Private clue cards</h3><p>Distribute every card. Each participant opens only their own cards; copy them onto paper if sharing a screen.</p><div className="prep-clues">{clueCards.map((clues, i) => <details key={i}><summary>Card {String.fromCharCode(65 + i)}</summary><ul>{clues.map(clue => <li key={clue}>{clue}</li>)}</ul></details>)}</div>
    <details className="prep-answer"><summary>Solution & explanation</summary><p>Red is first, blue second and white last. Green immediately precedes yellow, so they occupy the third and fourth slots. The cargo clues and destination clues complete the table.</p><div className="prep-table-wrap"><table><caption>Completed departure board</caption><thead><tr>{['Aircraft', 'Departure', 'Colour', 'Cargo', 'Destination'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{flightRows.map(row => <tr key={row[0]}>{row.map((cell, i) => i === 0 ? <th scope="row" key={i}>{cell}</th> : <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div><p>Medicine: Cedar. Latest departure not going to Dublin: Delta at 08:45.</p></details>
  </>}</div></details>)}</div><details className="prep-card prep-debrief"><summary>Debrief every exercise</summary><div className="prep-body"><p>Ask the observer for examples of behaviour, not a prediction of who would pass.</p><ul>{debrief.map(text => <li key={text}>{text}</li>)}</ul></div></details></>;
}

function QuestionBank() {
  const [category, setCategory] = useState('all');
  const groups = category === 'all' ? questionGroups : questionGroups.filter(group => group.id === category);
  return <><h2>{questionCount} interview practice questions</h2><p>Try answering aloud before opening the guidance. “Reported topic” means a candidate mentioned that subject; the wording, follow-up prompts and coaching here are ours.</p><div className="prep-filters" aria-label="Question categories"><button className="button button-small" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>All ({questionCount})</button>{questionGroups.map(group => <button key={group.id} className="button button-small" aria-pressed={category === group.id} onClick={() => setCategory(group.id)}>{group.title} ({group.questions.length})</button>)}</div>
    {groups.map(group => <section className="prep-question-group" key={group.id}><h3>{group.title}</h3>{group.questions.map(question => <details className="prep-card" key={question.prompt}><summary>{question.prompt}</summary><div className="prep-body"><span className="prep-label">{question.reported ? 'Reported topic · our wording' : 'Our practice question'}</span><p>{question.guidance}</p><p><strong>Follow-up:</strong> {question.followUp}</p><SourceLinks ids={question.reported}/>{question.references && <><small>Background reading for the explanation:</small><SourceLinks ids={question.references}/></>}</div></details>)}</section>)}
  </>;
}

function MockInterview() {
  return <><h2>Mock interview</h2><p>Our 20-minute rehearsal for two people. This duration and sequence are practice choices, not the official interview format.</p><ol className="prep-mock">
    <li><strong>2 minutes · Introduction.</strong> Introduce yourself and explain why you chose professional flying.</li>
    <li><strong>3 minutes · Motivation.</strong> Why Wizz Air and this academy? What did you research? Ask a follow-up about a trade-off.</li>
    <li><strong>5 minutes · Experience.</strong> Pick two examples: disagreement, pressure, mistake or feedback. Ask what the candidate personally did and learned.</li>
    <li><strong>4 minutes · Understanding.</strong> Choose two aviation-foundation questions and one mental-maths question. Ask the candidate to explain their reasoning.</li>
    <li><strong>3 minutes · Commitment.</strong> Discuss training challenges and the candidate’s practical plan.</li>
    <li><strong>3 minutes · Reflection and questions.</strong> Review the group task and let the candidate ask the panel a question.</li>
  </ol><details className="prep-card"><summary>Review the rehearsal</summary><div className="prep-body"><ul><li>Was the answer responsive to the actual question?</li><li>Were personal examples concrete and believable?</li><li>Could the candidate explain the facts they introduced?</li><li>Did they distinguish knowledge from uncertainty?</li><li>Was their English understandable without a memorised speech?</li><li>Which answer needs better evidence, and which needs to be shorter?</li></ul><p>Agree on two improvements and repeat those answers with different wording. Do not assign an invented WAPA pass score.</p></div></details></>;
}

function Resources() {
  const kinds: SourceKind[] = ['Official', 'Candidate report', 'Commercial', 'Learning reference'];
  return <><h2>Sources & preparation sites</h2><p>Reviewed {REVIEWED}. Public pages and accessible comments were checked; this is not every post on the internet. Private groups, paid question banks and inaccessible material are not covered.</p>
    <details className="prep-card"><summary>How to use the evidence</summary><div className="prep-body"><ul><li>Official pages establish the published process. Your current invitation resolves your own arrangements.</li><li>Candidate accounts are unverified snapshots. Similar stories can describe different dates or routes; cross-posts are not independent evidence.</li><li>Commercial pages describe what a seller offers. We have not tested the paid products or established that they improve selection outcomes.</li><li>Our drills and answer guidance are original preparation material, not official questions, scoring rules or a guarantee of success.</li></ul><p>There is no reliable public basis here for ranking the most frequent questions or estimating your probability of passing.</p></div></details>
    <details className="prep-card"><summary>Before paying for preparation</summary><div className="prep-body"><p>Ask whether the material covers the current WAPA ab-initio route, whether Stage 3 includes real interaction, whether interview feedback is human or automated, and what is included in the access period. Try a sample before choosing.</p><p>Several Wizz Air packages also cover qualified-pilot selection. A320 technical banks and simulator profiles do not automatically make them suitable for this academy interview.</p><p>Wizz Air says third-party preparation is optional and is not endorsed by its recruitment teams.</p><SourceLinks ids={['independence']}/></div></details>
    {kinds.map(kind => <section className="prep-source-group" key={kind}><h3>{kind}</h3>{Object.entries(sources).filter(([, source]) => source.kind === kind).map(([id, source]) => <article className="prep-source" key={id}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a><p>{source.note}</p></article>)}</section>)}
  </>;
}

export function PreparationGuide({ stage }: { stage: '3' | '4' }) {
  const [params] = useSearchParams();
  const { section: routeSection } = useParams();
  const sections = stage === '3' ? stageThree : stageFour;
  const tabs = guideTopics[stage];
  const requested = params.get('section');
  const legacy = tabs.find(tab=>tab.id===requested);
  if (!routeSection && legacy && legacy.slug) return <Navigate replace to={`/wapa/stages/${stage}/${legacy.slug}`}/>;
  const topic = tabs.find(tab=>tab.slug===(routeSection ?? ''));
  if (!topic) return <NotFound/>;
  const selected = topic.id;
  const section = selected === 'plan' ? plan : sections.find(item => item.id === selected);
  return <div className="page preparation-page"><Breadcrumb items={[{label:"WAPA",to:"/wapa"},...(routeSection?[{label:`Stage ${stage}`,to:`/wapa/stages/${stage}`}]:[])]}/><h1>WAPA Stage {stage} · {stage === '3' ? 'Group exercise' : 'Personal interview'}</h1><p className="prep-intro">WAPA preparation · {REVIEWED}</p>
    <nav className="prep-nav" aria-label={`Stage ${stage} preparation topics`}>{tabs.map((tab, index) => <Link className={`menu-button pastel-${index % 4 + 1}`} aria-current={selected === tab.id ? 'page' : undefined} key={tab.id} to={`/wapa/stages/${stage}${tab.slug ? '/'+tab.slug : ''}`}>{tab.label}</Link>)}</nav>
    <section id="prep-content" className="prep-content" key={`${stage}-${selected}`}>{section && <Section section={section}/>} {selected === 'practice' && <GroupPractice/>}{selected === 'questions' && <QuestionBank/>}{selected === 'mock' && <MockInterview/>}{selected === 'sources' && <Resources/>}</section>
    <Link className="button button-quiet prep-next" to={`/wapa/stages/${stage === '3' ? '4' : '3'}`}>Stage {stage === '3' ? '4 · Personal interview' : '3 · Group exercise'}</Link><AdSlot/>
  </div>;
}
