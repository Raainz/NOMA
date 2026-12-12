/* node record.js <timeline.json> <out.webm> : joue la timeline et écrit offset de départ (s) dans <out>.offset */
const { chromium } = require('playwright'); const path=require('path'), fs=require('fs');
(async()=>{const [tlp,out]=process.argv.slice(2);const TL=JSON.parse(fs.readFileSync(tlp));const dir=path.dirname(out);fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch();const t0=Date.now();
const ctx=await b.newContext({viewport:{width:1080,height:1920},recordVideo:{dir,size:{width:1080,height:1920}}});
const p=await ctx.newPage();await p.addInitScript(`window.TL=${JSON.stringify(TL)}`);
await p.goto('file://'+path.join(__dirname,'player.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
const ts=Date.now();await p.evaluate(()=>window.startTL());await p.waitForFunction(()=>window.__done,null,{timeout:120000});await p.waitForTimeout(400);
const v=p.video();await ctx.close();await v.saveAs(out);await b.close();fs.writeFileSync(out+'.offset',String((ts-t0)/1000));})();
