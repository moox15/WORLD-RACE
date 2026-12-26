import type { Country } from '../data/countries';
type Props={countries:Country[];progress:number[];running:boolean};
export default function RaceScene({countries,progress,running}:Props){
 return <div className="race-board">
  <div className="track-start">START</div><div className="track-finish">🏁</div>
  {countries.map((c,i)=>{const p=progress[i]||0;return <div className={`horse-lane ${i%2?'lane-dark':'lane-light'}`} key={c.id}>
   <div className="lane-country"><span className="lane-flag">{c.flag}</span><b>{c.code}</b></div>
   <div className="lane-track"><div className="lane-progress" style={{width:p+'%',background:c.color}}/>
    <div className={`horse-runner ${running?'galloping':''}`} style={{left:`calc(${Math.min(96,p)}% + 5px)`}}><span>🐎</span><small>{c.flag}</small></div>
   </div><strong className="lane-percent">{Math.round(p)}%</strong>
  </div>})}
 </div>
}