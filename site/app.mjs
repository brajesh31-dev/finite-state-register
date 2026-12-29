import {names,initial,presets,valid,inspect,clone,commit,undo,equal} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied=clone(initial),draft=clone(initial),history=[],step=0;
const text=(id,s)=>{$(id).textContent=s};
const ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
}
function edgePath(from,to,symbol){
 const x=60+120*from,y=60+120*to,sign=symbol===0?-1:1;
 if(from===to){
  return {d:"M "+(x-13)+" "+(100+sign*17)+" C "+(x-42)+" "+(100+sign*76)+
   " "+(x+42)+" "+(100+sign*76)+" "+(x+13)+" "+(100+sign*17),lx:x,ly:100+sign*61};
 }
 const dir=to>from?1:-1,side=dir,mid=(x+y)/2,bend=symbol===0?52:86;
 return {d:"M "+(x+22*dir)+" 100 Q "+mid+" "+(100+side*bend)+" "+(y-22*dir)+" 100",
  lx:mid,ly:100+side*(bend/2+8)};
}
function graph(id,s,current){
 const svg=$(id);svg.replaceChildren();
 const defs=node("defs",{}),marker=node("marker",{id:id+"-arrow",viewBox:"0 0 10 10",
  refX:9,refY:5,markerWidth:5,markerHeight:5,orient:"auto-start-reverse"});
 marker.append(node("path",{d:"M 0 0 L 10 5 L 0 10 z",class:"arrow"}));
 defs.append(marker);svg.append(defs);
 for(let from=0;from<3;from++)for(let sym=0;sym<2;sym++){
  const to=s.transitions[from*2+sym],e=edgePath(from,to,sym);
  svg.append(node("path",{d:e.d,class:"edge sym-"+sym,"data-from":names[from],
   "data-to":names[to],"data-symbol":sym,"marker-end":"url(#"+id+"-arrow)"}));
  const label=node("text",{x:e.lx,y:e.ly,"text-anchor":"middle",class:"edge-label"});
  label.textContent=sym;svg.append(label);
 }
 for(let i=0;i<3;i++){
  const x=60+120*i,g=node("g",{"data-state":names[i],"data-current":String(i===current),
   "data-accept":String(s.accept[i])});
  g.append(node("circle",{cx:x,cy:100,r:22,class:i===current?"state current":"state"}));
  if(s.accept[i])g.append(node("circle",{cx:x,cy:100,r:17,class:"accept-ring"}));
  const t=node("text",{x,y:104,"text-anchor":"middle"});t.textContent=names[i];
  g.append(t);svg.append(g);
 }
}
function receipt(s,r){
 return (s.word||"ε")+" · final "+names[r.final]+" · "+(r.accepted?"Accepted":"Rejected");
}
function showStep(a){
 $("step").max=applied.word.length;$("step").value=step;text("step-value",step);
 const row=a.trace[step];text("step-receipt","After "+step+" symbol(s): state "+names[row.to]);
 graph("graph",applied,row.to);
 for(const tr of $("rows").children){
  if(Number(tr.dataset.step)===step)tr.setAttribute("aria-current","step");
  else tr.removeAttribute("aria-current");
 }
}
function table(a){
 $("rows").replaceChildren();
 for(const row of a.trace){
  const tr=document.createElement("tr");tr.dataset.step=row.step;
  for(const v of [row.step,row.symbol||"—",row.from===null?"—":names[row.from],names[row.to]]){
   const td=document.createElement("td");td.textContent=v;tr.append(td);
  }
  $("rows").append(tr);
 }
}
function sync(){
 draft.transitions.forEach((v,i)=>{$("transition-"+i).value=String(v);});
 draft.accept.forEach((v,i)=>{$("accept-"+i).checked=v;});
 $("word").value=draft.word;
}
function refresh(message){
 const a=inspect(applied);table(a);showStep(a);text("applied-receipt",receipt(applied,a));
 if(valid(draft)){
  const d=inspect(draft);graph("draft-graph",draft,d.final);
  text("draft-receipt",receipt(draft,d));
  text("draft-trace",d.trace.map(row=>names[row.to]).join(" → "));
  $("apply").disabled=equal(applied,draft);text("status",message);
 }else{
  $("draft-graph").replaceChildren();text("draft-receipt","Invalid draft");
  text("draft-trace","");$("apply").disabled=true;text("status","Use up to six binary symbols");
 }
 $("undo").disabled=history.length===0;text("history",history.length);
}
for(let i=0;i<6;i++){
 const l=document.createElement("label"),select=document.createElement("select");
 l.textContent=names[Math.floor(i/2)]+" reads "+i%2;select.id="transition-"+i;
 names.forEach((name,j)=>{
  const o=document.createElement("option");o.value=String(j);o.textContent=name;select.append(o);
 });
 select.addEventListener("change",()=>{draft.transitions[i]=Number(select.value);refresh("Draft changed");});
 l.append(select);$("transitions").append(l);
}
for(let i=0;i<3;i++){
 const l=document.createElement("label"),input=document.createElement("input");input.type="checkbox";
 input.id="accept-"+i;input.addEventListener("change",()=>{
  draft.accept[i]=input.checked;refresh("Draft changed");
 });
 l.append(input,document.createTextNode(names[i]));$("accept").append(l);
}
$("word").addEventListener("input",()=>{draft.word=$("word").value;refresh("Draft changed");});
$("step").addEventListener("input",()=>{step=Number($("step").value);showStep(inspect(applied));});
presets.forEach((p,i)=>{
 const b=document.createElement("button");b.id="preset-"+i;
 b.textContent=["Initial","Alternate","Empty accepted","Three-cycle"][i];
 b.addEventListener("click",()=>{draft=clone(p);sync();refresh("Preset drafted");});
 $("presets").append(b);
});
$("apply").addEventListener("click",()=>{
 ({applied,history}=commit(applied,draft,history));step=0;refresh("Applied");
});
$("undo").addEventListener("click",()=>{
 ({applied,history}=undo(applied,history));draft=clone(applied);step=0;sync();refresh("Undone");
});
$("reset").addEventListener("click",()=>{
 applied=clone(initial);draft=clone(initial);history=[];step=0;sync();refresh("Reset");
});
sync();refresh("Ready");
