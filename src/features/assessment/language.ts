import type { Question } from './types';
type Item = [string, string, string, string, string, string];
function choices(prefix: string, items: Item[]): Question[] {
  return items.map(([prompt, answer, b, c, d, explanation], i) => {
    const options = [answer, b, c, d], correct = i % 4;
    [options[0], options[correct]] = [options[correct], options[0]];
    return { id: `${prefix}-${i}`, prompt, options, correct: [correct], explanation };
  });
}
export const vocabulary = choices('vocabulary', [
  ['The inspection was thorough. What does “thorough” mean?', 'Detailed and complete', 'Unusually quick', 'Not required', 'Repeated by accident', 'A thorough inspection covers all relevant details.'],
  ['Choose the closest meaning of “postpone”.', 'Delay until later', 'Bring forward', 'Cancel permanently', 'Complete early', 'To postpone is to arrange something for a later time.'],
  ['The instructions were ambiguous. They were…', 'Open to more than one interpretation', 'Very easy to follow', 'Written in advance', 'Strictly confidential', 'Ambiguous wording has more than one possible meaning.'],
  ['Which word means the opposite of “scarce”?', 'Abundant', 'Limited', 'Rare', 'Insufficient', 'Abundant means available in large quantities.'],
  ['Her explanation was concise. It was…', 'Brief but clear', 'Long and repetitive', 'Difficult to hear', 'Entirely unrelated', 'Concise communication uses few words while preserving the meaning.'],
  ['To “verify” a measurement is to…', 'Check that it is correct', 'Estimate it roughly', 'Hide it from others', 'Change its units only', 'Verification checks correctness.'],
  ['A reliable instrument is one you can…', 'Depend on', 'Discard immediately', 'Read only once', 'Repair without tools', 'Reliable means dependable.'],
  ['The change was gradual. It happened…', 'Little by little', 'Without warning in an instant', 'Only once', 'In the opposite direction', 'Gradual change happens in small stages.'],
  ['Choose the closest meaning of “allocate”.', 'Assign for a purpose', 'Remove completely', 'Inspect carefully', 'Combine randomly', 'Resources are allocated when they are assigned to a task.'],
  ['A minor defect is…', 'Relatively small', 'Impossible to repair', 'Always dangerous', 'The only defect', 'Minor describes a lesser degree or importance.'],
  ['Which word is closest to “mandatory”?', 'Required', 'Optional', 'Temporary', 'Unusual', 'Mandatory means required by a rule or instruction.'],
  ['The team reached a consensus. They reached…', 'General agreement', 'A physical destination', 'A time limit', 'A disagreement', 'Consensus is general agreement within a group.'],
  ['To “retain” information means to…', 'Keep it', 'Delete it', 'Guess it', 'Deny it', 'Retain means keep or continue to hold.'],
  ['Which word is the opposite of “expand”?', 'Contract', 'Extend', 'Increase', 'Enlarge', 'Contract means become smaller.'],
  ['A feasible proposal is…', 'Practical and possible', 'Already completed', 'Necessarily cheap', 'Intentionally vague', 'Feasible describes something that can be carried out.'],
  ['The evidence was insufficient. There was…', 'Not enough evidence', 'Too much evidence', 'Only false evidence', 'No need for evidence', 'Insufficient means not enough for the purpose.'],
  ['To “anticipate” a problem means to…', 'Expect it before it happens', 'Ignore it after it happens', 'Cause it deliberately', 'Solve every part of it', 'Anticipate means expect or foresee.'],
  ['An accurate reading is…', 'Correct and precise', 'Necessarily the highest', 'Always the newest', 'Difficult to obtain', 'Accurate means close to the correct value.'],
  ['Which word best replaces “assist”?', 'Help', 'Prevent', 'Observe', 'Replace', 'Assist means help.'],
  ['The procedure was revised. It was…', 'Reviewed and changed', 'Forgotten entirely', 'Followed for the first time', 'Kept secret', 'To revise is to review and make changes.'],
]);
export const grammar = choices('grammar', [
  ['By the time we arrived, the briefing ___ already started.', 'had', 'has', 'would', 'was', 'Past perfect describes an event before another past event.'],
  ['If I ___ more time, I would check it again.', 'had', 'have', 'will have', 'am having', 'The second conditional uses past simple in the if-clause.'],
  ['Neither of the two answers ___ correct.', 'is', 'are', 'be', 'were being', 'Neither takes a singular verb here.'],
  ['She has worked here ___ 2020.', 'since', 'for', 'during', 'from', 'Since introduces the starting point of a period continuing now.'],
  ['The equipment ___ before every session.', 'is checked', 'checks', 'is checking', 'has checking', 'The present simple passive describes this routine.'],
  ['There is ___ information in this report than in the previous one.', 'less', 'fewer', 'few', 'many', 'Information is uncountable, so use less.'],
  ['Please let me ___ when you are ready.', 'know', 'to know', 'knowing', 'known', 'Let is followed by an object and the bare infinitive.'],
  ['He asked me where I ___.', 'lived', 'did live', 'do live', 'am live', 'Reported questions use statement word order.'],
  ['We will leave as soon as the rain ___.', 'stops', 'will stop', 'would stop', 'stopping', 'Use present simple after as soon as for future time.'],
  ['This is the person ___ report we discussed.', 'whose', 'who', 'which', 'whom', 'Whose introduces possession.'],
  ['I am looking forward to ___ the team.', 'meeting', 'meet', 'met', 'have met', 'To is a preposition in look forward to, followed by a gerund.'],
  ['You ___ use your phone during this exercise. It is forbidden.', 'must not', 'do not have to', 'need not', 'might not', 'Must not expresses prohibition.'],
  ['The task was ___ difficult that nobody finished early.', 'so', 'such', 'too', 'enough', 'So + adjective + that expresses the result.'],
  ['She speaks more clearly ___ her colleague.', 'than', 'then', 'as', 'that', 'Comparatives use than.'],
  ['We ___ for twenty minutes when the instructor arrived.', 'had been waiting', 'have waited', 'are waiting', 'will have waited', 'Past perfect continuous describes duration before a past event.'],
  ['There are three options, but I cannot choose ___ of them.', 'any', 'every', 'each of', 'none', 'Cannot choose any is the grammatical negative construction.'],
  ['The instructions, ___ were printed yesterday, are on the desk.', 'which', 'that', 'what', 'whose', 'Which introduces a non-defining relative clause about things.'],
  ['Had I known about the delay, I ___ earlier.', 'would have called', 'will call', 'would call', 'had called', 'This inverted third conditional uses would have + past participle.'],
  ['It is important that everyone ___ the rules.', 'understand', 'understanding', 'to understand', 'understood yesterday', 'The mandative subjunctive uses the base form after important that.'],
  ['Despite ___ tired, she completed the exercise.', 'being', 'was', 'be', 'she is', 'Despite is followed by a noun or gerund.'],
]);
const passages: [string, string, string, string[], string][] = [
  ['A town library began lending practical objects as well as books. Residents can borrow sewing machines, small tools and board games for a week. The idea came from a survey in which many people said they needed certain items only once or twice a year. Buying those objects seemed expensive, and storing them was difficult in small homes. Before the scheme opened, staff checked every donated item and wrote short operating guides. Some residents expected the power tools to be the most popular. In the first three months, however, sewing machines had the longest waiting lists. Staff now plan to purchase two more machines. The library charges no rental fee, but borrowers must return items clean and report any damage. Its manager says success will be measured by how useful the service is, rather than by the total number of objects collected.',
    'Why did the library start lending objects?', 'Residents needed occasional access without buying and storing them.', ['The library had stopped lending books.', 'Donors required every item to be rented for money.', 'Power tools had already become its most popular service.'], 'The survey identified occasional need, purchase cost and storage as the reasons.'],
  ['A regional rail operator tested a new boarding system at one busy station. Instead of asking all passengers to gather near the middle of the platform, painted zones indicated where each carriage would stop. Staff also announced the zones before trains arrived. The trial lasted six weeks. Average boarding time fell, although the number of passengers did not change significantly. Researchers noticed that the greatest improvement occurred during evening services, when many travellers carried luggage. The operator decided to keep the painted zones, but it did not immediately introduce the system everywhere. Platforms at other stations have different shapes, and some trains use a different number of carriages. The next trial will therefore take place at a smaller station with a curved platform. The operator wants to understand those differences before spending money on a network-wide change.',
    'Why was the system not immediately introduced at every station?', 'Other stations and trains have different layouts.', ['The trial increased boarding time.', 'Evening passengers refused to use it.', 'The number of passengers fell sharply.'], 'The operator wanted to test differences in platform shape and train length.'],
  ['A research team studied whether plants on office windowsills affected employees’ perception of their workspace. Two departments in the same building took part. Both had similar lighting, working hours and numbers of staff. One received indoor plants; the other kept its existing layout. After eight weeks, employees in the department with plants described their workspace as more pleasant. However, the researchers did not find a clear difference in the amount of work completed. They cautioned against interpreting the survey as proof that plants increase productivity. The study involved a small number of people and measured only a short period. The team intends to repeat the experiment in several buildings during different seasons. Meanwhile, the company has allowed employees to keep the plants because most participants said they enjoyed having them nearby.',
    'What conclusion is supported by the study?', 'Plants improved reported enjoyment, but a productivity gain was not established.', ['Plants definitely increased the amount of work completed.', 'The department without plants had different working hours.', 'The researchers recommended removing all indoor plants.'], 'The survey showed a more pleasant workspace, not a proven productivity improvement.'],
  ['A coastal museum moved several fragile maps into a new display room. The maps had previously been shown near large windows, where daylight changed throughout the day. Curators were concerned that prolonged exposure could fade the inks. The new room uses low-level lighting that switches on only when visitors enter. It also contains digital copies that can be enlarged on a screen. Some visitors initially worried that the move would make the original maps harder to inspect. After the change, the museum collected comments and discovered that many visitors used the digital copies to examine details they had never noticed before. The originals remain on display, but the curators rotate them so each spends part of the year in storage. The purpose of these changes is to balance public access with long-term preservation, rather than to replace the collection with digital images.',
    'What is the main purpose of the changes?', 'To preserve the maps while continuing to make them accessible.', ['To remove all original maps permanently.', 'To increase direct sunlight in the display room.', 'To stop visitors from inspecting small details.'], 'The final sentence explicitly balances public access and preservation.'],
  ['A food cooperative changed the way it ordered vegetables from nearby farms. Previously, each shop placed its own order late in the afternoon. Farmers sometimes received several small requests for the same produce, making packing and transport inefficient. Under the new arrangement, shops submit their estimates before noon and the cooperative combines them into one order. Deliveries still arrive the following morning. During the first month, transport costs fell and farmers reported fewer last-minute changes. The system did create one difficulty: shops had to predict demand earlier than before. To help with this, the cooperative shared sales figures from previous weeks. Managers emphasised that estimates could still be adjusted for festivals or unusual weather. They planned to review the system after the summer, when customer demand typically changes and the range of available produce becomes wider.',
    'What new difficulty did the shops face?', 'They had to estimate demand earlier in the day.', ['Deliveries stopped arriving the following morning.', 'Farmers refused to accept combined orders.', 'Previous sales figures became unavailable.'], 'The earlier order deadline required earlier predictions of demand.'],
];
export const comprehension: Question[] = passages.map(([reading, prompt, answer, distractors, explanation], i) => {
  const options = [answer, ...distractors], correct = i % 4; [options[0], options[correct]] = [options[correct], options[0]];
  return { id: `comprehension-${i}`, reading, prompt, options, correct: [correct], explanation };
});
