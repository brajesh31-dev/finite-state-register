const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/finite-state-register/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  assert.equal((await p.goto(url)).status(),200);
  const read=id=>p.locator("#"+id).textContent();
  const value=id=>p.locator("#"+id).inputValue();
  const click=async id=>{
    if(width<=390)await p.locator("#"+id).tap();
    else await p.locator("#"+id).click();
  };
  await p.waitForFunction(()=>document.getElementById("rows").children.length===4);
  const current=()=>p.locator('#graph [data-current="true"]').getAttribute("data-state");
  const trace=()=>p.locator("#rows tr td:last-child").allTextContents();
  assert.deepEqual(await trace(),["A","B","C","C"]);
  assert.equal(await read("applied-receipt"),"101 · final C · Rejected");
  assert.equal(await current(),"A");
  assert.equal(await p.locator("#graph path.edge").count(),6);
  const edge=p.locator('#graph [data-from="A"][data-symbol="1"]');
  assert.equal(await edge.getAttribute("data-to"),"B");
  assert.equal(await edge.getAttribute("marker-end"),"url(#graph-arrow)");
  await p.locator("#step").focus();await p.keyboard.press("End");
  assert.equal(await current(),"C");assert.equal(await value("step"),"3");
  assert.equal(await read("step-receipt"),"After 3 symbol(s): state C");
  assert.equal(await p.locator('#rows tr[aria-current="step"]').getAttribute("data-step"),"3");
  await p.keyboard.press("Home");assert.equal(await current(),"A");
  await click("preset-1");
  assert.equal(await read("draft-receipt"),"01 · final C · Accepted");
  assert.equal(await read("applied-receipt"),"101 · final C · Rejected");
  await click("apply");assert.deepEqual(await trace(),["A","B","C"]);
  assert.equal(await read("history"),"1");
  await click("undo");assert.deepEqual(await trace(),["A","B","C","C"]);
  await p.locator("#accept-2").focus();await p.keyboard.press("Space");
  await click("apply");assert.equal(await read("applied-receipt"),"101 · final C · Accepted");
  await p.locator("#transition-1").selectOption("2");await click("apply");
  assert.deepEqual(await trace(),["A","C","B","A"]);
  assert.equal(await edge.getAttribute("data-to"),"C");
  await p.locator("#word").fill("2");assert.equal(await read("draft-receipt"),"Invalid draft");
  assert.ok(await p.locator("#apply").isDisabled());
  await click("preset-2");await click("apply");
  assert.equal(await read("applied-receipt"),"ε · final A · Accepted");
  assert.deepEqual(await trace(),["A"]);
  await click("reset");assert.equal(await read("history"),"0");
  assert.deepEqual(await trace(),["A","B","C","C"]);
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth,
    table:document.querySelector(".tablewrap").clientWidth,
    tableScroll:document.querySelector(".tablewrap").scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  if(width===320)assert.ok(layout.tableScroll>layout.table);
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
