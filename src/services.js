// TapTap H5. Public IDs are bound by the build, never guessed or read from arbitrary query strings.
const Platform=(()=>{
 const api=()=>globalThis.tap;
 const key='property_journal_v6',oldKey='property_journal_v2';
 let memo={},storage=true;
 function read(k){try{return localStorage.getItem(k)??memo[k]}catch{storage=false;return memo[k]}}
 function write(k,v){memo[k]=v;try{localStorage.setItem(k,v);return true}catch{storage=false;return false}}
 // Validate five-market references before folding Chengdu into Beijing and
 // Shanghai into Manhattan. Otherwise invalid cross-city links become local.
 function migrateAtlas(s){
  if(s.atlas!==undefined)return s.atlas===2;
  const map=[0,1,1,2,2],wait=[45,120,240,360,540],open=[0,850000,4200000,12500000,40000000];
  const city=c=>Number.isInteger(c)&&c>=0&&c<5,local=(n,c)=>Number.isInteger(n)&&Math.floor(n/3)===c;
  if(!city(s.city)||s.merge!==undefined||s.chain!==undefined||![s.cities,s.owned,s.delivered].every(a=>Array.isArray(a)&&a.every(city)))return false;
  if(!Array.isArray(s.offers)||s.offers.length!==5||s.offers.some((a,c)=>!Array.isArray(a)||a.length>12||a.some(p=>p.c!==c)))return false;
  if(s.jobs.length>5||s.jobs.some(j=>!city(j.c)||j.c!==j.home.c))return false;
  const t=s.town??{...Engine.Town.make(),projects:Array(5).fill(0),time:Array(15).fill(0),replies:Array(15).fill(0)};
  const projects=t.projects;
  if(![projects,t.time,t.replies].every(Array.isArray)||projects.length!==5||t.time.length!==15||t.replies.length!==15)return false;
  if(projects.some((r,c)=>![0,1,2].includes(r)||r&&!s.biz&&!t.replies.slice(3*c,3*c+3).every(Boolean)))return false;
  for(let n=0;n<15;n++){
   const max=wait[Math.floor(n/3)],v=t.time[n];
   if(!Number.isFinite(v)||v<0||v>max||t.replies[n]&&v<max)return false
  }
  const people=s.biz?.people||[],byId=new Map(people.map(x=>[x.id,x.c]));
  if(people.some(x=>!city(x.c)||x.n!==-1&&!local(x.n,x.c)))return false;
  const homes=[...s.deals,...s.offers.flat(),...s.saved,...s.jobs.map(j=>j.home),...t.leads,...(t.hunt?[t.hunt.p]:[])];
  for(const h of homes){
   if(!city(h.c)||h.legacyTax!==undefined||h.oldClub!==undefined||(h.club??0)!==projects[h.c])return false;
   if(h.guest!=null&&!local(h.guest,h.c)||h.signature!=null&&!local(h.signature,h.c))return false;
   if(h.client&&(h.client.c!==h.c||byId.get(h.client.id)!==h.c))return false
  }
  if(t.hunt&&s.peak<open[t.hunt.p.c])return false;
  const task=s.office?.task;
  if(task&&(!city(task.c)||s.peak<open[task.c]||task.price!==[180,540,1620,2520,4680][task.c]))return false;
  s.town=t;
  // Preserve the time left on partially completed and already ready letters.
  t.time=t.time.map((v,n)=>v?GUEST_WAIT[Engine.Town.city(n)]-(wait[Math.floor(n/3)]-v):0);
  for(let i=15;i<NEIGHBORS.length;i++){t.time.push(0);t.replies.push(0)}
  s.merge={last:s.id,projects};
  t.projects=[projects[0],projects[2]||projects[1],projects[4]||projects[3],0];
  for(const h of homes){
   if(h.c===1||h.c===3)h.legacyTax=h.c===1?.005:.008;
   if(h.c>0)delete h.land6;
   if((h.club??0)!==t.projects[map[h.c]]){h.club??=0;h.oldClub=true}
  }
  // In memory, clients and collection cards can share object references.
  const cards=[...Object.values(s.folio?.stamps||{}),...Object.values(s.folio?.best||{})];
  for(const p of new Set([...homes,...homes.map(h=>h.client).filter(Boolean),...people,...s.jobs,...cards])){
   if(!city(p.c))return false;
   p.c=map[p.c]
  }
  s.offers=[s.offers[0],s.offers[1].concat(s.offers[2]),s.offers[3].concat(s.offers[4]),[]];
  const to=c=>map[c],list=a=>[...new Set(a.map(to))];
  s.city=to(s.city);s.cities=list(s.cities);s.owned=list(s.owned);s.delivered=s.delivered.map(to);
  if(task){
   task.c=to(task.c);
   const view={...s,city:task.c},agreed=task.price;
   task.price=Office.price(view);
   // Check the full mandate before cancellation, including quantity and delay.
   if(!Office.valid(s))return false;
   if(task.price!==agreed||!Office.room(view)){
    s.office.task=null;s.office.notice=2
   }
  }
  s.atlas=2;
  return true
 }
 // Overflow and different project benefits are grandfathered only for old
 // properties belonging to the two separate source cities of a merged market.
 function checkMerge(s){
  const m=s.merge;
  if(m!==undefined&&(!m||!Number.isSafeInteger(m.last)||m.last<0||m.last>s.id||!Array.isArray(m.projects)||m.projects.length!==5||m.projects.some(k=>![0,1,2].includes(k))))return false;
  if(m)for(let c of [1,2]){
   const chosen=m.projects[2*c]||m.projects[2*c-1];
   if(chosen&&chosen!==s.town.projects[c])return false
  }
  const old=h=>m&&h.id<=m.last&&(h.c===1||h.c===2);
  const disjoint=(a,limit)=>a.length<=limit||a.every(old)&&[true,false].every(t=>a.filter(h=>(h.legacyTax!==undefined)===t).length<=limit);
  return s.offers.every(a=>disjoint(a,12))&&CITY.every((_,c)=>disjoint(s.jobs.filter(j=>j.c===c).map(j=>j.home),1))
 }
 function originalTerms(s,p){
  if(p.oldClub===undefined&&p.legacyTax===undefined)return true;
  const m=s.merge;
  if(!m||p.id>m.last||![1,2].includes(p.c))return false;
  const moved=p.legacyTax!==undefined;
  if(moved&&p.legacyTax!==(p.c===1?.005:.008))return false;
  const club=m.projects[2*p.c-Number(moved)],chosen=s.town.projects[p.c];
  if(p.oldClub!==undefined)return p.oldClub===true&&p.club===club&&club!==chosen&&!!(m.projects[2*p.c]||m.projects[2*p.c-1]);
  return !club||club===p.club
 }
 function valid(s){
  try{
   const nat=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
   const money=v=>Number.isFinite(v)&&v>=0&&v<=Number.MAX_SAFE_INTEGER;
   const txt=v=>typeof v==='string'&&v.length<=160&&!/[<>]/.test(v);
   const has=(o,list,fn)=>list.split(' ').every(k=>fn(o[k]));
   if(!s||s.v!==1||typeof s.trial!=='boolean'||typeof s.sound!=='boolean'||!migrateAtlas(s)||!nat(s.city,CITY.length-1)||!['sun','rain','night'].includes(s.weather))return false;
   // Locked districts are valid saved views. Engine.acquire enforces access at trade time.
   if(!has(s,'money month time stamp first peak earned spent wait record',money)||s.stamp<s.first||!has(s,'id seed signed subbed rerolls flips refits visits script ads pity days',v=>nat(v)))return false;
   if(!nat(s.goal,GOALS.length)||!nat(s.tickets,5)||!nat(s.visits,6)||!nat(s.ads,2)||s.wait>=90||s.script!==0||s.pity>7)return false;
   if(!has(s,'jobs deals offers badges history cities owned saved delivered log dayClaims',Array.isArray)||!s.types||Array.isArray(s.types)||typeof s.types!=='object')return false;
   if(!Object.entries(s.types).every(([k,v])=>String(+k)===k&&nat(+k,TYPE.length-1)&&nat(v,4)))return false;
   if(![...s.cities,...s.owned,...s.delivered].every(v=>nat(v,CITY.length-1))||!s.badges.every(v=>nat(v,BADGES.length-1)))return false;
   if(s.dayClaims.length>30||s.dayClaims.some((v,i)=>!nat(v,s.days)||(i&&v<=s.dayClaims[i-1])))return false;
   if(s.history.length>32||s.history.some(a=>!Array.isArray(a)||a.length!==2||!nat(a[0])||!nat(a[1])))return false;
   if(s.log.length>38||s.log.some(a=>!Array.isArray(a)||a.length!==3||!nat(a[0])||!txt(a[1])||!Number.isSafeInteger(a[2])))return false;
   if(s.offers.length!==CITY.length||s.offers.some((a,i)=>!Array.isArray(a)||a.some(p=>p.c!==i))||s.saved.length>3)return false;
   Engine.Town.attach(s);Market.attach(s);if(!checkMerge(s)||!Venture.validate(s)||!Market.validate(s)||!Office.valid(s))return false;
   const ids=new Set(),add=v=>{if(!v||!nat(v,s.id)||ids.has(v))return false;ids.add(v);return true};
   const home=(p,own)=>{
    if(!p||!add(p.id)||!txt(p.name)||!nat(p.c,CITY.length-1)||!originalTerms(s,p)||!nat(p.t,TYPE.length-1)||!nat(p.r,4)||!nat(p.slot,8)||!nat(p.mode,2)||!nat(p.lv,Engine.Town.max(p))||!['own','sub','dev'].includes(p.kind))return false;
    if(!has(p,'room area units app price base upstream',v=>nat(v))||!p.units||!p.price||!p.base||!p.app||!p.area||p.units>24)return false;
    if(p.contract13!==undefined&&p.contract13!==true||p.street!==undefined&&(!nat(p.street)||p.street>Math.round(p.base*.08)))return false;
    if(!Market.validTags(p.tags)||!nat(p.renCost)||p.benchmark!=null&&(!nat(p.benchmark)||!p.benchmark)||p.urgent!=null&&typeof p.urgent!=='boolean'||p.registered!=null&&p.registered!==true)return false;
    if(!Array.isArray(p.ren)||new Set(p.ren).size!==p.ren.length||p.ren.length!==p.lv||p.ren.some(v=>!nat(v,5))||!Array.isArray(p.attrs)||p.attrs.length!==6||!p.attrs.every(v=>nat(v,100)))return false;
    if(p.jobs7!==undefined&&(!Array.isArray(p.jobs7)||p.jobs7.length>p.lv||!p.jobs7.every((j,i)=>j&&j.k===p.ren[p.lv-p.jobs7.length+i]&&has(j,'cost before after',v=>nat(v))&&(j.per13===undefined||money(j.per13)))))return false;
    if(own&&(!has(p,'start paid',money)||p.paid<=0||p.start>s.month||p.kind==='sub'&&!nat(p.deposit)))return false;
    return Number.isSafeInteger(Engine.bill(p).net)&&(!own||Engine.bill(p).net>0)
   };
   if(!s.deals.every(p=>home(p,true))||![...s.offers.flat(),...s.saved].every(p=>p.kind!=='dev'&&home(p,false)))return false;
   if(s.jobs.some(j=>!add(j.id)||!nat(j.c,CITY.length-1)||!nat(j.k,PLANS.length-1)||!home(j.home,false)||j.home.c!==j.c||j.home.kind!=='dev'||!has(j,'cost start due app',money)||!j.app||j.cost<=0||j.name!==PLANS[j.k][0]||j.count!==PLANS[j.k][2]||j.months!==PLANS[j.k][3]||j.due!==j.start+j.months||
    j.expedited!==undefined&&(!money(j.expedited)||j.expedited>j.months)))return false;
   if(!Engine.Town.valid(s)||(s.town.hunt&&!home(s.town.hunt.p,false))||!s.town.leads.every(p=>home(p,false)))return false;
   return money(Engine.worth(s))&&nat(Engine.totals(s).net);
  }catch{return false}
 }
 function load(trial=false){
  try{const data=JSON.parse(read(key+(trial?'_lab':''))??read('property_journal_v5'+(trial?'_lab':''))??read('property_journal_v4'+(trial?'_lab':''))??read('property_journal_v3'+(trial?'_lab':''))??read(oldKey+(trial?'_lab':''))??read('property_journal_v1'+(trial?'_lab':'')));if(valid(data)&&data.trial===trial)return data}catch{}
  return null
 }
 function save(s){if(s.demo6)return true;if(s.biz?.lesson)return write(key+'_lesson',JSON.stringify(s));return write(key+(s.trial?'_lab':''),JSON.stringify(s))}
 const cloudName='estate_01';
 function available(s){const t=s.biz?.lesson?null:api();return {cloud:!!(!s.trial&&t?.getCloudSaveManager&&t?.getFileSystemManager&&t?.env?.USER_DATA_PATH),rank:!!(!s.trial&&t?.getLeaderboardManager&&SERVICES.board),badges:!!(!s.trial&&t?.createAchievementManager&&Object.keys(SERVICES.achievements).length),ad:!!(!s.trial&&SERVICES.ads&&t?.createRewardedVideoAd)}}
 function call(obj,method,args,board=false,ms=12000){
  return new Promise((resolve,reject)=>{
   let timer=setTimeout(()=>reject(Error('请求超时')),ms);
   const ok=x=>{clearTimeout(timer);resolve(x)},fail=(...err)=>{clearTimeout(timer);reject(Error('平台暂时不可用'))};
   try{let cb={onSuccess:ok,onFailure:fail};let p=obj[method]({...args,...(board?{callback:cb,...cb}:{success:ok,fail})});if(p?.then)p.then(ok,fail)}catch(e){fail(e)}
  })
 }
 async function slot(){
  const r=await call(api().getCloudSaveManager(),'getArchiveList',{});
  const items=r?.saves||r?.archives||r?.archiveList||(Array.isArray(r)?r:null);
  if(!Array.isArray(items))throw Error('无法确认云存档版本');
  const a=items.filter(m=>m.name===cloudName);if(a.length>1)throw Error('云存档冲突');
  return a[0]||null
 }
 async function upload(s,expected){
  if(!available(s).cloud)throw Error('本地模式');
  let a=await slot();
  if((a?.fileId||null)!==expected||a&&!a.uuid)throw Error('云端已有更新，请重新核对');
  const t=api(),archiveFilePath=t.env.USER_DATA_PATH+'/estate_upload.json';
  await call(t.getFileSystemManager(),'writeFile',{filePath:archiveFilePath,encoding:'utf8',data:JSON.stringify(s)});
  const archiveMetaData={name:cloudName,summary:'第'+(1+Math.floor(s.month))+'月 · 净租金 '+Engine.totals(s).net,playtime:Math.floor(s.time)};
  return call(t.getCloudSaveManager(),a?'updateArchive':'createArchive',{...(a?{archiveUUID:a.uuid}:{}),archiveMetaData,metadata:archiveMetaData,archiveFilePath})
 }
 async function download(s,a){
  if(!available(s).cloud||!a?.uuid||!a?.fileId)throw Error('没有可用存档');
  const t=api(),r=await call(t.getCloudSaveManager(),'getArchiveData',{archiveUUID:a.uuid,archiveFileId:a.fileId,targetFilePath:t.env.USER_DATA_PATH+'/estate_load.json'});
  const f=await call(t.getFileSystemManager(),'readFile',{filePath:r.filePath,encoding:'utf8'});
  const loaded=JSON.parse(f.data);
  if(!valid(loaded)||loaded.trial)throw Error('存档校验失败');
  return loaded
 }
 let last=null,inFlight=null;
 async function post(s){
  if(!available(s).rank||!s.signed&&last===null)return false;
  while(inFlight)await inFlight.catch(()=>{});
  const score=Math.round(Engine.totals(s).net);
  if(!Number.isSafeInteger(score)||score<0)return false;
  if(last===score)return true;
  const response=call(api().getLeaderboardManager(),'submitScores',{scores:[{leaderboardId:SERVICES.board,score}]},true);inFlight=response;
  try{await response;last=score;return true}finally{if(inFlight===response)inFlight=null}
 }
 async function board(s){
  if(!available(s).rank)return false;
  await post(s);
  return call(api().getLeaderboardManager(),'openLeaderboard',{leaderboardId:SERVICES.board,collection:'public'},true,1800000)
 }
 let am=null,requests=new Set(),tm;
 function sync(s){
  if(s.trial||s.biz?.lesson)return;
  if(available(s).rank){clearTimeout(tm);tm=setTimeout(()=>post(s).catch(()=>{}),2100)}
  if(!available(s).badges)return;
  try{
   if(!am){am=api().createAchievementManager({toastEnable:true});am.registerListener({onAchievementSuccess(){},onAchievementFailure(id){requests.delete(id)}})}
   for(let i of s.badges){
    const id=SERVICES.achievements[BADGES[i]?.[0]];
    if(id&&!requests.has(id)){requests.add(id);try{am.unlockAchievement({achievementId:id})}catch{requests.delete(id)}}
   }
  }catch{}
 }
 let watching=false,unit;
 function video(s){
  if(watching||s.ads>=2||!available(s).ad)return Promise.resolve(false);
  return new Promise(resolve=>{
   watching=true;let done=false;
   const end=ok=>{if(done)return;done=true;watching=false;clearTimeout(timer);try{unit?.offClose?.(close);unit?.offError?.(err)}catch{}resolve(ok===true)};
   const timer=setTimeout(()=>end(false),240000),close=r=>end(r?.isEnded===true),err=()=>end(false);
   try{unit=unit||api().createRewardedVideoAd({orientation:innerWidth>=innerHeight?'landscape':'portrait'});unit.onClose(close);unit.onError(err);Promise.resolve(unit.load()).then(()=>unit.show()).catch(err)}catch{err()}
  })
 }
 return {read,write,valid,load,save,available,slot,upload,download,board,sync,video,panel:()=>am?.showAchievements(),storage:()=>storage};
})();
