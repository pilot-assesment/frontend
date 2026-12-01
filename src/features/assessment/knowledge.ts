import type { Question } from './types';
// The random source is injected so each generated answer can be checked independently.
type R = () => number;
const int = (r: R, a: number, b: number) => a + Math.floor(r() * (b-a+1));
function numeric(id: string, prompt: string, expected: number, explanation: string): Question { return { id, prompt, fields: [{ label: 'Answer', expected: String(expected), format: 'number' }], explanation }; }
function choice(id: string, prompt: string, answer: string, others: string[], explanation: string, r: R): Question { const options = [answer,...others], at = int(r,0,options.length-1); [options[0],options[at]]=[options[at],options[0]]; return { id,prompt,options,correct:[at],explanation }; }
export function mathematics(r: R): Question[] {
  const x=int(r,3,12), y=int(r,2,8), price=int(r,10,30)*10, percent=int(r,1,4)*10, speed=int(r,5,10)*10, minutes=int(r,3,8)*10, workers=int(r,2,5), hours=int(r,3,8), red=int(r,2,6), blue=int(r,2,6), angle=int(r,10,40), p=int(r,1,8), q=int(r,2,9);
  return [
    numeric('math-1', `Solve for x: ${y}x + ${x} = ${y*x+x}.`, x, `Subtract ${x}, then divide by ${y}.`),
    numeric('math-2', `An item costs ${price}. Its price is reduced by ${percent}%. What is the new price?`, price*(100-percent)/100, `${price} × ${(100-percent)/100}.`),
    numeric('math-3', `A vehicle travels at ${speed} km/h for ${minutes} minutes. How far does it travel in km? Round to two decimal places.`, Math.round(speed*minutes/60*100)/100, 'Distance = speed × time in hours. Round to two decimal places.'),
    numeric('math-4', `${workers} identical machines finish a job in ${hours*2} hours. How many hours would ${workers*2} machines need at the same rate?`, hours, 'Twice as many machines take half the time.'),
    choice('math-5', `A bag holds ${red} red and ${blue} blue counters. What is the probability of selecting a red counter?`, `${red}/${red+blue}`, [`${blue}/${red+blue}`, `${red}/${blue}`, `${red+blue}/${red}`].filter((s,i,a)=>a.indexOf(s)===i && s!==`${red}/${red+blue}`), 'Favourable outcomes divided by all equally likely outcomes.', r),
    numeric('math-6', `Find the next term: ${x}, ${x+y}, ${x+2*y}, ${x+3*y}, …`, x+4*y, `Add ${y} each time.`),
    numeric('math-7', `A triangle has angles ${angle}° and ${angle+20}°. Find its third angle in degrees.`, 160-2*angle, 'The angles in a triangle sum to 180°.'),
    numeric('math-8', `How many seconds are in ${x} minutes ${y*5} seconds?`, x*60+y*5, `${x} × 60 + ${y*5}.`),
    choice('math-9', 'All gliders in a hangar are white. Some aircraft in the hangar are gliders. Which statement must be true?', 'Some aircraft in the hangar are white.', ['All white aircraft are gliders.', 'No powered aircraft are white.', 'All aircraft in the hangar are gliders.'], 'The aircraft known to be gliders must also be white.', r),
    { id:'math-10', prompt:`Solve over the real numbers: (x² + ${q}x)² − ${p*(p+q)}(x² + ${q}x) = 0. Select one answer for each part.`, fields:[
      {label:'Smallest root',expected:String(-p-q),format:'number',options:[String(-p),String(-p-q),String(p),String(q)]},
      {label:'Number of distinct real roots',expected:'4',format:'number',options:['1','2','3','4']},
      {label:'Sum of all roots',expected:String(-2*q),format:'number',options:[String(2*q),'0',String(-2*q),String(q)]}
    ], explanation:`Let u = x² + ${q}x. Then u(u − ${p*(p+q)}) = 0. The roots are 0, ${-q}, ${p}, ${-p-q}; their sum is ${-2*q}.` },
    { id:'math-11', prompt:`A rectangle has perimeter ${2*(x+y)} cm and length ${x} cm. Select one answer for each part.`, fields:[
      {label:'Width (cm)',expected:String(y),format:'number',options:[String(y+2),String(y),String(y+1),String(y+3)]},
      {label:'Area (cm²)',expected:String(x*y),format:'number',options:[String(x*y+5),String(x*y+10),String(x*y),String(x*y+15)]},
      {label:'Perimeter after both dimensions double (cm)',expected:String(4*(x+y)),format:'number',options:[String(4*(x+y)),String(2*(x+y)),String(8*(x+y)),String(x+y)]}
    ], explanation:`Width = perimeter / 2 − length = ${y}; area = ${x*y}; doubling all lengths doubles the perimeter.` },
  ];
}
export function physics(r: R): Question[] {
  const m=int(r,2,8), a=int(r,2,6), v=int(r,3,9), t=int(r,2,8), f=int(r,1,5)*60, ratio=int(r,2,5), h=int(r,2,7), area=int(r,2,8), voltage=int(r,2,8)*6, resistance=int(r,2,6), density=int(r,2,8)*100, volume=int(r,2,6);
  const round=(n:number)=>Math.round(n*100)/100;
  const vector=numeric('physics-6', `A ${f} N force is directed 30° above the horizontal. Find its upward component in N.`, f/2, 'Fy = F sin(30°) = F / 2.'); vector.diagram={type:'vector',values:[f,30]};
  const lever=choice('physics-7', `A ${f} N load acts downwards ${2} m to the left of a pivot. What force ${ratio*2} m to the right balances it?`, `${f/ratio} N downwards`, [`${f/ratio} N upwards`,`${f*ratio} N downwards`,`${f} N upwards`], `Balance moments: ${f} × 2 = force × ${ratio*2}. Downwards on the opposite side gives the opposing moment.`,r); lever.diagram={type:'lever',values:[f,2,ratio*2]};
  const incline=numeric('physics-15', `A ${m} kg block rests on a frictionless 30° slope. Take g = 10 m/s². What is the force down the slope in N?`, m*5, 'Force parallel to the slope = mg sin(30°) = mg/2.'); incline.diagram={type:'incline',values:[m,30]};
  return [
    numeric('physics-1', `A ${m} kg object accelerates at ${a} m/s². Find the net force in N.`,m*a,'F = ma.'),
    numeric('physics-2', `An object travels at a constant ${v} m/s for ${t} s. Find the distance in m.`,v*t,'Distance = speed × time.'),
    numeric('physics-3', `A speed increases from ${v} m/s to ${v+a*t} m/s in ${t} s. Find the acceleration in m/s².`,a,'Acceleration = change in velocity / time.'),
    numeric('physics-4', `Find the kinetic energy in J of a ${m*2} kg object moving at ${v} m/s.`,m*v*v,'Kinetic energy = ½mv².'),
    numeric('physics-5', `A ${m} kg mass rises by ${h} m. Take g = 10 m/s². Find the increase in potential energy in J.`,m*10*h,'Potential energy change = mgh.'),
    vector,lever,
    numeric('physics-8', `A force of ${f} N acts normally on ${area} m². Find the pressure in Pa, rounded to two decimal places.`,round(f/area),'Pressure = force / area.'),
    numeric('physics-9', `A resistor of ${resistance} Ω has ${voltage} V across it. Find the current in A, rounded to two decimal places.`,round(voltage/resistance),'Ohm’s law: I = V/R.'),
    numeric('physics-10', `A device uses ${voltage} V and draws ${m} A. Find its power in W.`,voltage*m,'Electrical power = voltage × current.'),
    numeric('physics-11', `A material has density ${density} kg/m³. Find the mass of ${volume} m³ in kg.`,density*volume,'Mass = density × volume.'),
    choice('physics-12', 'Which quantity is a vector?', 'Velocity', ['Mass','Temperature','Energy'],'Velocity has magnitude and direction.',r),
    numeric('physics-13', `A constant ${f} N force moves an object ${h} m in the force’s direction. Find the work in J.`,f*h,'Work = force × displacement in the force direction.'),
    numeric('physics-14', `A ${m*100} kg vehicle accelerates from ${v} m/s to ${v+a*t} m/s in ${t} s. Find the net force in N.`,m*100*a,'F = m × (final velocity − initial velocity) / time.'),
    incline,
  ];
}
