import type { Dial, Question } from './types';
const pos = (angle: number, radius: number) => ({ x: Math.sin(angle * Math.PI / 180) * radius, y: -Math.cos(angle * Math.PI / 180) * radius });
export function Clock({ value }: { value: NonNullable<Question['clock']> }) {
  const {hour,minute,rotation,numeral} = value, label=pos(numeral*30,107), h=pos(hour*30,64), m=pos(minute*6,96);
  return <svg className="clock-drawing" viewBox="-150 -150 300 300" role="img" aria-label="Rotated clock with one numbered mark"><g transform={`rotate(${rotation})`} stroke="currentColor"><circle r="135" fill="#fffdf4" strokeWidth="3"/>{Array.from({length:60},(_,i)=>{const a=pos(i*6,i%5===0?121:127),b=pos(i*6,130);return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth="2"/>;})}<text x={label.x} y={label.y} dy=".35em" textAnchor="middle" stroke="none" fontSize="24" fill="currentColor">{numeral}</text><line x2={h.x} y2={h.y} strokeWidth="7" strokeLinecap="round"/><line x2={m.x} y2={m.y} strokeWidth="3" strokeLinecap="round"/><circle r="5" fill="currentColor"/></g></svg>;
}
function Instrument({dial}:{dial:Dial}) {
  const pointer=pos(dial.pointer*45,48);
  return <svg viewBox="-75 -75 150 150" role="img" aria-label={`${dial.color} instrument with a ${dial.shape}`}><circle r="69" fill={dial.color==='red'?'#df7775':'#fffdf4'} stroke="currentColor" strokeWidth="3"/>{Array.from({length:8},(_,i)=>{const a=pos(i*45,55),b=pos(i*45,68);return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeWidth="3"/>;})}{dial.labels.map(i=>{const p=pos(i*45,43);return <text key={i} x={p.x} y={p.y} dy=".35em" textAnchor="middle" fontSize="17">{(dial.offset+dial.direction*i+80)%8+1}</text>;})}<line x2={pointer.x} y2={pointer.y} stroke="currentColor" strokeWidth="4"/>{dial.shape==='circle'?<circle r="7" fill="currentColor"/>:<rect x="-7" y="-7" width="14" height="14" fill="currentColor"/>}</svg>;
}
export function Instruments({dials}:{dials:Dial[]}) { return <div className="instruments">{[dials.slice(0,3),dials.slice(3,5),dials.slice(5)].map((row,i)=><div className="instrument-row" key={i}>{row.map((d,j)=><Instrument key={j} dial={d}/>)}</div>)}</div>; }
export function PhysicsDiagram({value}:{value:NonNullable<Question['diagram']>}) {
  if (value.type === 'incline' && value.values[1] === 60) {
    const [mass, angle, height] = value.values;
    return <svg className="physics-drawing" viewBox="0 0 440 220" role="img"
      aria-label="Block sliding down a 60 degree incline" stroke="currentColor" fill="none" strokeWidth="2.5">
      <path d="M170 15 V195 H274 Z M150 15 H165 M150 195 H165 M157 15 V195"/>
      <path d="M249 195 A25 25 0 0 1 261.5 173.35"/>
      <g transform="translate(202 70.4) rotate(60)">
        <rect x="-21" y="-33" width="42" height="33" fill="#d1e6f2"/>
        <path d="M28 -16 H82 l-10 -6 M82 -16 l-10 6"/>
      </g>
      <g stroke="none" fill="currentColor">
        <text x="142" y="112" textAnchor="end">{height} m</text>
        <text x="250" y="52">{mass} kg</text>
        <text x="211" y="176">{angle}°</text>
      </g>
    </svg>;
  }
  return <svg className="physics-drawing" viewBox="0 0 440 220" role="img" aria-label={value.type==='lever'?'Load to the left of a pivot; unknown vertical force to the right.':value.type==='vector'?'Force directed above the horizontal axis.':'Block on an inclined plane.'} fill="none" stroke="currentColor" strokeWidth="2.5">
    {value.type==='lever'?<><path d="M40 100H400M150 100l-18 35h36zM50 40v100m-7-10 7 10 7-10M390 95v10"/><text x="25" y="25" stroke="none" fill="currentColor">{value.values[0]} N</text><text x="375" y="78" stroke="none" fill="currentColor">F?</text><path d="M50 165H150M150 165H390M50 155v20M150 155v20M390 155v20"/><text x="80" y="195" stroke="none" fill="currentColor">{value.values[1]} m</text><text x="255" y="195" stroke="none" fill="currentColor">{value.values[2]} m</text></>:value.type==='vector'?<><path d="M65 175H395M65 175V15M65 175L340 16m-20 1 20-1-9 17"/><text x="200" y="70" stroke="none" fill="currentColor">{value.values[0]} N</text><text x="115" y="160" stroke="none" fill="currentColor">{value.values[1]}°</text><text x="400" y="180" stroke="none" fill="currentColor">x</text><text x="45" y="20" stroke="none" fill="currentColor">y</text></>:<><path d="M40 215H390V13Z"/><g transform="translate(210 117) rotate(-30)"><rect x="-25" y="-34" width="50" height="34" fill="#d1e6f2"/></g><text x="180" y="50" stroke="none" fill="currentColor">{value.values[0]} kg</text><text x="100" y="205" stroke="none" fill="currentColor">{value.values[1]}°</text></>}
  </svg>;
}
