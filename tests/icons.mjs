// Makes the PNG icons from web/icon.svg. PW=path node tests/icons.mjs
import{createRequire}from'node:module';import fs from'node:fs';const{chromium}=createRequire(import.meta.url)(process.env.PW);const b=await chromium.launch({channel:'msedge'}),s=fs.readFileSync('web/icon.svg','utf8');
for(const n of[192,512]){const p=await b.newPage({viewport:{width:n,height:n}});await p.setContent(`<style>body{margin:0}svg{display:block;width:100vw}</style>${s}`);await p.screenshot({path:`web/icon-${n}.png`})}await b.close();
