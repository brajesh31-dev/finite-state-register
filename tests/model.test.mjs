import test from "node:test";
import assert from "node:assert/strict";
import {initial,valid,inspect,clone,commit,undo} from "../site/model.mjs";
const words=[""];
for(let n=1;n<=6;n++)for(let i=0;i<2**n;i++)words.push(i.toString(2).padStart(n,"0"));
function oracle(transitions,word){
 const table={A:{"0":"ABC"[transitions[0]],"1":"ABC"[transitions[1]]},
  B:{"0":"ABC"[transitions[2]],"1":"ABC"[transitions[3]]},
  C:{"0":"ABC"[transitions[4]],"1":"ABC"[transitions[5]]}};
 const states=["A"];
 for(const symbol of word)states.push(table[states.at(-1)][symbol]);
 return states;
}
test("All transition tables, strings and accepting flags",()=>{
 let cases=0;
 for(let code=0;code<729;code++){
  const transitions=Array.from({length:6},(_,i)=>Math.floor(code/3**i)%3);
  for(const word of words){
   const states=oracle(transitions,word),final="ABC".indexOf(states.at(-1));
   for(let mask=0;mask<8;mask++){
    const accept=[0,1,2].map(i=>Boolean(mask&(1<<i)));
    const r=inspect({transitions,accept,word});
    assert.equal(r.final,final);assert.equal(r.accepted,Boolean(mask&(1<<final)));
    assert.equal(r.trace.length,states.length);
    for(let j=0;j<states.length;j++){
     assert.deepEqual(r.trace[j],{step:j,symbol:j===0?"":word[j-1],
      from:j===0?null:"ABC".indexOf(states[j-1]),to:"ABC".indexOf(states[j])});
    }
    cases++;
   }
  }
 }
 assert.equal(cases,740664);
});
test("Invalid states, dense arrays and empty word",()=>{
 const bad=[null,undefined,{...initial,word:"2"},{...initial,word:"0000000"},{...initial,word:"0\n"},
  {...initial,transitions:Array(6)},{...initial,accept:Array(3)},
  {...initial,transitions:[0,1,2,0,1,3]},{...initial,accept:[true,false,0]}];
 for(const s of bad){assert.equal(valid(s),false);assert.throws(()=>inspect(s),RangeError);}
 assert.equal(inspect({...initial,word:""}).accepted,true);
 assert.equal(inspect(initial).accepted,false);
});
test("Distinct snapshots, copy isolation and bounded history",()=>{
 let applied=clone(initial),history=[],draft={...clone(initial),word:"0"};
 ({applied,history}=commit(applied,draft,history));assert.equal(history.length,1);
 draft.transitions[0]=2;assert.equal(applied.transitions[0],0);
 ({applied,history}=commit(applied,{...clone(initial),word:"0"},history));
 assert.equal(history.length,1);
 ({applied,history}=undo(applied,history));assert.deepEqual(applied,initial);
 for(let i=0;i<40;i++)({applied,history}=commit(applied,{...clone(initial),word:words[i]},history));
 assert.equal(history.length,32);
});
