'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),test=require('node:test');
const config=fs.readFileSync('src/config.js','utf8'),economy=fs.readFileSync('src/economy.js','utf8');
const {E,V,C,TYPE,NEIGHBORS}=Function('module',config+'\n'+economy+'\nreturn {E:Engine,V:Venture,C:CITY,TYPE,NEIGHBORS}')({exports:{}});
const alias=Function('TYPE',fs.readFileSync('src/opening.js','utf8').split('\n').find(line=>line.startsWith('const homeType='))+'\nreturn homeType')(TYPE);
const source=fs.readFileSync('src/estate.js','utf8'),rowSource=source.slice(source.indexOf('function ownedRow5('),source.indexOf('function assets()'));
const row=(s,p)=>Function('s','E','NEIGHBORS','face','iconPerson','house','homeType','rarityStamp','CITY','esc','full','cash','label','p',rowSource+'\nreturn ownedRow5(p)')(
 s,E,NEIGHBORS,i=>'<span class="face">'+i+'</span>',()=>'<svg/>',()=>'<canvas class="modelSheet"></canvas>',alias,()=>'',C,x=>String(x),x=>'¥'+x,x=>'¥'+x,x=>x.name,p);
test('Owned rows use the same real property type as the model and management detail',()=>{
 const s=V.start(1,0),p=V.search(s,0,0);p.t=1;p.starter=true;p.deposit=4233;
 const x=V.search(s,1,0);p.client=x;
 const html=row(s,p);
 assert.match(html,/转租合同 · 老公房/);assert.doesNotMatch(html,/青年公寓/);
 assert.match(html,/class="modelSheet"/);assert.match(html,/class="face"/);
 assert.match(html,/可退押金/);assert.match(html,/¥4233/);assert.match(html,/月净租/);
});
