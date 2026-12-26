import {useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {ContactShadows,Environment,Html} from '@react-three/drei';
import * as THREE from 'three';
import type {Country} from '../data/countries';

type Burst={countryId:string;emoji:string;id:number}|null;
type Props={countries:Country[];progress:number[];running:boolean;burst:Burst};

function Leg({x,z,phase}:{x:number;z:number;phase:number}){
 const pivot=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(pivot.current)pivot.current.rotation.z=Math.sin(clock.elapsedTime*13+phase)*.58;});
 return <group ref={pivot} position={[x,-.12,z]}>
  <mesh position={[0,-.29,0]} castShadow><capsuleGeometry args={[.075,.43,4,8]}/><meshStandardMaterial color="#493020" roughness={.78}/></mesh>
  <mesh position={[.035,-.53,.015]} castShadow><boxGeometry args={[.19,.11,.17]}/><meshStandardMaterial color="#171512" roughness={.6}/></mesh>
 </group>;
}
function Horse({country,x,z,running,boosted}:{country:Country;x:number;z:number;running:boolean;boosted:boolean}){
 const root=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(root.current){root.current.position.y=.03+(running?Math.abs(Math.sin(clock.elapsedTime*13+z))* .10:0);root.current.rotation.z=running?Math.sin(clock.elapsedTime*13+z)*.025:0;}});
 return <group ref={root} position={[x,.25,z]} scale={boosted?1.12:1}>
  <mesh castShadow position={[-.08,.15,0]} scale={[.68,.34,.27]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color={country.color} roughness={.52} metalness={.05}/></mesh>
  <mesh castShadow position={[.48,.43,0]} rotation={[0,0,-.48]} scale={[.23,.49,.2]}><capsuleGeometry args={[.28,.55,6,12]}/><meshStandardMaterial color={country.color} roughness={.5}/></mesh>
  <mesh castShadow position={[.73,.77,0]} scale={[.34,.25,.22]}><sphereGeometry args={[1,20,14]}/><meshStandardMaterial color={country.color}/></mesh>
  <mesh castShadow position={[.88,.65,0]} scale={[.22,.12,.19]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#35251e"/></mesh>
  <mesh castShadow position={[.61,1.02,0]} rotation={[0,0,-.2]}><coneGeometry args={[.09,.28,8]}/><meshStandardMaterial color="#38241c"/></mesh>
  <mesh castShadow position={[.81,.87,.19]}><sphereGeometry args={[.035,12,12]}/><meshStandardMaterial color="#fff7dc" emissive="#fff0bf" emissiveIntensity={.3}/></mesh>
  <mesh position={[.82,.87,.22]}><sphereGeometry args={[.018,10,10]}/><meshStandardMaterial color="#17120f"/></mesh>
  <mesh castShadow position={[-.65,.34,0]} rotation={[0,0,.4]}><coneGeometry args={[.12,.72,8]}/><meshStandardMaterial color="#2a1a14"/></mesh>
  <mesh castShadow position={[0,.49,0]} scale={[.35,.07,.3]}><sphereGeometry args={[1,16,10]}/><meshStandardMaterial color="#f2d28b" roughness={.5}/></mesh>
  <Leg x={-.48} z={-.13} phase={0}/><Leg x={-.48} z={.13} phase={Math.PI}/>
  <Leg x={.32} z={-.13} phase={Math.PI*.7}/><Leg x={.32} z={.13} phase={Math.PI*1.7}/>
  <Html position={[1.02,1.08,.18]} center distanceFactor={10} style={{pointerEvents:'none'}}><span className="horse-3d-flag" aria-label={country.name}>{country.flag}</span></Html>
  {boosted&&<pointLight position={[0,1.3,0]} color="#ffe36b" intensity={2.5} distance={2.5}/>}
 </group>;
}
function Scene({countries,progress,running,burst}:{countries:Country[];progress:number[];running:boolean;burst:Burst}){
 return <>
  <ambientLight intensity={1.15}/>
  <directionalLight position={[-3,9,7]} intensity={2.2} castShadow shadow-mapSize={[2048,2048]}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.22,0]} receiveShadow><planeGeometry args={[19,12]}/><meshStandardMaterial color="#245d30" roughness={1}/></mesh>
  {countries.map((c,i)=>{const z=(countries.length-1)/2-i;return <group key={c.id}>
   <mesh position={[0,-.13,z*.82]}><boxGeometry args={[18,.035,.76]}/><meshStandardMaterial color={i%2?'#286d36':'#327c3e'} roughness={1}/></mesh>
   <mesh position={[0,-.105,z*.82-.39]}><boxGeometry args={[18,.025,.018]}/><meshStandardMaterial color="#c5e4a4" transparent opacity={.35}/></mesh>
   <Horse country={c} x={-7.65+Math.min(100,progress[i]||0)*.137} z={z*.82} running={running} boosted={burst?.countryId===c.id}/>
  </group>})}
  <mesh position={[-7.9,.05,0]}><boxGeometry args={[.08,.35,10]}/><meshStandardMaterial color="#f4e8c8"/></mesh>
  <mesh position={[6.2,.05,0]}><boxGeometry args={[.13,.5,10]}/><meshStandardMaterial color="#f6f0dd"/></mesh>
  {Array.from({length:11},(_,i)=><mesh key={i} position={[6.2,.32,(i-5)*.82]}><boxGeometry args={[.14,.14,.14]}/><meshStandardMaterial color={i%2?'#171717':'#fff'}/></mesh>)}
  <ContactShadows position={[0,-.2,0]} opacity={.35} scale={20} blur={2.5} far={5}/>
  <Environment preset="sunset"/>
 </>;
}
export default function RaceScene({countries,progress,running,burst}:Props){
 return <div className="race-board race-board-3d">
  <div className="race-labels">{countries.map((c,i)=><div key={c.id}><span>{c.flag}</span><b>{c.code}</b></div>)}</div>
  <Canvas shadows dpr={[1,1.5]} camera={{position:[0,8.5,17],fov:37}} gl={{antialias:true,alpha:false}}>
   <color attach="background" args={['#143d20']}/>
   <Scene countries={countries} progress={progress} running={running} burst={burst}/>
  </Canvas>
  <div className="race-start-label">START</div><div className="race-finish-label">FINISH 🏁</div>
  <div className="race-percent">{countries.map((c,i)=><b key={c.id}>{Math.round(progress[i]||0)}%</b>)}</div>
 </div>;
}