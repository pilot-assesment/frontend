export const cognitiveSections=['Numerical Reasoning','Verbal Reasoning','Spatial Relationships','Abstract Reasoning','Perceptual Speed and Accuracy','Working Memory'];
export type Diagram = {kind:'grid'|'matrix'|'radar'|'dots'|'shape'|'net'|'cube'|'compass'|'map'|'tiles'|'streets'|'logic'|'colours'|'arrows'|'collection'; values:number[]; text?:string[]};
export interface CognitiveQuestion {prompt:string; options:string[]; correct:number; explanation:string; diagram?:Diagram; optionDiagrams?:Diagram[]; memory?:Diagram|string; comparison?:Diagram; speech?:string}
const letters=['A','B','C','D'];
const q=(prompt:string,options:string[],correct:number,explanation:string,extra:Partial<CognitiveQuestion>={}):CognitiveQuestion=>({prompt,options,correct,explanation,...extra});
export function cognitiveQuestions(variant=0):CognitiveQuestion[] {
  const n=variant%7, price=240+n*20, speed=160+n*20, fuel=36+n*4;
  const items:CognitiveQuestion[]=[
    q(`What is 15% of ${price}?`,[String(price*.15),String(price*.1),String(price*.2),String(price*.25)],0,'10% plus 5% gives 15%.'),
    q(`An aircraft travels at ${speed} km/h. How far does it travel in 45 minutes?`,[`${speed/2} km`,`${speed*.75} km`,`${speed} km`,`${speed*1.25} km`],1,'45 minutes is 0.75 hours; distance = speed × time.'),
    q(`Fuel is used at ${fuel} litres per hour. How much is used in 2 hours 30 minutes?`,[`${fuel*2} L`,`${fuel*3} L`,`${fuel*2.5} L`,`${fuel*1.5} L`],2,'2 hours 30 minutes is 2.5 hours.'),
    q('A quantity is divided in the ratio 3:5. The total is 96. What is the smaller share?',['24','30','36','60'],2,'96 ÷ 8 × 3 = 36.'),
    q('Convert 22 kg to pounds. Use 1 lb = 0.44 kg.',['48','50','44','55'],1,'22 ÷ 0.44 = 50 lb.'),
    q('A tank is three quarters full. After 18 litres are removed, it is half full. What is its capacity?',['54 L','36 L','90 L','72 L'],3,'One quarter is 18 litres, so capacity is 72 litres.'),
    q('Choose the closest meaning of “meticulous”.',['Careless','Thorough','Rapid','Uncertain'],1,'Meticulous means very careful and attentive to detail.'),
    q('Choose the opposite of “scarce”.',['Rare','Limited','Abundant','Distant'],2,'Abundant means plentiful.'),
    q('Thermometer is to temperature as compass is to…',['Direction','Distance','Pressure','Speed'],0,'Each instrument measures or indicates the named quantity.'),
    q('All instructors are qualified. Some pilots are instructors. Which must be true?',['All pilots are instructors','No pilots are qualified','All qualified people are pilots','Some pilots are qualified'],3,'The pilots who are instructors must be qualified.'),
    q('Choose the word that does not belong.',['Cautious','Careful','Reckless','Prudent'],2,'Reckless is the opposite of the other three.'),
    q('“The flight was postponed because visibility deteriorated.” What happened?',['The flight departed early','The flight was delayed as visibility worsened','Visibility improved during flight','The flight was cancelled permanently'],1,'Postponed means delayed; deteriorated means became worse.'),
  ];
  // Asymmetric flat shapes: [quarter-turns, reflected, marker position].
  items.push(q('Choose the reflection across a vertical mirror line.',letters,2,'A vertical mirror reverses left and right without turning the shape.',{diagram:{kind:'shape',values:[0,0,0]},optionDiagrams:[{kind:'shape',values:[2,0,0]},{kind:'shape',values:[1,0,0]},{kind:'shape',values:[0,1,0]},{kind:'shape',values:[0,1,1]}]}));
  items.push(q('Choose the matching rotated pattern.',letters,1,'The whole grid turns clockwise; the arrangement and markings remain the same.',{diagram:{kind:'tiles',values:[0,0,0]},optionDiagrams:[{kind:'tiles',values:[1,0,1]},{kind:'tiles',values:[1,0,0]},{kind:'tiles',values:[1,1,0]},{kind:'tiles',values:[3,0,1]}]}));
  items.push(q('Which cube can be folded from this net? (Top / front / right)',letters,0,'Opposite faces are 1–3, 2–4 and 5–6. With 5 on top and 2 at the front, 3 is on the right.',{diagram:{kind:'net',values:[]},optionDiagrams:[{kind:'cube',values:[5,2,3]},{kind:'cube',values:[5,6,3]},{kind:'cube',values:[1,2,3]},{kind:'cube',values:[5,2,4]}]}));
  items.push(q('Start at the marked corner, facing east. Walk east to the second junction, north to the second junction, then west to the first junction. Which building is immediately northeast of you?',['Library','Cinema','School','Museum'],1,'You finish at the junction below the southwest corner of the Cinema.',{diagram:{kind:'streets',values:[]}}));
  items.push(q('Which picture is a rotation of the original, without reflection?',letters,3,'Rotation preserves the handedness and the positions of the markings.',{diagram:{kind:'shape',values:[0,0,0]},optionDiagrams:[{kind:'shape',values:[0,1,0]},{kind:'shape',values:[1,1,0]},{kind:'shape',values:[2,0,1]},{kind:'shape',values:[3,0,0]}]}));
  items.push(q('Choose the shape rotated 90° clockwise.',letters,1,'Every feature turns 90° clockwise around the centre.',{diagram:{kind:'shape',values:[0,0,1]},optionDiagrams:[{kind:'shape',values:[3,0,1]},{kind:'shape',values:[1,0,1]},{kind:'shape',values:[1,1,1]},{kind:'shape',values:[2,0,1]}]}));
  const patterns=[
    {v:[1,2,3,2,3,4,3,4,-1],a:5,opts:[4,5,6,7],why:'Each step right and each step down adds one dot.'},
    {v:[1,2,3,2,4,6,3,6,-1],a:9,opts:[7,8,9,6],why:'The third entry in each row is the sum of the first two.'},
    {v:[1,3,2,2,6,4,3,9,-1],a:6,opts:[6,5,7,8],why:'The middle entry is three times the first; the last is twice the first.'},
    {v:[2,4,6,1,3,5,3,5,-1],a:7,opts:[6,8,9,7],why:'Each row adds two dots at each step.'},
    {v:[3,2,1,6,4,2,9,6,-1],a:3,opts:[1,2,3,4],why:'Each row contains three times, twice and once the same base number.'},
    {v:[1,4,5,2,5,7,3,6,-1],a:9,opts:[8,9,7,6],why:'In every row, the first two entries add to the last.'},
  ];
  for(const p of patterns)items.push(q('Which tile completes the pattern?',letters,p.opts.indexOf(p.a),p.why,{diagram:{kind:'matrix',values:p.v},optionDiagrams:p.opts.map(v=>({kind:'matrix',values:[v]}))}));
  items[19]=q('Which image does not follow the same rule as the other three?',letters,3,'Three images contain exactly one more triangle than square. The other contains two more triangles.',{optionDiagrams:[[3,2],[4,3],[5,4],[4,2]].map(values=>({kind:'collection',values}))});
  items[21]=q('Which arrow completes the pattern?',letters,0,'Each step to the right or down rotates the arrow 90° clockwise.',{diagram:{kind:'arrows',values:[0,90,180,90,180,270,180,270,-1]},optionDiagrams:[0,90,180,270].map(v=>({kind:'arrows',values:[v]}))});
  const mask=(bits:number)=>Array.from({length:4},(_,i)=>((bits>>i&1)?2:1)*4**i).reduce((a,b)=>a+b,0);
  items[22]=q('Which tile completes the pattern?',letters,2,'At each position, the last tile is filled only when exactly one of the first two tiles is filled.',{diagram:{kind:'logic',values:[mask(10),mask(12),mask(6),mask(14),mask(10),mask(4),mask(9),mask(7),-1]},optionDiagrams:[0,6,14,9].map(bits=>({kind:'logic',values:[mask(bits)]}))});
  const code=(a:number[])=>a.reduce((sum,n,i)=>sum+n*4**i,0);
  items[23]=q('Which tile completes the colour pattern?',letters,1,'Combine corresponding positions in each row: matching colours stay unchanged; red plus yellow becomes orange.',{diagram:{kind:'colours',values:[code([1,2,1,2]),code([1,1,2,2]),code([1,3,3,2]),code([2,2,1,1]),code([1,2,1,2]),code([3,2,1,3]),code([2,1,1,2]),code([1,2,2,1]),-1]},optionDiagrams:[[1,2,1,2],[3,3,3,3],[3,1,1,3],[2,3,3,2]].map(a=>({kind:'colours',values:[code(a)]}))});
  items.push(q('Choose the exact matching number: 680193',['680193','680139','680913','608193'],0,'Compare all six digits in order.'));
  items.push(q('Choose the exact matching sequence: bDqR',['BdqR','bDQr','bDqR','bdQR'],2,'Both order and case must match.'));
  items.push(q('Which compass shows a heading of 120°?',letters,1,'Read the heading at the fixed top pointer.',{optionDiagrams:[90,120,150,210].map(v=>({kind:'compass',values:[v]}))}));
  items.push(q('How many aircraft are in the display?',['6','7','8','9'],1,'There are seven aircraft among the other symbols.',{diagram:{kind:'grid',values:[],text:['✈','♟','◆','✈','♧','♟','✈','◆','♧','✈','♧','◆','✈','♟','◆','✈','♧','♟','✈','◆']}}));
  items.push(q('Find & in the grid. Choose column then row.',['2C','4D','3B','1D'],3,'The ampersand is in column 1, row D.',{diagram:{kind:'grid',values:[5],text:['=','<','+','@','€','*','=','λ',')','{','?','£','"','#','^','&','>','?','÷','π','8','%','!','$','=']}}));
  items.push(q('Using the legend, identify the status and colour in cell 6.',['Friendly green','Civilian red','Unknown red','Unknown blue'],2,'Cell 6 contains a red triangle. A triangle denotes unknown.',{diagram:{kind:'map',values:[]}}));
  const points=[30,45,70,30,135,55,90,120,45,140,140,145,155,95].map((value,i)=>value+(i%2?n:-n)*2);
  items.push(q('How many contacts are on the radar?',['5','6','7','8'],2,'Seven contacts were displayed.',{memory:{kind:'radar',values:points}}));
  items.push(q('Study the coloured dots, then compare the second image.',['Exactly the same','Same positions; colours changed','One or more dots moved','Unsure'],1,'The red and blue dots exchanged colours; all positions stayed the same.',{memory:{kind:'dots',values:[40,40,0,120,50,1,60,120,2,140,140,3]},comparison:{kind:'dots',values:[40,40,2,120,50,1,60,120,0,140,140,3]}}));
  const sequence=`K${n+2}mR${n+1}q`;
  items.push(q('Remember the sequence and select its exact match.',[sequence.toUpperCase(),`K${n+1}mR${n+2}q`,sequence,`k${n+2}Mr${n+1}Q`],2,'Order, numbers and letter case must all match.',{memory:sequence}));
  items.push(q('Listen once, then choose the sequence you heard.',['Delta 4, Lima 7, Tango 2','Delta 7, Lima 4, Tango 2','Delta 4, Tango 7, Lima 2','Delta 4, Lima 2, Tango 7'],0,'The spoken order was Delta four, Lima seven, Tango two.',{speech:'Delta four. Lima seven. Tango two.'}));
  items.push(q('Remember the radar contacts. Select their original positions.',letters,2,'Only option C preserves all contact positions.',{memory:{kind:'radar',values:points.slice(0,10)},optionDiagrams:[{kind:'radar',values:[40,50,...points.slice(2,10)]},{kind:'radar',values:[...points.slice(0,8),80,145]},{kind:'radar',values:points.slice(0,10)},{kind:'radar',values:[...points.slice(0,4),145,95,...points.slice(6,10)]}]}));
  items.push(q('Listen once. Select the message that exactly matches.',['Climb 3,000 feet, heading 240, speed 160','Climb 4,000 feet, heading 240, speed 160','Climb 3,000 feet, heading 140, speed 160','Climb 3,000 feet, heading 240, speed 180'],0,'Climb three thousand feet, heading two four zero, speed one six zero.',{speech:'Climb three thousand feet. Heading two four zero. Speed one six zero.'}));
  // Rotate choices so answer position does not become a learned pattern.
  const audioNumber=10+n;
  items[33]=q('Listen once, then choose the sequence you heard.',[`Delta ${audioNumber}, Lima 7, Tango 2`,`Delta 7, Lima ${audioNumber}, Tango 2`,`Delta ${audioNumber}, Tango 7, Lima 2`,`Delta ${audioNumber}, Lima 2, Tango 7`],0,`Delta ${audioNumber}, Lima seven, Tango two.`,{speech:`Delta ${audioNumber}. Lima seven. Tango two.`});
  const altitude=3000+n*500;
  items[35]=q('Listen once. Select the message that exactly matches.',[`Climb ${altitude} feet, heading 240, speed 160`,`Climb ${altitude+1000} feet, heading 240, speed 160`,`Climb ${altitude} feet, heading 140, speed 160`,`Climb ${altitude} feet, heading 240, speed 180`],0,`Climb ${altitude} feet, heading 240, speed 160.`,{speech:`Climb ${altitude} feet. Heading two four zero. Speed one six zero.`});
  if(n%3===0){items[31].comparison=structuredClone(items[31].memory as Diagram);items[31].correct=0;items[31].explanation='All dots keep their positions and colours.';}
  else if(n%3===2){items[31].comparison={kind:'dots',values:[55,40,0,120,50,1,60,120,2,140,140,3]};items[31].correct=2;items[31].explanation='The first dot moved to the right.';}
  return items.map((item,i)=>{const shift=(variant+i)%4;return {...item,options:[...item.options.slice(shift),...item.options.slice(0,shift)],optionDiagrams:item.optionDiagrams?[...item.optionDiagrams.slice(shift),...item.optionDiagrams.slice(0,shift)]:undefined,correct:(item.correct-shift+4)%4};});
}

