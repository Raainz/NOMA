const { chromium } = require('playwright'); const path=require('path'), fs=require('fs');
(async()=>{const dir=path.join(__dirname,'out','tmp');fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1080,height:1920},recordVideo:{dir,size:{width:1080,height:1920}}});
const p=await ctx.newPage();await p.goto('file://'+path.join(__dirname,'reel-premiers-pas.html'));await p.waitForTimeout(1500);
await p.evaluate(()=>window.start());await p.waitForTimeout(31500);await ctx.close();await b.close();})();
