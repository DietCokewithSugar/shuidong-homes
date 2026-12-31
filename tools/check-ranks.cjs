// Run after build:tap:street. The SDK, saves and portrait images here are all local fixtures.
const fs=require('node:fs'),path=require('node:path'),E=require('../src/empire'),C=require('../src/consent'),G=require('../src/garage');
const root=path.resolve(__dirname,'..'),out=path.join(root,'work/qa/ranks');
fs.mkdirSync(out,{recursive:true});
const sizes=[[320,568],[360,640],[390,844],[568,320],[640,360],[844,390]];
const tap=fs.readFileSync(path.join(root,'tap-dist/index.html'),'utf8');
const channel=JSON.parse(tap.match(/const RentChannel=(\{[^\n]+\})/)[1]);
if(!Array.isArray(channel.board)||![3,4].includes(channel.board.length))throw Error('Build the three- or four-board channel first');
function inject(key,seed,choice,cfg){
 window.testAvatars={};
 window.onerror=msg=>document.body.dataset.status=String(msg);
 localStorage.setItem(key+':consent',JSON.stringify(choice));
 seed.stamp=Date.now();
 localStorage.setItem(key+'_five',JSON.stringify(seed));
 const names=['阿柚的钥匙','这是一位名字很长很长的包租公他的名字有二十多个字','小房东','咸鱼收租','阿柚的钥匙','晚风','云朵小街'];
 const rows=Array.from({length:100},(_,i)=>({rank:i+1,user:{openid:'mock'+i,name:names[i]||'房东 '+i,
  avatar:i%5===3?null:{smallUrl:'https://img.tapimg.com/test/'+i%8}}}));
 const writes=window.rankWrites=[],reads=window.rankReads=[];
 window.tap={getMenuButtonBoundingClientRect:()=>({bottom:39}),getLeaderboardManager:()=>({
  submitScores({scores,callback}){
   writes.push(...scores);
   callback.onSuccess({results:scores.map(s=>({...s,scoreResult:{rawScore:s.score}}))})
  },
  loadLeaderboardScores({leaderboardId,callback}){
   reads.push(leaderboardId);
   const n=cfg.board.indexOf(leaderboardId);
   const scores=rows.map((r,i)=>({...r,score:RentTap.encode(n,Math.floor([2.4e14,8.11e14,122,2010][n]/(1+i)))}));
   callback.onSuccess({scores,leaderboard:{score:scores[2]}})
  }
 })};
}
function measure(){
 const el=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q));
 const result=r=>document.body.dataset.status=r;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 async function run(){
  for(let i=0;i<100&&!el('.worldButton');i++)await wait(100);
  el('.worldButton').click();
  await document.fonts.ready;
  for(const i of [0,1,2,3,0]){
   el('[data-act="board:'+i+'"]').click();
   if(i===3&&RentChannel.board.length===3){
    check(el('.localCars')&&all('#rankingList li').length===2,'local car rows');
    check(el('#title').textContent.includes('本机')&&!el('[data-act="shareRank:3"]'),'private car board');
    check(el('#myValue').textContent==='30 / 2010 分'&&el('#rankingList li').textContent.includes(Garage.catalog[3].name),'local score');
    continue
   }
   for(let n=0;n<100&&!el('#rankingList li:first-child img.loaded');n++)await wait(50);
   await Promise.all(el('#dialog').getAnimations().map(a=>a.finished.catch(()=>{})));
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
   const list=el('#rankingList'),rows=all('#rankingList li');
   check(rows.length===100,'rows');
   check(el('#rankSelf .rankTitle').textContent.trim()==='初来乍到','my title');
   check(rows[2].classList.contains('rankMe')&&rows[2].querySelector('.rankTitle').textContent.trim()==='初来乍到','own row');
   check(rows.every(r=>r.querySelector('bdi').textContent&&r.querySelector('.rankFace')),'identity');
   check(rows.filter(r=>r.querySelector('.rankTitle').textContent).length===1,'private title');
   check(rows[3].querySelector('.rankFace').textContent==='咸','initial');
   check(rows[0].querySelector('img.loaded'),'photo');
   check(list.scrollHeight>list.clientHeight&&list.clientHeight>80,'scroll');
   for(const x of [list,el('#rankSelf'),...rows.slice(0,6),...all('.rankTotal,.boardTabs button,#dialog .foot button')]){
    check(x.clientWidth+1>=x.scrollWidth,'width '+x.className);
    check(x.getBoundingClientRect().right<=innerWidth+1,'right')
   }
   check(el('.myResult').getBoundingClientRect().bottom<=el('#dialog .foot').getBoundingClientRect().top+1,'rule clipped');
   check(el('#rankSelf').getBoundingClientRect().top>=el('.boardTabs').getBoundingClientRect().bottom,'tabs');
   check(el('#dialog').getBoundingClientRect().top>=el('#wallet').getBoundingClientRect().bottom,'top bar');
   check(el('#dialog .foot').getBoundingClientRect().bottom<=innerHeight+1,'footer');
   check(all('.boardTabs button').length===4,'tabs');
   if(i===3)check(el('#myValue').textContent==='670 分','collection points');
   check(all('.boardTabs button').every(b=>b.getBoundingClientRect().height>=43.9),'tab height');
   check(rows[0].querySelector('bdi').clientWidth>=42,'name');
   check(rows[1].querySelector('bdi').clientWidth<rows[1].querySelector('bdi').scrollWidth,'ellipsis');
   check(!list.innerHTML.includes('mock'),'account')
  }
  const click=k=>el('[data-act="'+k+'"]').click();
  for(const label of ['钥匙一串','','钥匙一串']){
   click('close');click('honor:home');click('honor:all');click('honor:item:homes2');click('honor:wear');
   click('close');el('.worldButton').click();
   for(let n=0;n<100&&!el('#rankingList .rankMe');n++)await wait(50);
   check(el('#rankSelf .rankTitle').textContent.trim()===label,'my change '+label);
   check(el('#rankingList .rankMe .rankTitle').textContent.trim()===label,'row change '+label);
   check(!el('#rankingList li .rankTitle').textContent,'other row')
  }
  check(new Set(window.rankReads).size===RentChannel.board.length&&window.rankReads.every(id=>RentChannel.board.includes(id)),'read ids');
  check(window.rankWrites.length&&window.rankWrites.every(w=>RentChannel.board.includes(w.leaderboardId)&&Object.keys(w).length===2),'score fields');
  if(RentChannel.board.length===4)check(window.rankWrites.some(w=>w.leaderboardId===RentChannel.board[3]&&w.score===30),'car score');
  result('PASS')
 }
 run().catch(e=>result(e.message))
}
const seed=E.start(43);E.post(seed,1000000n*E.S);for(let i=0;i<10;i++)E.buy(seed,0,0);E.advance(seed,30);seed.adViews=2;E.honors.refresh(seed,E);
G.credit(seed);G.draw(seed,10,()=>0);
const choice={...C.record({agreed:true,rank:true}),version:channel.board.length===4?3:2},run=Date.now();
const frames=sizes.map(([w,h],i)=>{
 const key='rank_qa_'+run+'_'+i,file='rank-'+w+'.html';
 const fixture='('+inject.toString()+')('+[key,seed,choice,channel].map(v=>JSON.stringify(v)).join(',')+');';
 const html=tap.replace("const key='rent_tap_h5_v1'","const key='"+key+"'")
  .replace(/const RentChannel=\{[^\n]+\}/,()=>fixture+'const RentChannel='+JSON.stringify(channel))
  .replace('face.append(img);img.src=url','face.append(img);img.src=(window.testAvatars[url]??=Atlas.broker(+url.slice(-1)).toDataURL())')
  .replace('</body>',()=>'<script>('+measure.toString()+')()</script></body>');
 fs.writeFileSync(path.join(out,file),html);
 return '<div><output>'+w+' × '+h+'</output><iframe aria-hidden="true" width="'+w+'" height="'+h+'" src="'+file+'"></iframe></div>'
});
fs.writeFileSync(path.join(out,'index.html'),`<!doctype html><meta charset="utf-8"><title>收租街 · 排行榜尺寸检查</title>
<style>body{background:#f1eee8;display:flex;gap:10px;align-items:start;flex-wrap:wrap;font:16px system-ui;color:#245947}
iframe{border:0;display:block}output{display:block;margin-bottom:6px}</style>
${frames.join('')}<script>setInterval(()=>{for(const f of document.querySelectorAll('iframe')){
 const s=f.contentDocument?.body?.dataset.status||'…',t=f.width+' × '+f.height+' '+s;
 if(f.previousSibling.textContent!==t)f.previousSibling.textContent=t
}},500)</script>`);
