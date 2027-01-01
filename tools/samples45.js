// Inserted only in the isolated, single-file build by tools/preview45.py.
let practiceRoot=null;
function sampleLink(){
 return act('samples:home',ico('city',25)+'<span>新玩法试玩<small>'+(practiceRoot?'切换样例或返回原进度':'购房对比 · 六城通关演出')+'</small></span>'+ico('next',18),'tapRank')
}
function makeSample(code){
 let d=E.start(code.length>1?35:325,Date.now());
 if(code==='invest'||code==='wait'){
  E.post(d,10000n*E.S);E.buy(d,0,0);E.buy(d,0,1);
  E.post(d,(code==='invest'?200n:880n)*E.S)
 }else{
  const dest=Number(code);
  for(let c=0;c<=dest;c++){
   E.post(d,10n**16n*E.S);
   for(let i=c?1:0;i<(dest===c?9:10);i++)E.buy(d,c,i);
   if(c<dest){
    E.honors.refresh(d,E);E.markPeak(d);
    const skills=d.skills.slice();skills[c]=4;
    d=E.rebirth(d,skills);E.claimStarter(d)
   }
  }
  // Fund a real portfolio with about eight seconds of rent left to earn.
  const cost=E.due(d,dest,9);
  for(let i=0;i<120&&E.normalX(d)*20n<cost;i++)E.buy(d,dest,8);
  // Simulate the existing owner's rent history before switching to the street.
  // A first-ever income medal must not obscure the eight-second preview.
  E.advance(d,300);
  E.post(d,cost-E.normalX(d)*8n)
 }
 for(const key of ['quiet','sound','music','musicLevel','fxLevel'])if(key in s)d[key]=s[key];
 E.honors.refresh(d,E);E.markPeak(d);
 return d
}
function samples(code){
 if(!['samples','settings'].includes(page))return;
 if(code==='home'){
  const pick=(id,name,line)=>act('samples:'+id,'<b>'+name+'</b><small>'+line+'</small>','sampleItem');
  panel('samples','新玩法试玩',
   '<p>点「老破小」，比较两种买法。</p><div class="sampleGrid">'+pick('invest','先买更快','现金 ¥200')+pick('wait','存钱更快','现金 ¥880')+
   '</div><p>地标筹资约 8 秒，买下后观看演出。</p><div class="sampleGrid">'+E.cities.map((title,i)=>pick(i,title,E.label(i,9))).join('')+
   '</div><small>样例进度不保存。可在设置里切换或退出。</small>',
   practiceRoot?act('samples:back','返回原进度','green'):act('settings','返回设置','plain'));
  return
 }
 if(!/^(back|invest|wait|[0-5])$/.test(code)||code==='back'&&!practiceRoot)return;
 const back=code==='back',landmark=code.length===1;
 const next=back?practiceRoot:makeSample(code);
 if(!practiceRoot){save();practiceRoot=s}
 stop();close();hideTip();Rewards.clear();
 if(back)practiceRoot=null;
 s=next;s.stamp=Date.now();streak=0;lastBuy=-Infinity;mapEvent=null;
 tab='houses';mode=1;prevKey='';mapKey='';setFolded(false,false);
 clearTimeout(noticeTimer);$('message').className='';$('toast').classList.remove('on');
 resetTips();profile.changed([],true);effects();save();redraw(true);score();
 if(landmark)$('list').scrollTop=$('list').scrollHeight;
 if(back)toast('已返回原进度');
 else tipAfter=performance.now()+18000
}
