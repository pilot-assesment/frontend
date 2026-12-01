export interface SurveyItem {id:number; section:number; prompt:string; options:string[]; left?:string; right?:string}
const agreement=['Strongly agree','Agree','Neither agree nor disagree','Disagree','Strongly disagree'];
const bipolar=['Strongly left','Mostly left','Mostly right','Strongly right'];
const pairs=(text:string)=>text.trim().split('\n').map(s=>s.split('|'));
const preferences=pairs(`I prefer to start a new assignment by|Making a detailed plan|Trying an initial approach
When working with others, I prefer|A clearly defined role|A flexible role
I recharge best by|Spending time alone|Meeting other people
When learning, I prefer|A practical demonstration|A theoretical explanation
When making a decision, I focus on|Specific evidence|The wider picture
I enjoy work that offers|Consistency|Variety
When a problem appears, I tend to|Think it through quietly|Discuss it immediately
I organise tasks using|A written schedule|An informal mental plan
I prefer feedback that is|Direct and brief|Detailed and supportive
At the start of a project, I focus on|The final objective|The first practical steps
I am more comfortable|Following a tested method|Developing a different method
During a discussion, I tend to|Listen before contributing|Think aloud
When choosing a task, I prefer|Depth in one subject|Breadth across subjects
I usually judge progress by|My previous performance|A shared benchmark
I prefer a workplace that is|Quiet|Lively
I find it easier to remember|Concrete examples|General principles
When plans change, I prefer|Time to reorganise|An immediate new start
I would rather|Complete one task at a time|Alternate between tasks
When leading a group, I favour|Clear instructions|Shared exploration
I approach unfamiliar equipment by|Reading the instructions first|Watching someone use it first
I am most satisfied by|Solving a difficult problem|Helping a group succeed
When reviewing work, I focus first on|The details|The overall result
I prefer deadlines that are|Set well in advance|Adjusted as work develops
In a disagreement, I begin by|Explaining my reasoning|Asking about the other view
I prefer to practise|On my own|With a partner
When presenting an idea, I use|Facts and figures|Examples and stories
I tend to notice|What could be improved|What already works
I make notes that are|Structured lists|Sketches and connections
I prefer responsibility for|A specialist task|Coordinating several tasks
After a demanding day, I prefer|A familiar routine|A change of activity`);
const beliefs=`I check details before submitting my work.
I speak up when an instruction is unclear.
I enjoy meeting unfamiliar people.
I keep working when a problem takes longer than expected.
I find it easy to adapt my plan.
I ask for feedback after completing a task.
I prefer to know exactly what is expected of me.
I stay composed when several things happen at once.
I notice small changes around me.
I enjoy exploring new ideas.
I listen carefully to views different from mine.
I take responsibility for my mistakes.
I postpone tasks that seem difficult.
I find interruptions distracting.
I like to finish a job before starting another.
I make decisions before gathering all the information.
I am comfortable asking for help.
I enjoy taking the lead in a group.
I keep my promises even when it is inconvenient.
I prefer clear routines to frequent changes.
I reflect on what I could do better.
I become impatient when progress is slow.
I remain curious about unfamiliar subjects.
I find it difficult to disagree openly.
I can explain my reasoning clearly.
I notice when a colleague needs support.
I am willing to reconsider an opinion.
I find repetitive tasks tiring.
I prepare alternatives in case a plan fails.
I enjoy working toward a challenging goal.
I can leave a minor setback behind me.
I check that others have understood me.
I like to solve problems independently.
I am uneasy when an outcome is uncertain.
I stay focused on long assignments.
I accept constructive criticism calmly.
I organise information before acting.`.split('\n');
const reflection=pairs(`When choosing a goal, I rely more on|My personal priorities|Advice from other people
When assessing my progress, I compare it with|My earlier work|Other people's work
After a mistake, I first consider|My own actions|The surrounding circumstances
When I succeed, I notice|The effort I invested|The support I received
In a difficult choice, I prioritise|My own judgment|A trusted person's opinion
When remembering an achievement, I focus on|What I learned|How it was recognised
When receiving praise, I tend to|Accept it readily|Question whether I earned it
When setting standards, I prefer|My own targets|Externally defined targets
I am encouraged most by|Seeing personal improvement|Receiving positive feedback
I decide what to practise by|Reviewing my weaknesses|Following a recommended plan`);
const pressure=pairs(`Under pressure, my attention tends to|Narrow to a few details|Spread across many things
After a setback, I tend to|Recover quickly|Take time to recover
When plans are uncertain, I feel|At ease|Unsettled
Before an important task, I prefer|Quiet preparation|Talking things through
When the pace increases, I tend to|Become more deliberate|Act more quickly
When facing a difficult decision, I tend to|Trust an initial judgment|Review several alternatives`);
const reactions=`I tense my shoulders before an important event.
I find it hard to switch off after a demanding task.
I rush when I feel short of time.
I lose my train of thought when interrupted.
I notice my heart beating faster under pressure.
I replay mistakes in my mind.
I have difficulty concentrating when worried.
I become quieter when work becomes demanding.
I feel restless while waiting for a result.
I find small interruptions irritating.
I speak faster when I am nervous.
I need a break to settle after an argument.
I hesitate before starting an unfamiliar task.
I notice tension in my hands.
I find it harder to make decisions when tired.
I become more sensitive to criticism under pressure.
I forget routine details when hurried.
I feel mentally drained after a long period of concentration.`.split('\n');
const resilience=`I can identify what helped me recover from a setback.
I believe practice can improve my performance.
I adjust my goals when circumstances change.
I persist even when improvement is slow.
I can separate one poor result from my overall ability.
I have a useful way to manage pressure.
I look for lessons after an unsuccessful attempt.
I rely on preparation more than luck.
I remain motivated without immediate praise.
I can set realistic targets for myself.
I find a new approach when the first one fails.
I recognise when I need support.
I take a short pause before reacting to frustration.
I can return to a task after a distraction.
I notice progress in small steps.
I feel able to handle an unfamiliar challenge.`.split('\n');
const teamwork=`A team should discuss concerns before making a decision.
Rules should be explained to the people who use them.
Experience deserves respect even when opinions differ.
Everyone should have a chance to contribute.
A clear chain of responsibility helps a group work well.
People should raise concerns even if the group disagrees.
Shared goals matter more than personal recognition.
Colleagues should be willing to help outside their usual roles.
Disagreements can improve a decision.
A leader should explain important changes.
People work best when they have some independence.
Consistent standards make teamwork easier.
Mistakes should be discussed openly.
Group harmony is important to me.
Promises made to colleagues should be kept.
A new team member can offer a useful perspective.
Decisions should use evidence rather than seniority alone.
People should ask before changing a shared procedure.
Respectful challenge is a useful part of teamwork.
Responsibility should be clear before work begins.`.split('\n');
const workContexts=['During individual study','When working in a group','When learning an unfamiliar task','When working to a deadline'];
const contexts=['In day-to-day work','When preparing for an important task','When joining a new group','When a plan changes'];
export function personalityItems():SurveyItem[] {
  const items:SurveyItem[]=[];
  const pairSection=(section:number,rows:string[][])=>rows.forEach(([prompt,left,right])=>items.push({id:items.length+1,section,prompt,left,right,options:bipolar}));
  const statements=(section:number,rows:string[],options=agreement)=>rows.forEach(prompt=>items.push({id:items.length+1,section,prompt,options}));
  pairSection(1,preferences);
  statements(2,contexts.flatMap(context=>beliefs.map(b=>`${context}: ${b}`)).slice(0,146));
  pairSection(3,reflection);pairSection(4,pressure);
  statements(5,reactions,['Often','Sometimes','Rarely','Never']);statements(6,resilience);
  statements(7,teamwork,['Strongly agree','Agree','Disagree','Strongly disagree']);
  statements(8,workContexts.flatMap(context=>teamwork.map(b=>`${context}: ${b}`)));
  return items;
}
const motivationPairs=pairs(`I prefer a steady working pace|I enjoy working at a fast pace
I am content with achievable targets|I seek demanding targets
I like familiar responsibilities|I actively seek new responsibilities
I value predictable work|I value changing work
I prefer quiet personal satisfaction|I value public recognition
I am motivated by independent work|I am motivated by shared work
I prefer a clearly defined method|I prefer freedom to choose a method
I value stability in my role|I value opportunities to advance
I work best with regular guidance|I work best with considerable autonomy
I enjoy refining an existing skill|I enjoy learning a completely new skill
I prefer short practical tasks|I prefer long projects
I measure success by my own standards|I measure success against others
I value a comfortable routine|I value a demanding challenge
I prefer contributing specialist knowledge|I prefer leading a group
I enjoy tasks with clear answers|I enjoy open-ended problems
I am motivated by reliable rewards|I am motivated by ambitious possibilities
I prefer to finish work within set hours|I am willing to spend extra time on a goal
I like to see immediate results|I am happy to work toward distant results
I prefer personal responsibility|I prefer shared responsibility
I value supportive relationships|I value opportunities to compete
I enjoy following a proven plan|I enjoy creating an original plan
I prefer a narrow area of expertise|I prefer a broad range of skills
I value a calm environment|I value an energetic environment
I like clearly assigned objectives|I like setting my own objectives
I enjoy practical work|I enjoy conceptual work
I prefer private feedback|I prefer visible acknowledgement
I am content maintaining my current skill|I am driven to keep improving it
I prefer careful preparation|I prefer rapid experimentation
I like working with familiar colleagues|I like meeting new colleagues
I value dependable employment|I value rapid career growth
I prefer being a reliable contributor|I prefer influencing decisions
I enjoy completing small tasks|I enjoy tackling complex tasks
I am encouraged by encouragement from others|I am encouraged by personal progress
I prefer one clear priority|I enjoy balancing several priorities
I value helping other people succeed|I value achieving a personal best
I prefer a predictable career path|I enjoy exploring different career paths`);
export function motivationItems():SurveyItem[]{return motivationPairs.map(([left,right],i)=>({id:i+1,section:1,prompt:'Which describes you better?',left,right,options:['Strongly left','Mostly left','Slightly left','Slightly right','Mostly right','Strongly right']}));}
export function surveyPages(items:SurveyItem[]):SurveyItem[][] {const pages:SurveyItem[][]=[];for(const item of items){const page=pages.at(-1);if(!page||page.length===5||page[0].section!==item.section)pages.push([item]);else page.push(item);}return pages;}
