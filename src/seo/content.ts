export const SITE = 'https://freepilottest.com';
export const BRAND = 'Free Pilot Test';
export const INDEPENDENCE = 'Independent practice. Not affiliated with or endorsed by Wizz Air or TestAir360; these are not official exam questions.';
export const packages = [{ slug: 'wapa', label: 'WAPA', name: 'Wizz Air Pilot Academy preparation' }];
export interface SearchPage { path: string; label: string; title: string; description: string; parent?: string }
const page = (path: string, label: string, title: string, description: string, parent?: string): SearchPage => ({ path, label, title: `${title} | ${BRAND}`, description, parent });
export const stages = [
  page('/wapa/stages/1', 'Stage 1', 'WAPA Stage 1 – Pilot Aptitude Test Practice', 'Practise WAPA Stage 1 skills with free pilot aptitude tests: mental arithmetic, spatial orientation, memory, hand-eye coordination, English, maths and physics.', '/wapa'),
  page('/wapa/stages/2', 'Stage 2', 'WAPA Stage 2 – Psychological Assessment Practice', 'Prepare for WAPA Stage 2 with flight multitasking, cognitive exercises and self-reflection questionnaires. Free, independent pilot assessment practice.', '/wapa'),
  page('/wapa/stages/3', 'Stage 3', 'WAPA Stage 3 – Group Exercise Preparation', 'Prepare for the WAPA Stage 3 group exercise: candidate experiences, teamwork guidance and four group practice tasks for Wizz Air Pilot Academy applicants.', '/wapa'),
  page('/wapa/stages/4', 'Stage 4', 'WAPA Stage 4 – Interview Preparation', 'Prepare for the WAPA Stage 4 personal interview with 48 practice questions, answer guidance and a mock interview for Wizz Air Pilot Academy applicants.', '/wapa'),
];
const exercises: [string, string, string, string][] = [
  ['1', 'mental-arithmetic', 'Mental Arithmetic', 'Practise mental arithmetic for pilot aptitude tests with spoken calculations. Listen, calculate without a calculator and review your answers after practice.'],
  ['1', 'concentration', 'Concentration', 'Train attention and rule switching with timed concentration questions. Apply number rules accurately and review your answers for WAPA Stage 1 preparation.'],
  ['1', 'analytical-thinking', 'Analytical Thinking', 'Practise analytical thinking for pilot aptitude tests. Compare options, identify relationships and build accurate reasoning under time pressure.'],
  ['1', 'spatial-orientation-ii', 'Spatial Orientation II', 'Practise spatial orientation with rotated clock faces for WAPA Stage 1. Use the single numeral to orient the clock and enter the time shown by its hands.'],
  ['1', 'spatial-orientation-iii', 'Cube Rotation', 'Practise mental cube rotation with spoken instructions for WAPA Stage 1. An optional easy mode shows the cube turning to help you learn spatial orientation.'],
  ['1', 'visual-perception', 'Visual Perception', 'Train visual perception for pilot aptitude tests. Observe briefly displayed information and answer accurately within the practice time limits.'],
  ['1', 'acoustic-memory', 'Acoustic Memory', 'Practise auditory memory for pilot aptitude tests. Listen to spoken information, recall the details and review your answers after the session.'],
  ['1', 'hand-eye', 'Hand-Eye Coordination', 'Practise pilot hand-eye coordination with a ball-balancing task. Train control, multitasking and reversed controls in free WAPA Stage 1 practice modes.'],
  ['1', 'english-vocabulary', 'English Vocabulary', 'Practise English vocabulary for pilot aptitude preparation. Answer multiple-choice questions and review the explanations to build your understanding.'],
  ['1', 'english-grammar', 'English Grammar', 'Practise English grammar for pilot aptitude preparation. Work through questions on sentence structure and usage, then review the answer explanations.'],
  ['1', 'english-comprehension', 'English Comprehension', 'Practise English reading comprehension for pilot aptitude preparation. Read passages, interpret their meaning and review your answers.'],
  ['1', 'mathematics-logics', 'Mathematics and Logic', 'Practise maths and logical reasoning for WAPA Stage 1 and pilot aptitude tests. Work through problems and review the reasoning behind each answer.'],
  ['1', 'physics', 'Physics', 'Practise physics for pilot aptitude preparation. Build understanding through questions and explanations covering the physical principles used in the exercises.'],
  ['2', 'personality', 'Personality Questionnaire', 'Explore a pilot preparation personality questionnaire. Practise the response format and reflect honestly; there are no right answers or invented pass scores.'],
  ['2', 'flight-multitasking', 'Flight Multitasking', 'Practise flight multitasking for WAPA Stage 2. Monitor instruments and traffic, remember radio messages and manage concurrent tasks in two practice flights.'],
  ['2', 'cognitive-foundation', 'Cognitive Foundation', 'Practise cognitive skills for WAPA Stage 2 with reasoning, perception and memory questions. Review your performance across six practice sections.'],
  ['2', 'motivation', 'Motivation Questionnaire', 'Reflect on motivation for pilot training with a free practice questionnaire. Explore your preferences honestly without a fabricated aptitude or pass score.'],
];
export const exercisePages = exercises.map(([stage, slug, label, description]) => page(`/wapa/stages/${stage}/${slug}`, label, `${label} – Pilot Aptitude Practice`, description, `/wapa/stages/${stage}`));
export const guideTopics: Record<string, { id: string; slug: string; label: string; description: string }[]> = {
  '3': [
    { id: 'expect', slug: '', label: 'What to expect', description: stages[2].description },
    { id: 'teamwork', slug: 'teamwork', label: 'Teamwork & English', description: 'Practise clear English, shared reasoning and constructive teamwork for the WAPA group exercise. Learn how to contribute, listen and help a group reach a decision.' },
    { id: 'practice', slug: 'group-exercises', label: '4 group exercises', description: 'Try four original WAPA group exercise practice tasks, including a shared-information puzzle. Rehearse collaboration and use the debrief to improve.' },
    { id: 'plan', slug: 'preparation-plan', label: '7-day plan', description: 'Follow a seven-day WAPA Stage 3 preparation plan with teamwork practice, English discussion and reflection before the group assessment.' },
    { id: 'sources', slug: 'sources', label: 'Sources & prep sites', description: 'Explore official WAPA guidance, candidate experiences and preparation resources, with source limitations clearly identified.' },
  ],
  '4': [
    { id: 'expect', slug: '', label: 'What to expect', description: stages[3].description },
    { id: 'answers', slug: 'answer-guidance', label: 'Answer guidance', description: 'Prepare honest, specific answers for a pilot academy interview. Practise explaining your motivation, experiences and learning without memorising a script.' },
    { id: 'questions', slug: 'interview-questions', label: '48 interview questions', description: 'Practise 48 WAPA interview questions covering motivation, teamwork, aviation foundations and mental maths, with answer guidance and follow-up prompts.' },
    { id: 'mock', slug: 'mock-interview', label: 'Mock interview', description: 'Rehearse a 20-minute WAPA practice interview with a partner. Cover motivation, personal examples, aviation understanding and questions for the panel.' },
    { id: 'plan', slug: 'preparation-plan', label: '7-day plan', description: 'Use a seven-day WAPA Stage 4 preparation plan to research the academy, build personal examples and practise clear interview answers.' },
    { id: 'sources', slug: 'sources', label: 'Sources & prep sites', description: 'Find official WAPA interview guidance, candidate reports and preparation resources. Distinguish reported experiences from original practice material.' },
  ],
};
export const guidePages = Object.entries(guideTopics).flatMap(([stage, topics]) => topics.filter(topic => topic.slug).map(topic => page(`/wapa/stages/${stage}/${topic.slug}`, topic.label, `WAPA Stage ${stage} – ${topic.label}`, topic.description, `/wapa/stages/${stage}`)));
export const searchPages: SearchPage[] = [
  page('/', BRAND, 'Free Pilot Aptitude Tests & Practice', 'Free pilot aptitude test practice online. Choose a preparation package and train coordination, memory, maths, spatial reasoning and interview skills.'),
  page('/wapa', 'WAPA', 'WAPA Stages 1–4 – Free Pilot Academy Preparation', 'Explore all four WAPA selection stages. Free Wizz Air Pilot Academy preparation with aptitude practice, Stage 2 exercises, group tasks and interview guidance.', '/'),
  ...stages, ...exercisePages, ...guidePages,
  page('/privacy', 'Privacy', 'Privacy', 'How Free Pilot Test handles practice sessions, personal information and browser data.', '/'),
];
export function getSearchPage(path: string) { return searchPages.find(item => item.path === (path.replace(/\/+$/, '') || '/')); }
export function breadcrumbs(page: SearchPage): SearchPage[] { const parent = page.parent && getSearchPage(page.parent); return [...(parent ? breadcrumbs(parent) : []), page]; }
export function structuredData(page: SearchPage) {
  const graph: object[] = [
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE, name: BRAND, inLanguage: 'en' },
    { '@type': 'WebPage', '@id': `${SITE}${page.path}#webpage`, url: `${SITE}${page.path}`, name: page.title, description: page.description, isPartOf: { '@id': `${SITE}/#website` }, inLanguage: 'en' },
  ];
  if (page.parent) graph.push({ '@type': 'BreadcrumbList', itemListElement: breadcrumbs(page).map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.label, item: `${SITE}${item.path}` })) });
  return { '@context': 'https://schema.org', '@graph': graph };
}
