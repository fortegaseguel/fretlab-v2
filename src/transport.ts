import {useEffect,useRef,useState} from "react";
import type {Score} from "./components/model";
export function useTransport(score:Score,bpm:number,loop:boolean,range:[number,number]){
 const [tick,setTick]=useState(0),[playing,setPlaying]=useState(false);
 const ctx=useRef<AudioContext|null>(null),frame=useRef(0),nodes=useRef<OscillatorNode[]>([]),cursor=useRef(0);
 function cancel(){cancelAnimationFrame(frame.current);for(const n of nodes.current){try{n.stop()}catch{}}nodes.current=[]}
 function pause(){cancel();setPlaying(false)}
 function seek(t:number){pause();cursor.current=Math.max(0,Math.min(score.durationTicks,t));setTick(cursor.current)}
 function stop(){seek(range[0])}
 function tone(pitch:number,start:number,length:number,volume=.09){const c=ctx.current??new AudioContext();ctx.current=c;void c.resume();const o=c.createOscillator(),g=c.createGain();o.type="triangle";o.frequency.value=440*2**((pitch-69)/12);g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(volume,start+.008);g.gain.exponentialRampToValueAtTime(.001,start+Math.max(.02,length));o.connect(g).connect(c.destination);o.start(start);o.stop(start+Math.max(.025,length)+.01);nodes.current.push(o);o.onended=()=>{nodes.current=nodes.current.filter(n=>n!==o);o.disconnect();g.disconnect()}}
 function audition(p:number){const c=ctx.current??new AudioContext();ctx.current=c;tone(p,c.currentTime,.45)}
 function play(){cancel();const c=ctx.current??new AudioContext();ctx.current=c;void c.resume();const start=cursor.current>=range[1]||cursor.current<range[0]?range[0]:cursor.current;const seconds=60/bpm/480;const base=c.currentTime+.035;
 for(const e of score.events){if(e.pitch===undefined||e.startTick>=range[1]||e.startTick+e.durationTicks<=start)continue;const attack=Math.max(start,e.startTick);const end=Math.min(range[1],e.startTick+e.durationTicks);tone(e.pitch,base+(attack-start)*seconds,(end-attack)*seconds*.95,.07)}
 setPlaying(true);function update(){const t=Math.min(range[1],start+Math.max(0,c.currentTime-base)/seconds);cursor.current=t;setTick(t);if(t>=range[1]){if(loop){cursor.current=range[0];play()}else pause();return}frame.current=requestAnimationFrame(update)}frame.current=requestAnimationFrame(update)}
 useEffect(()=>{cancel();cursor.current=range[0];setTick(range[0]);setPlaying(false);return cancel},[score,bpm,loop,range[0],range[1]]);
 useEffect(()=>()=>{void ctx.current?.close()},[]);
 return {tick,playing,play,pause,stop,seek,audition};
}
