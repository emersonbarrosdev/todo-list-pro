// Render the approved SVG using the project's existing Playwright Chromium; no new dependency.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('@playwright/test');
const root = path.join(__dirname, '..');
async function main() {
  const svg = fs.readFileSync(path.join(root,'docs/brand/nottiva/v1/svg/icone-digital.svg'));
  const browser=await chromium.launch();
  let pngs;
  try {
    const page=await browser.newPage({deviceScaleFactor:1});
    pngs=[];
    for(const size of [16,32]){
      await page.setViewportSize({width:size,height:size});
      await page.setContent('<style>html,body{margin:0;width:100%;height:100%;background:transparent}svg{display:block;width:100%;height:100%}</style>'+svg.toString('utf8'));
      pngs.push({size,png:await page.screenshot({omitBackground:true})});
    }
  } finally {await browser.close();}
  const header=Buffer.alloc(6+16*pngs.length);header.writeUInt16LE(1,2);header.writeUInt16LE(pngs.length,4);
  let offset=header.length;
  pngs.forEach(({size,png},i)=>{const pos=6+i*16;header[pos]=size;header[pos+1]=size;header.writeUInt16LE(1,pos+4);header.writeUInt16LE(32,pos+6);header.writeUInt32LE(png.length,pos+8);header.writeUInt32LE(offset,pos+12);offset+=png.length;});
  fs.writeFileSync(path.join(root,'src/favicon.svg'),svg);
  fs.writeFileSync(path.join(root,'src/favicon.ico'),Buffer.concat([header,...pngs.map(x=>x.png)]));
  console.log('Nottiva SVG and 16/32px ICO generated; PNG encoding can vary by Chromium version.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
