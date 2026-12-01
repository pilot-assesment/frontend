import type { GuideCard } from './content';

export const clueCards = [
  ['The red aircraft departs first.', 'Flowers are going to Dublin.'],
  ['The blue aircraft departs immediately after the red aircraft.', 'Tools are going to Lisbon.'],
  ['The green aircraft departs immediately before the yellow aircraft.', 'Fruit is going to Oslo.'],
  ['The white aircraft departs last.', 'Books are going to Rome.'],
  ['Medicine is going to Prague.', 'The blue aircraft carries fruit.'],
  ['The green aircraft carries medicine.', 'The yellow aircraft carries tools.'],
  ['The red aircraft carries books.', 'The white aircraft carries flowers.'],
];
export const flightRows = [
  ['Aster', '08:00', 'Red', 'Books', 'Rome'],
  ['Birch', '08:15', 'Blue', 'Fruit', 'Oslo'],
  ['Cedar', '08:30', 'Green', 'Medicine', 'Prague'],
  ['Delta', '08:45', 'Yellow', 'Tools', 'Lisbon'],
  ['Ember', '09:00', 'White', 'Flowers', 'Dublin'],
];
export const drills: GuideCard[] = [
  { title: '1 · The departure board', kind: 'Our practice', paragraphs: ['A shared-information logic exercise for 3–7 people plus an optional observer. Use 12 minutes to solve and 5 minutes to debrief. All names, clues and timings here are original.', 'Five aircraft depart in the order shown below. Each has a different colour (red, blue, green, yellow, white), cargo (books, fruit, medicine, tools, flowers) and destination (Rome, Oslo, Prague, Lisbon, Dublin). Each listed value is used exactly once.', 'Distribute all seven clue cards privately; a participant can hold more than one. Read or paraphrase your own clues aloud, but do not show your cards. The group may keep one shared table.'], bullets: ['Complete the table.', 'Which aircraft carries medicine?', 'Which is the latest departure that is not going to Dublin?', 'Give evidence for both answers, rather than just naming the aircraft.'] },
  { title: '2 · Three items, one team decision', kind: 'Our practice', paragraphs: ['A fictional survival-style discussion, for 3–6 people. Spend 2 minutes making individual choices, 8 minutes agreeing as a group and 3 minutes explaining the trade-offs. This is a communication exercise, not emergency-survival instruction.', 'Scenario: your group is on a remote island after an emergency landing. Everyone can move and no one needs immediate medical treatment. Rescue teams know the approximate area and are expected within 24 hours. It is hot, rain is expected, there is no mobile signal and the group has only a small amount of drinking water. Choose exactly three objects from the list. All listed equipment works as described.'], bullets: ['A portable emergency radio with a charged battery.', 'A sealed container of drinking water.', 'A large waterproof sheet for shelter or signalling.', 'A bright signal mirror.', 'A box of food.', 'A rope.', 'A compass and local map.', 'A notebook and pencil.', 'Explain your three choices, one alternative you rejected and an assumption that would change your choice. There is no official ranking here; the discussion and explicit reasoning are the practice.'] },
  { title: '3 · Describe, build, check', kind: 'Our practice', paragraphs: ['For three people: describer, builder and observer. Draw a 4 × 4 grid. Columns A–D run left to right and rows 1–4 top to bottom. Only the describer sees the target below. The builder may ask questions but may not see the target. The observer records clarity, listening and corrections.', 'Target: a circle at A1, a triangle at C1, a square at B2, a star at D3 and an X at A4. The describer gives spoken instructions; the builder places or draws the symbols. After 3 minutes, compare the grids and discuss any mismatch.', 'Rotate roles twice. For the next rounds, the observer creates a new target using five different cells and keeps it hidden from the builder. Agree on the grid orientation before starting.'], bullets: ['Did you establish a shared reference frame?', 'Were the instructions short enough to remember?', 'Did the builder confirm uncertain information?', 'Did you correct the method as well as the misplaced symbol?'] },
  { title: '4 · Change the plan', kind: 'Our practice', paragraphs: ['For 3–6 people, 10 minutes. You are planning a fictional school open day with a budget of 10 tokens. Choose at most three services. The plan must cover all three needs: visitor information, queues and refreshments. Services cannot be split.', 'Options: A information desk (3 tokens, information); B queue team (3, queues); C refreshment stand (4, refreshments); D mobile helpers (5, information and queues); E welcome station (6, information and refreshments).', 'After 5 minutes, reveal the change: the budget is now 9 tokens and option D is unavailable. Revise the plan and give a one-minute handover.'], bullets: ['Initial valid examples include A+B+C (10), D+C (9), or E+B (9).', 'After the change, E+B meets all three needs for 9 tokens. Explain why the previous alternatives no longer work.', 'Debrief how the new information was shared, whether old assumptions were corrected and whether everyone understood the final plan.'] },
];

export const debrief = [
  'Did everyone get a chance to share relevant information?',
  'Which contributions moved the task forward?',
  'Did we test our preferred answer against all constraints?',
  'How did we handle disagreement or an error?',
  'Could another team understand our final explanation?',
  'What one behaviour will each person change next time?',
];
