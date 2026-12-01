import type { CognitiveQuestion } from './cognitive';
export const AIRCRAFT_TIMES=[18,47,79,108,137,167];
export const WAYPOINT_TIMES=[35,78,123,166];
export const WARNING_TIMES=[42,96,151];
export const RADIO=[{at:8,text:'Falcon two seven. Maintain two thousand feet. Heading zero nine zero.'},{at:53,text:'Falcon two seven. Turn left heading zero four five.'},{at:98,text:'Falcon two seven. Climb to three thousand feet.'},{at:143,text:'Falcon two seven. Contact approach on one two four decimal six.'}];
export const LANDMARKS=['Lake','Village','Airfield','Wind farm'];
export interface Block {id:number;at:number;y:number;h:number;hit:boolean}
export interface FlightStats {collisions:number;aircraft:number[];waypoints:number[];falseReports:number;rapid:(number|null)[];debrief:(number|null)[]}
const blank=():FlightStats=>({collisions:0,aircraft:[],waypoints:[],falseReports:0,rapid:Array(12).fill(null),debrief:Array(10).fill(null)});
export const rapidQuestions=Array.from({length:12},(_,i):CognitiveQuestion=>{
  if(i%3===2){const sets=[['Blue','Yellow','Red','Green','Orange'],['Orange','Purple','Green','Red','Blue'],['Blue','Orange','Yellow','Purple','Green'],['Red','Green','Blue','Orange','Yellow']];const set=sets[Math.floor(i/3)], options=[set[0],set[4],set[2],set[3]];return {prompt:'Which colour was NOT shown?',speech:'Remember the colours on the screen. Then choose the colour that was not shown.',memory:set.slice(0,4).join(' · '),options,correct:1,explanation:`${set[4]} was absent.`};}
  const a=12+i*3,b=7+i,answer=a+b;
  return {prompt:`${a} + ${b} = ?`,speech:i%3===1?`What is ${a} plus ${b}?`:undefined,options:[String(answer-2),String(answer+3),String(answer),String(answer+1)],correct:2,explanation:`${a} + ${b} = ${answer}.`};
});
const question=(prompt:string,options:string[],correct:number):CognitiveQuestion=>({prompt,options,correct,explanation:options[correct]});
export const debriefQuestions=[
  question('What was your callsign?',['Falcon 27','Falcon 72','Eagle 27','Falcon 24'],0),
  question('What was the initial altitude instruction?',['1,000 ft','2,000 ft','3,000 ft','4,000 ft'],1),
  question('How many aircraft passed?',['4','5','6','7'],2),
  question('Which landmark was between waypoints 2 and 3?',['Village','Lake','Wind farm','Airfield'],3),
  question('How many times did the warning light illuminate?',['1','2','3','4'],2),
  question('What heading was requested in the second radio message?',['045°','090°','180°','270°'],0),
  question('Which landmark appeared first?',['Airfield','Lake','Village','Wind farm'],1),
  question('What altitude was requested later?',['1,500 ft','2,000 ft','2,500 ft','3,000 ft'],3),
  question('What was the final radio frequency?',['124.6','126.4','124.8','128.6'],0),
  question('What speed did the instrument show throughout the flight?',['160 kt','180 kt','200 kt','220 kt'],1),
];
export class FlightRun {
  attempt=0;phase:'flight'|'debrief-intro'|'debrief'|'between'|'finished'='flight';elapsed=0;debriefIndex=0;debriefElapsed=0;
  paused=false;restarts=0;y=130;direction=0;flash=0;results:FlightStats[]=[blank(),blank()];blocks:Block[]=[];heard=new Set<string>();
  constructor(){this.resetFlight();}
  get stats(){return this.results[this.attempt];}get finished(){return this.phase==='finished';}
  get rapidIndex(){return Math.min(11,Math.floor(this.elapsed/15));}
  get rapidAge(){return this.elapsed%15;}
  resetFlight(){this.elapsed=0;this.y=130;this.direction=0;this.flash=0;this.results[this.attempt]=blank();this.heard.clear();this.blocks=Array.from({length:60},(_,i)=>({id:i,at:i*3,y:20+(i*83%180),h:44,hit:false}));this.phase='flight';}
  tick(dt:number){if(this.paused||this.finished||!Number.isFinite(dt)||dt<=0)return;
    if(this.phase==='flight'){
      const end=Math.min(180,this.elapsed+dt);
      while(this.elapsed<end){const step=Math.min(1/120,end-this.elapsed);this.elapsed+=step;this.y=Math.max(16,Math.min(244,this.y+this.direction*160*step));this.flash=Math.max(0,this.flash-step);
        for(const b of this.blocks){const x=420-(this.elapsed-b.at)*90;if(this.elapsed>=b.at&&!b.hit&&x<78&&x+35>42&&this.y+12>b.y&&this.y-12<b.y+b.h){b.hit=true;this.stats.collisions++;this.flash=.35;}}
      }
      if(this.elapsed>=180){this.phase='debrief-intro';this.direction=0;}
    }else if(this.phase==='debrief'){
      this.debriefElapsed+=dt;
      while(this.debriefElapsed>=12&&this.phase==='debrief'){this.debriefElapsed-=12;this.debriefIndex++;if(this.debriefIndex===10)this.phase=this.attempt===0?'between':'finished';}
    }
  }
  report(kind:'aircraft'|'waypoints'){if(this.paused||this.phase!=='flight')return;const times=kind==='aircraft'?AIRCRAFT_TIMES:WAYPOINT_TIMES;const index=times.findIndex(t=>this.elapsed>=t&&this.elapsed<t+4);if(index>=0&&!this.stats[kind].includes(index))this.stats[kind].push(index);else this.stats.falseReports++;}
  answerRapid(value:number){if(!this.paused&&this.phase==='flight'&&this.rapidAge>=5&&this.stats.rapid[this.rapidIndex]===null&&Number.isInteger(value)&&value>=0&&value<4)this.stats.rapid[this.rapidIndex]=value;}
  answerDebrief(value:number){if(this.paused||this.phase!=='debrief'||!Number.isInteger(value)||value<0||value>3)return;this.stats.debrief[this.debriefIndex]=value;this.debriefIndex++;this.debriefElapsed=0;if(this.debriefIndex===10)this.phase=this.attempt===0?'between':'finished';}
  continue(){if(this.paused)return;if(this.phase==='debrief-intro'){this.phase='debrief';this.debriefIndex=0;this.debriefElapsed=0;}else if(this.phase==='between'){this.attempt=1;this.resetFlight();}}
  pause(){if(this.finished||this.paused)return;this.paused=true;this.direction=0;}
  resume(){if(this.paused&&this.phase==='flight'){this.restarts++;this.resetFlight();}this.paused=false;}
  pendingSpeech():{key:string;text:string}|undefined {if(this.paused||this.phase!=='flight')return;const radio=RADIO.find((r,i)=>this.elapsed>=r.at&&this.elapsed<r.at+3&&!this.heard.has(`radio-${i}`));if(radio){const key=`radio-${RADIO.indexOf(radio)}`;this.heard.add(key);return {key,text:radio.text};}const q=rapidQuestions[this.rapidIndex];const key=`rapid-${this.rapidIndex}`;if(this.rapidAge<3&&q.speech&&!this.heard.has(key)){this.heard.add(key);return {key,text:q.speech};}}
}
