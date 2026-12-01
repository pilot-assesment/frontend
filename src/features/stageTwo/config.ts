export const STAGE_TWO_IDS = ['personality', 'flight-multitasking', 'cognitive-foundation', 'motivation'] as const;
export type StageTwoId = typeof STAGE_TWO_IDS[number];
export const stageTwoDefinitions = {
  personality: {title:'Personality Questionnaire', count:326, seconds:0, instructions:'Choose the response that describes you. Eight sections, five items per page. There are no right or wrong answers. You can review and change your responses.'},
  'flight-multitasking': {title:'Flight Multitasking', count:20, seconds:180, instructions:'Two attempts at the same 3-minute flight. Watch the scenery and instruments; remember radio messages. Press Aircraft when you see an aircraft and Waypoint when you pass a waypoint. Use ↑ / ↓ to avoid blocks while answering the rapid questions. Each flight ends with 10 memory questions, 12 seconds each.'},
  'cognitive-foundation': {title:'Cognitive Foundation', count:36, seconds:1800, instructions:'Six sections of six questions. 30 minutes in total. Choose one answer. No calculator or notes. Perceptual answers lock when you leave the question. Memory images appear once for 5 seconds; audio plays once.'},
  motivation: {title:'Motivation Questionnaire', count:36, seconds:0, instructions:'Choose where you fall between each pair of descriptions on the six-point scale. Five items per page. There are no right or wrong answers. You can review and change your responses.'},
};
export interface StageTwoConfig {schemaVersion:1; version:number; exerciseType:'stage-two'; contentId:StageTwoId; questionCount:number; totalSeconds:number}
export function isStageTwoId(id:string):id is StageTwoId {return (STAGE_TWO_IDS as readonly string[]).includes(id);}
export function defaultStageTwoConfig(id:StageTwoId):StageTwoConfig {return {schemaVersion:1,version:1,exerciseType:'stage-two',contentId:id,questionCount:stageTwoDefinitions[id].count,totalSeconds:stageTwoDefinitions[id].seconds};}
export function validateStageTwoConfig(value:unknown, expected?:string):StageTwoConfig {
  if(!value||typeof value!=='object')throw Error('Invalid Stage 2 configuration.');
  const v=value as Record<string,unknown>;
  if(typeof v.contentId!=='string'||!isStageTwoId(v.contentId))throw Error('Unknown Stage 2 exercise.');
  const def=stageTwoDefinitions[v.contentId];
  if(Object.keys(v).sort().join()!==['schemaVersion','version','exerciseType','contentId','questionCount','totalSeconds'].sort().join()||v.schemaVersion!==1||!Number.isInteger(v.version)||(v.version as number)<1||v.exerciseType!=='stage-two'||(expected&&expected!==v.contentId)||v.questionCount!==def.count||v.totalSeconds!==def.seconds)throw Error('Stage 2 configuration does not match the exercise rules.');
  return v as unknown as StageTwoConfig;
}
