import {useMemo,useState} from 'react';
import {Play,Pause,RotateCcw,Trophy,Gift,Zap,Maximize2,Flag,Flame} from 'lucide-react';
import {countries} from './data/countries';
import RaceScene from './game/RaceScene';
const gifts=[{name:'Rose',emoji:'🌹',country:'eg',power:3},{name:'Heart',emoji:'💖',country:'sa',power:5},{name:'Doughnut',emoji:'🍩',country:'ma',power:7},{name:'Rocket',emoji:'🚀',country:'br',power:12},{name:'Crown',emoji:'👑',country:'fr',power:20},{name:'Lion',emoji:'🦁',country:'us',power:30},{name:'Gift',emoji:'🎁',country:'dz',power:5},{name:'Star',emoji:'⭐',country:'ar',power:5},{name:'Sunglasses',emoji:'😎',country:'de',power:7},{name:'Cap',emoji:'🧢',country:'jp',power:7},{name:'GG',emoji:'🎉',country:'it',power:10},{name:'Fireworks',emoji:'🎆',country:'tr',power:15}];
type Burst={countryId:string;emoji:string;id:number};
export default function App(){
 const [progress,setProgress]=useState<number[]>(countries.map(()=>0));
 const [running,setRunning]=useState(false),[winner,setWinner]=useState<string|null>(null),[round,setRound]=useState(1),[selected,setSelected]=useState(gifts[0]);
 const [feed,setFeed]=useState<string[]>(['الجمهور هو اللي بيحرك الخيول بالهدايا!']);
 const [burst,setBurst]=useState<Burst|null>(null),[sound,setSound]=useState(false),[raceStarted,setRaceStarted]=useState(false);
 const ranking=useMemo(()=>countries.map((c,i)=>({...c,progress:progress[i]})).sort((a,b)=>b.progress-a.progress),[progress]);
 function playCue(power:number){if(!sound)return;try{const AudioCtx=window.AudioContext||(window as any).webkitAudioContext;const ctx=new AudioCtx();const osc=ctx.createOscillator();const gain=ctx.createGain();osc.connect(gain);gain.connect(ctx.destination);osc.frequency.value=power>=15?880:520;gain.gain.setValueAtTime(.08,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18);osc.start();osc.stop(ctx.currentTime+.18);}catch{}}
 function reset(){setProgress(countries.map(()=>0));setWinner(null);setRunning(false);setBurst(null);setRaceStarted(false);setFeed(['تم تصفير السباق']);}
 function sendGift(g=selected){if(!running||winner){setFeed(x=>['ابدأ السباق الأول لإرسال الهدايا',...x].slice(0,6));return;}const i=countries.findIndex(c=>c.id===g.country);if(i<0)return;
  setProgress(old=>{const n=[...old];n[i]=Math.min(100,n[i]+g.power);if(n[i]>=100){setWinner(countries[i].id);setRunning(false);setFeed(x=>[`🏆 ${countries[i].flag} ${countries[i].name} فاز بالسباق!`,...x].slice(0,6));}return n;});
  const burstId=Date.now();setBurst({countryId:g.country,emoji:g.emoji,id:burstId});window.setTimeout(()=>setBurst(current=>current?.id===burstId?null:current),850);
  setFeed(x=>[`🎁 ${g.emoji} ${g.name} → ${countries[i].flag} +${g.power}%`,...x].slice(0,6));playCue(g.power);
 }
 function start(){if(winner){setProgress(countries.map(()=>0));setWinner(null);setRound(x=>x+1);}setRunning(true);setRaceStarted(true);setFeed(x=>[`🏁 الجولة ${round} بدأت — انطلقوا!`,...x].slice(0,6));}
 const winnerCountry=countries.find(c=>c.id===winner);
 return <main className="app-shell">
  <header className="topbar"><div className="brand"><span>🌍</span><div><b>WORLD RACE</b><small>HORSE RACING LIVE</small></div></div><div className="round">ROUND <b>{String(round).padStart(2,'0')}</b></div><button className="sound-toggle" onClick={()=>setSound(v=>!v)}>{sound?'🔊 SOUND ON':'🔇 SOUND OFF'}</button><button className="fullscreen" onClick={()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}><Maximize2 size={17}/> FULL SCREEN</button></header>
  <section className="podium">{ranking.slice(0,3).map((c,i)=><div className={'podium-card p'+i} key={c.id}><span>{['🥇','🥈','🥉'][i]}</span><b>{c.flag} {c.name}</b><strong>{Math.round(c.progress)}%</strong><small>{i===0?'1ST PLACE':i===1?'2ND PLACE':'3RD PLACE'}</small></div>)}<div className={'live '+(running?'live-now':'')}>{running?<><i/> RACE LIVE</>:raceStarted?'RACE PAUSED':'READY TO RACE'}</div></section>
  <section className="stage"><div className="stage-head"><div><small>12 COUNTRIES • 12 HORSES</small><h1>THE GREAT HORSE RACE</h1></div><b><Flame size={15}/> كل هدية بتدي حصانك دفعة!</b></div><RaceScene countries={countries} progress={progress} running={running} burst={burst}/>
   {winnerCountry&&<div className="winner"><div className="winner-confetti">✨ 🎊 ✨</div><Trophy size={26}/> <div><small>WE HAVE A WINNER!</small><strong>{winnerCountry.flag} {winnerCountry.name}</strong></div><button onClick={()=>{reset();setRound(x=>x+1)}}>الجولة التالية ↻</button></div>}
  </section>
  <nav className="controls"><button className="start" onClick={start} disabled={running}><Play size={16} fill="currentColor"/> START RACE</button><button onClick={()=>setRunning(false)} disabled={!running}><Pause size={16}/> PAUSE</button><button onClick={reset}><RotateCcw size={16}/> RESET</button><span>🎁 الهدايا هي الوقود — مين هيوصل الأول؟</span></nav>
  <section className="bottom"><div className="gift-panel"><div className="heading"><div><small>LIVE GIFT POWER</small><h2>اختار هدية وحرّك حصانك</h2></div><Gift/></div><div className="gifts">{gifts.map(g=><button className={selected.name===g.name?'chosen':''} key={g.name} onClick={()=>setSelected(g)}><span>{g.emoji}</span><b>{g.name}</b><small>{countries.find(c=>c.id===g.country)?.flag} +{g.power}%</small></button>)}</div><div className="selected-gift">الهدية المختارة: <b>{selected.emoji} {selected.name}</b> — {countries.find(c=>c.id===selected.country)?.flag} <strong>+{selected.power}%</strong></div><button className="send" onClick={()=>sendGift()} disabled={!running}><Zap size={16} fill="currentColor"/> SEND GIFT BOOST</button><div className="feed"><b><Flag size={13}/> LIVE GIFT FEED</b>{feed.map((x,i)=><p key={i}>{x}</p>)}</div></div>
  <div className="leader"><div className="heading"><div><small>LIVE STANDINGS</small><h2>ترتيب كل الدول</h2></div><Trophy/></div>{ranking.map((c,i)=><div className={'leader-row '+(i===0&&c.progress>0?'leader-first':'')} key={c.id}><span>{String(i+1).padStart(2,'0')}</span><b>{c.flag} {c.name}</b><div><i style={{width:c.progress+'%',background:c.color}}/></div><strong>{Math.round(c.progress)}%</strong></div>)}</div></section>
  <footer>WORLD RACE • الجمهور هو اللي بيحدد الفائز • 12 HORSES</footer>
 </main>
}