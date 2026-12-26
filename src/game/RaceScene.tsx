import type {Country} from '../data/countries';
type Burst={countryId:string;emoji:string;id:number}|null;
type Props={countries:Country[];progress:number[];running:boolean;burst:Burst};
export default function RaceScene({countries,progress,running,burst}:Props){
 return <div className="race-board">
  <div className="track-start"><span>START</span></div><div className="track-finish"><span>🏁</span></div>
  {countries.map((c,i)=>{const p=progress[i]||0;const boosted=burst?.countryId===c.id;return <div className={`horse-lane ${i%2?'lane-dark':'lane-light'} ${boosted?'lane-boost':''}`} key={c.id}>
   <div className="lane-country"><span className="lane-flag">{c.flag}</span><b>{c.code}</b></div>
   <div className="lane-track"><div className="lane-progress" style={{width:p+'%',background:c.color}}/>
    <div className={`horse-runner ${running?'galloping':''} ${boosted?'horse-boost':''}`} style={{left:`calc(${Math.min(96,p)}% + 5px)`}}><span className="horse-emoji">🐎</span><small>{c.flag}</small>{boosted&&<><em>+BOOST!</em><i className="boost-particle">{burst?.emoji}</i></>}</div>
   </div><strong className="lane-percent">{Math.round(p)}%</strong>
  </div>})}
 </div>
}