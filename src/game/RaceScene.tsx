import type {Country} from '../data/countries';
type Burst={countryId:string;emoji:string;id:number}|null;
type Props={countries:Country[];progress:number[];running:boolean;burst:Burst};
function HorseSprite({coat,flag}:{coat:string;flag:string}){
 return <svg className="horse-sprite" viewBox="0 0 150 100" role="img" aria-label={`Race horse ${flag}`}>
  <defs><linearGradient id="coat" x1="0" y1="0" x2="0.9" y2="1"><stop offset="0" stopColor="#d99a55"/><stop offset=".55" stopColor={coat}/><stop offset="1" stopColor="#63351f"/></linearGradient><linearGradient id="mane" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#39251e"/><stop offset="1" stopColor="#100e0d"/></linearGradient></defs>
  <ellipse cx="72" cy="87" rx="49" ry="6" fill="#07180d" opacity=".35"/>
  <g className="horse-tail"><path d="M34 39 Q15 29 20 12 Q24 25 34 20 Q17 39 39 49" fill="url(#mane)" stroke="#17100e" strokeWidth="2"/></g>
  <g className="horse-body"><path d="M34 39 Q44 26 69 31 Q87 26 105 39 L112 54 Q96 67 64 64 Q43 64 31 53Z" fill="url(#coat)" stroke="#4b2a1a" strokeWidth="2"/>
   <path d="M91 39 Q103 26 108 13 L119 8 Q130 13 126 27 L116 48 L104 52Z" fill="url(#coat)" stroke="#4b2a1a" strokeWidth="2"/>
   <path d="M116 10 L119 1 L124 11 M105 13 L105 5 L112 13" fill="#9c6039" stroke="#4b2a1a" strokeWidth="2"/>
   <path d="M118 25 Q129 25 134 30 L128 36 L113 33Z" fill="#3b2119"/><circle cx="119" cy="18" r="2.3" fill="#fff"/><circle cx="120" cy="18" r="1.1" fill="#111"/>
   <path d="M101 12 Q96 24 105 31 Q95 27 94 17 Q89 29 82 32 Q87 17 91 12Z" fill="url(#mane)"/>
   <path d="M43 36 Q57 27 77 35" fill="none" stroke="#f2c17e" strokeWidth="3" opacity=".45"/>
   <path d="M58 36 L89 35 L95 48 L65 52Z" fill={coat} stroke="#f5d78b" strokeWidth="2"/><path d="M65 38 L85 38" stroke="#f5d78b" strokeWidth="3"/>
  </g>
  <g className="horse-legs leg-a"><path d="M44 57 Q41 68 37 78 L34 84 L42 85 Q49 72 53 62" fill="#744326" stroke="#40251b" strokeWidth="4" strokeLinecap="round"/><path d="M32 83 L42 83 L40 89 L31 89Z" fill="#211b18"/></g>
  <g className="horse-legs leg-b"><path d="M63 60 Q68 72 65 82 L63 88 L71 88 Q78 72 75 61" fill="#9b6339" stroke="#40251b" strokeWidth="4" strokeLinecap="round"/><path d="M62 86 L72 86 L72 91 L61 91Z" fill="#211b18"/></g>
  <g className="horse-legs leg-c"><path d="M91 59 Q94 70 101 78 L106 84 L113 81 Q105 67 104 55" fill="#744326" stroke="#40251b" strokeWidth="4" strokeLinecap="round"/><path d="M104 81 L114 78 L117 84 L108 88Z" fill="#211b18"/></g>
  <g className="horse-legs leg-d"><path d="M106 49 Q115 59 119 70 L125 78 L132 74 Q127 59 116 43" fill="#9b6339" stroke="#40251b" strokeWidth="4" strokeLinecap="round"/><path d="M123 75 L132 71 L136 77 L127 81Z" fill="#211b18"/></g>
  <path d="M34 41 Q28 31 30 23 Q35 30 39 32" fill="none" stroke="#201411" strokeWidth="5" strokeLinecap="round"/>
 </svg>
}
export default function RaceScene({countries,progress,running,burst}:Props){
 return <div className="race-board">
  <div className="track-start"><span>START</span></div><div className="track-finish"><span>🏁</span></div>
  {countries.map((c,i)=>{const p=progress[i]||0;const boosted=burst?.countryId===c.id;return <div className={`horse-lane ${i%2?'lane-dark':'lane-light'} ${boosted?'lane-boost':''}`} key={c.id}>
   <div className="lane-country"><span className="lane-flag">{c.flag}</span><b>{c.code}</b></div>
   <div className="lane-track"><div className="lane-progress" style={{width:p+'%',background:c.color}}/>
    <div className={`horse-runner ${running?'galloping':''} ${boosted?'horse-boost':''}`} style={{left:`calc(${Math.min(96,p)}% + 5px)`}}><HorseSprite coat={c.color} flag={c.flag}/><small className="horse-country-flag">{c.flag}</small>{boosted&&<><em>+BOOST!</em><i className="boost-particle">{burst?.emoji}</i></>}</div>
   </div><strong className="lane-percent">{Math.round(p)}%</strong>
  </div>})}
 </div>
}