// Render the staged static bundle in a local Chrome process; no network dependencies.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, extname } from 'node:path';
import { createServer } from 'node:http';

import assert from 'node:assert/strict';

const browser = ['google-chrome', 'chromium', 'chromium-browser']
  .find(name => spawnSync('which', [name], {stdio:'ignore'}).status === 0);
if (!browser) throw new Error('No installed Chromium-compatible browser');
const profile = await mkdtemp(join(tmpdir(), 'academic-homepage-'));
const out = resolve(process.argv[3] || 'site-preview');
const entry = resolve(process.argv[2] || '_site/index.html');
const siteRoot = dirname(entry);
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server = createServer(async (req,res)=>{
  try {
    const path=new URL(req.url,'http://localhost').pathname;
    const file=resolve(siteRoot,'.'+(path==='/'?'/index.html':path));
    if(!(file===siteRoot || file.startsWith(siteRoot+'/'))) throw Error('unsafe path');
    res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');
    res.end(await readFile(file));
  } catch { res.statusCode=404;res.end('Not found'); }
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
await mkdir(out, {recursive:true});
const child = spawn(browser, [
  '--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  '--disable-background-networking', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', '--remote-debugging-address=127.0.0.1',
  '--user-data-dir='+profile, 'about:blank'
], {stdio:'ignore'});
let ws;
try {
  const delay = ms=>new Promise(r=>setTimeout(r,ms));
  let port;
  for (let i=0;i<80;i++) {
    try { port = (await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]; if(port)break; } catch {}
    await delay(100);
  }
  assert(port,'Chrome debugging port was not created');
  const pages = await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws = new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});
  let id=0;
  const pending = new Map();
  ws.addEventListener('message', evt=>{
    const msg=JSON.parse(evt.data);
    if(!msg.id)return;
    const p=pending.get(msg.id);
    if(!p)return;
    pending.delete(msg.id);
    msg.error?p.reject(Error(JSON.stringify(msg.error))):p.resolve(msg.result);
  });
  const send = (method,params={})=>new Promise((resolve,reject)=>{
    const key=++id;const timer=setTimeout(()=>{pending.delete(key);reject(Error('CDP timeout '+method))},10000);
    pending.set(key,{resolve:x=>{clearTimeout(timer);resolve(x)},reject:x=>{clearTimeout(timer);reject(x)}});
    ws.send(JSON.stringify({id:key,method,params}));
  });
  await send('Page.enable');
  const variants=[
    ['desktop-light',1440,900,'light',false],
    ['desktop-dark',1440,900,'dark',false],
    ['laptop-dark',1280,720,'dark',false],
    ['laptop-light',1280,720,'light',false],
    ['laptop-zh-dark',1280,720,'dark',false,'zh'],
    ['laptop-zh-light',1280,720,'light',false,'zh'],
    ['mobile-light',390,844,'light',true],
    ['mobile-dark',390,844,'dark',true],
    ['mobile-zh-light',390,844,'light',true,'zh'],
  ];
  const results=[];
  const failures=[];
  for(const [name,width,height,theme,mobile,lang="en"] of variants){
    const url=origin+(lang==="zh"?"/zh.html":"/index.html");
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile,screenWidth:width,screenHeight:height});
    await send('Emulation.setEmulatedMedia',{media:'screen',features:[{name:'prefers-color-scheme',value:theme}]});
    await send('Storage.clearDataForOrigin',{origin,storageTypes:"local_storage"});
    await send('Page.navigate',{url});
    let info;
    for(let i=0;i<50;i++){
      const r=await send('Runtime.evaluate',{expression:`(() => {
        const visible = document.querySelector('#root');
        const card = visible?.querySelector('.showcase-row');
        const img = visible?.querySelector('.portrait-frame img');
        const preview = card?.querySelector('.row-media img');
        if(document.documentElement.lang.split('-')[0] !== '${lang}' || document.documentElement.dataset.theme !== '${theme}' || document.readyState !== 'complete' || !card || !img?.complete || !img.naturalWidth || !preview?.complete || !preview.naturalWidth) return null;
        return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,
          firstResourceTop:Math.round(card.getBoundingClientRect().top), firstResourceBottom:Math.round(card.getBoundingClientRect().bottom),
          resourceCount:visible.querySelectorAll('#study .showcase-row').length, imageLoaded:img.naturalWidth>0 && preview.naturalWidth>0,
          hasEmptyProjects:!!visible.querySelector('#projects'), hasDisclosure:!!visible.querySelector('.learning-provenance'),
          columns:getComputedStyle(card).gridTemplateColumns.split(' ').length,
          lang:document.documentElement.lang.split('-')[0],title:document.title,dark:document.documentElement.dataset.theme==='dark', background:getComputedStyle(document.body).backgroundColor};
      })()`,returnByValue:true});
      info=r.result.value;
      if(info)break;
      await delay(100);
    }
    assert(info, name+' never rendered');
    assert.equal(info.width,width,name+' viewport width');
    assert.equal(info.height,height,name+' viewport height');
    assert(info.scrollWidth<=width,name+' horizontal overflow');
    assert.equal(info.resourceCount,5,name+' resource count');
    assert.equal(info.columns,mobile?1:2,name+' restored preview-row columns');
    assert(!info.hasEmptyProjects && info.hasDisclosure,name+' ownership boundaries');
    assert.equal(info.dark,theme==='dark',name+' theme');
    assert.equal(info.lang,lang,name+' document language');
    console.log(name, JSON.stringify(info));
    if(!mobile && info.firstResourceTop>=height) failures.push(name+" first resource starts below first screen");
    if(mobile && info.firstResourceTop>=height) failures.push(name+" first resource top "+info.firstResourceTop+" exceeds "+height);
    const screenshot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,fromSurface:true});
    const bytes=Buffer.from(screenshot.data,'base64');
    assert.equal(bytes.readUInt32BE(16),width,name+' PNG width');
    assert.equal(bytes.readUInt32BE(20),height,name+' PNG height');
    await writeFile(join(out,name+'.png'),bytes);
    results.push({name,...info});
  }
  await writeFile(join(out,'measurements.json'),JSON.stringify(results,null,2)+'\n');
  console.log('Verified staged homepage screenshots:',JSON.stringify(results));
  if(failures.length) throw new Error(failures.join('; '));
} finally {
  ws?.close();
  server.close();
  child.kill();
  await new Promise(r=>setTimeout(r,300));
  await rm(profile,{recursive:true,force:true});
}
