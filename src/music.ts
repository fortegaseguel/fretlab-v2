export const melody=[64,67,69,71,72,71,69,67,64];
const scale=[0,2,4,5,7,9,11];
export function harmony(note:number,degree:3|6){const octave=Math.floor(note/12);const index=scale.indexOf(note%12);if(index<0)throw new Error("Nota fuera de Do mayor");const next=index+degree-1;return (octave+Math.floor(next/7))*12+scale[next%7];}
export function noteName(n:number){return ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"][n%12];}
export function position(n:number){const open=[64,59,55,50,45,40];const candidates=open.map((o,i)=>({string:i+1,fret:n-o})).filter(p=>p.fret>=0&&p.fret<=24);return candidates.sort((a,b)=>a.fret-b.fret)[0];}
