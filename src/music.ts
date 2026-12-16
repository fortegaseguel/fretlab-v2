export const melody=[52,55,57,59,60,59,57,55,52];
const scale=[0,2,4,5,7,9,11];
export function harmony(note:number,degree:3|6){const octave=Math.floor(note/12);const index=scale.indexOf(note%12);if(index<0)throw new Error("Nota fuera de Do mayor");const next=index+degree-1;return (octave+Math.floor(next/7))*12+scale[next%7];}
export function noteName(n:number){return ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"][n%12];}
export function position(n:number){const open=[64,59,55,50,45,40];const candidates=open.map((o,i)=>({string:i+1,fret:n-o})).filter(p=>p.fret>=0&&p.fret<=24);return candidates.sort((a,b)=>a.fret-b.fret)[0];}

export type Position={string:number;fret:number};
export function candidates(note:number,min=0,max=12):Position[]{return [64,59,55,50,45,40].map((o,i)=>({string:i+1,fret:note-o})).filter(p=>p.fret>=min&&p.fret<=max)}
export function voicings(notes:number[],min=0,max=12):Position[][]{
 let result:Position[][]=[[]];
 for(const note of notes)result=result.flatMap(v=>candidates(note,min,max).filter(p=>!v.some(q=>q.string===p.string)).map(p=>[...v,p]));
 return result.filter(v=>{const frets=v.map(p=>p.fret).filter(f=>f>0);return frets.length<2||Math.max(...frets)-Math.min(...frets)<=4});
}
const center=(v:Position[])=>{const f=v.filter(p=>p.fret>0);return f.length?f.reduce((s,p)=>s+p.fret,0)/f.length:0};
const localCost=(v:Position[])=>Math.abs(center(v)-5)*.35+(v.length===2?Math.abs(v[0].string-v[1].string)*.6:0);
const movement=(a:Position[],b:Position[])=>Math.abs(center(a)-center(b))*2+b.reduce((s,p,i)=>s+(a[i]?Math.abs(p.fret-a[i].fret)*.5+Math.abs(p.string-a[i].string)*.8:0),0);
export function fingerPhrase(notes:number[][],min=0,max=12):Position[][]{
 if(!notes.length)return [];
 const layers=notes.map(n=>voicings(n,min,max));
 if(layers.some(l=>!l.length))return [];
 let costs=layers[0].map(localCost);const parents:number[][]=[[]];
 for(let i=1;i<layers.length;i++){const prev=costs;const links:number[]=[];costs=layers[i].map(v=>{let best=Infinity,k=0;layers[i-1].forEach((a,j)=>{const c=prev[j]+movement(a,v)+localCost(v);if(c<best){best=c;k=j}});links.push(k);return best});parents.push(links)}
 let k=costs.indexOf(Math.min(...costs));const path:Position[][]=[];
 for(let i=layers.length-1;i>=0;i--){path.unshift(layers[i][k]);k=parents[i][k]}
 return path;
}