export class CognitiveRun {
  questions:CognitiveQuestion[];answers:(number|null)[]=Array(36).fill(null);locked=new Set<number>();seen=new Set<number>();
  index=0;maxVisited=0;elapsed=0;started=false;introduced=new Set<number>();perceptualElapsed=0;perceptualStarted=false;perceptualEnded=false;finished=false;paused=false;sectionIntro=true;
  stimulus:'ready'|'show'|'answer'='ready';stimulusElapsed=0;replacements=0;variant:number;
  constructor(variant=0){this.variant=variant;this.questions=cognitiveQuestions(variant);}
  get current(){return this.questions[this.index];}get section(){return Math.floor(this.index/6);}
  tick(dt:number){if(!this.started||this.finished||this.paused||!Number.isFinite(dt)||dt<=0)return;const step=Math.min(dt,1800-this.elapsed);this.elapsed+=step;if(this.perceptualStarted&&!this.perceptualEnded)this.perceptualElapsed+=step;if(this.stimulus==='show'&&!this.current.speech){this.stimulusElapsed+=step;if(this.stimulusElapsed>=5)this.audioEnded();}if(this.elapsed>=1800-1e-7){this.elapsed=1800;this.finished=true;}}
  startSection(){if(this.paused||this.finished)return;this.started=true;this.introduced.add(this.section);this.sectionIntro=false;if(this.section===4)this.perceptualStarted=true;this.stimulus=this.seen.has(this.index)?'answer':'ready';}
  expose(){if(this.paused||this.finished||this.sectionIntro||this.section!==5||this.seen.has(this.index))return;this.seen.add(this.index);this.stimulus='show';this.stimulusElapsed=0;}
  audioEnded(){if(!this.paused&&this.stimulus==='show')this.stimulus='answer';}
  answer(value:number){if(this.paused||this.finished||this.sectionIntro||this.locked.has(this.index)||(this.section===5&&this.stimulus!=='answer')||!Number.isInteger(value)||value<0||value>3)return;this.answers[this.index]=value;}
  go(index:number){if(this.paused||this.finished||this.sectionIntro||this.stimulus==='show'||index<0||index>=36||index>this.maxVisited+1||index===this.index)return;
    // New sections are entered through their instruction screen; navigation can review visited questions.
    if(this.section===4&&!this.sectionIntro)this.locked.add(this.index);
    this.index=index;this.maxVisited=Math.max(this.maxVisited,index);this.sectionIntro=!this.introduced.has(this.section);this.stimulus=this.seen.has(index)?'answer':'ready';if(this.section===5)this.perceptualEnded=true;
  }
  pause(){if(this.finished||this.paused)return;this.paused=true;if(this.stimulus==='show'){this.replacements++;this.questions[this.index]=cognitiveQuestions(this.variant+this.replacements)[this.index];this.seen.delete(this.index);this.answers[this.index]=null;this.stimulus='ready';this.stimulusElapsed=0;}}
  resume(){this.paused=false;}
}
