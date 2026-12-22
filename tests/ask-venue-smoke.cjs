// "Chiedi al tuo locale": the local assistant answers from page data, opens the right place,
// never certifies compliance and sends no network request. Run: node tests/ask-venue-smoke.cjs
const {chromium,webkit}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}fs.readFile(file,(err,buf)=>{if(err){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(buf)})});
const ask=(page,q)=>page.evaluate(q=>{const a=RMAsk.answer(q);return {kind:a.kind,title:a.title,text:a.text.join(' '),actions:a.actions.map(x=>x.label)}},q);
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine,viewport] of [['desktop Chromium',chromium,{width:1440,height:900}],['mobile WebKit',webkit,{width:390,height:844}]]){const browser=await engine.launch({headless:true});
try{const context=await browser.newContext({viewport});const page=await context.newPage(),errors=[],remote=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(!r.url().startsWith(url))remote.push(r.url())});
// Home cockpit
await page.goto(url+'/index.html');assert.equal(await page.evaluate(()=>RMAsk.source),'cockpit');
let a=await ask(page,'Cosa devo fare adesso?');assert.equal(a.kind,'next');assert.match(a.text,/1\. Isola i prodotti/);
a=await ask(page,'Perché è STOP?');assert.equal(a.kind,'why');assert.match(a.text,/frigorifero/);assert.match(a.text,/non attesta conformità/);
a=await ask(page,'Il locale è conforme HACCP?');assert.equal(a.kind,'compliance');assert.match(a.text,/non se il locale è conforme/);assert.doesNotMatch(a.text,/(^|\. )(Il locale )?è conforme|sei in regola con/i);
a=await ask(page,'Come va il food cost?');assert.match(a.text,/Food cost 29%/);
a=await ask(page,'Chi manca in sala?');assert.match(a.text,/manca 1 persona/);
a=await ask(page,'Quali scadenze ho?');assert.match(a.text,/12:20 · HACCP/);
await page.click('#ask-open');assert.equal(await page.evaluate(()=>document.activeElement.id),'ask-input');
await page.fill('#ask-input','Perché è STOP?');await page.keyboard.press('Enter');assert.equal(await page.getAttribute('#ask-out','data-kind'),'why');
await page.locator('.ask-btn.primary').click();assert.equal(await page.evaluate(()=>document.getElementById('area-dialog').open),true,'action opens the cockpit drawer');
// Food cost follows the stored value
await page.evaluate(()=>{localStorage.setItem('manzo.control-room.prototype.v1',JSON.stringify({done:{cold:true},closing:{},food:37}))});await page.reload();
a=await ask(page,'food cost');assert.match(a.text,/37%.*Urgente/);a=await ask(page,'cosa faccio adesso');assert.doesNotMatch(a.text,/Isola i prodotti/);
// Control Room
await page.goto(url+'/workspace.html');assert.equal(await page.evaluate(()=>RMAsk.source),'control-room');
a=await ask(page,'Perché è STOP?');assert.equal(a.kind,'why');assert.match(a.title,/STOP consigliato/);assert.match(a.text,/giornata simulata non è avviata/);
a=await ask(page,'Chi manca in squadra?');assert.equal(a.kind,'staff');assert.ok(a.actions.includes('Apri Squadra e turni'));
await page.click('#ask-open');await page.fill('#ask-input','cosa devo fare adesso');await page.keyboard.press('Enter');await page.locator('.ask-btn.primary').click();
assert.equal(await page.evaluate(()=>document.getElementById('ask-dialog').open),false);assert.equal(await page.evaluate(()=>document.querySelector('[data-ux-panel="opening"]').hidden),false,'action opens the Opening area');
assert.equal((await ask(page,'xyz qwerty')).kind,'unknown');
assert.deepEqual(errors,[],name+' page errors');assert.deepEqual(remote,[],name+' remote requests');console.log('ask-venue ok:',name)}finally{await browser.close()}}}
finally{server.close()}})().catch(e=>{console.error(e);process.exit(1)});
