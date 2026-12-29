export const names=["A","B","C"];
export const initial={transitions:[0,1,2,0,1,2],accept:[true,false,false],word:"101"};
export const presets=[initial,{transitions:[1,0,1,2,1,0],accept:[false,false,true],word:"01"},
 {transitions:[0,0,1,1,2,2],accept:[true,false,false],word:""},
 {transitions:[1,1,2,2,0,0],accept:[false,false,true],word:"10101"}];
const dense=(a,n,test)=>Array.isArray(a)&&a.length===n&&
 Array.from({length:n},(_,i)=>i).every(i=>Object.hasOwn(a,i)&&test(a[i]));
export const valid=s=>s!==null&&typeof s==="object"&&
 dense(s.transitions,6,v=>Number.isInteger(v)&&v>=0&&v<=2)&&
 dense(s.accept,3,v=>typeof v==="boolean")&&typeof s.word==="string"&&
 s.word.length<=6&&!/[^01]/.test(s.word);
export function inspect(s){
 if(!valid(s))throw new RangeError("Use six transition targets, three flags and at most six binary symbols");
 const trace=[{step:0,symbol:"",from:null,to:0}];
 let state=0;
 for(const [i,symbol] of [...s.word].entries()){
  const next=s.transitions[state*2+Number(symbol)];
  trace.push({step:i+1,symbol,from:state,to:next});state=next;
 }
 return {trace,final:state,accepted:s.accept[state]};
}
const sameArray=(a,b)=>a.every((v,i)=>v===b[i]);
export const equal=(a,b)=>a.word===b.word&&sameArray(a.transitions,b.transitions)&&sameArray(a.accept,b.accept);
export const clone=s=>({transitions:[...s.transitions],accept:[...s.accept],word:s.word});
export function commit(applied,draft,history){
 inspect(draft);
 return equal(applied,draft)?{applied,history}:
  {applied:clone(draft),history:[...history,clone(applied)].slice(-32)};
}
export function undo(applied,history){
 return history.length?{applied:clone(history.at(-1)),history:history.slice(0,-1)}:
  {applied,history};
}
