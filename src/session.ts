import {fingerPhrase,type FingeringOptions} from "./music";
import type {MusicalEvent,Score} from "./components/model";
export const tuning=[40,45,50,55,59,64];
export interface Material {id:string;title:string;source:"study"|"playground"|"import";score:Score;tuning:number[];root:number;min:number;max:number}
export function makeMaterial(title:string,notes:number[][],bpm=90,root=0,min=0,max=12,source:Material["source"]="study",step=480,options:FingeringOptions={}):Material{
 const path=fingerPhrase(notes,min,max,options);
 if(path.length!==notes.length)throw new Error("No existe una digitación completa en la región seleccionada.");
 const events:MusicalEvent[]=notes.flatMap((ns,i)=>ns.map((pitch,j)=>({id:i+":"+j,track:"lead",pitch,startTick:i*step,durationTicks:step,velocity:90,string:6-path[i][j].string,fret:path[i][j].fret})));
 return {id:crypto.randomUUID(),title,source,score:{events,durationTicks:notes.length*step,tempo:[{tick:0,bpm}],beatsPerBar:4},tuning:[...tuning],root,min,max};
}
export function readLibrary():Material[]{try{return JSON.parse(localStorage.getItem("fretlab.v2.materials")||"[]")}catch{return []}}
export function saveMaterial(m:Material){const all=readLibrary();localStorage.setItem("fretlab.v2.materials",JSON.stringify([m,...all.filter(x=>x.id!==m.id)]));}
export function deleteMaterial(id:string){localStorage.setItem("fretlab.v2.materials",JSON.stringify(readLibrary().filter(x=>x.id!==id)))}
export function simplify(m:Material):Material{
 const groups=new Map<number,MusicalEvent[]>();for(const e of m.score.events){const g=groups.get(e.startTick)??[];g.push(e);groups.set(e.startTick,g)}
 const events=[...groups.values()].map(g=>g.reduce((a,b)=>(a.pitch??0)>=(b.pitch??0)?a:b));
 return {...m,id:crypto.randomUUID(),title:m.title+" · voz superior",score:{...m.score,events}};
}
export function transpose(m:Material,delta:number):Material{
 const groups=new Map<number,MusicalEvent[]>();for(const e of m.score.events){const g=groups.get(e.startTick)??[];g.push(e);groups.set(e.startTick,g)}
 const rows=[...groups.values()].sort((a,b)=>a[0].startTick-b[0].startTick);
 if(rows.some(g=>g.some(e=>e.pitch===undefined)))throw new Error("Material sin altura definida");
 const path=fingerPhrase(rows.map(g=>g.map(e=>e.pitch!+delta)),m.min,m.max);
 if(path.length!==rows.length)throw new Error("La transposición no cabe en la región.");
 return {...m,id:crypto.randomUUID(),title:m.title+" · "+(delta>0?"+":"")+delta+" st",root:(m.root+delta+12)%12,score:{...m.score,events:rows.flatMap((g,i)=>g.map((e,j)=>({...e,pitch:e.pitch!+delta,string:6-path[i][j].string,fret:path[i][j].fret})))}};
}
