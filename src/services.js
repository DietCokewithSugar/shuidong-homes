// TapTap H5. Public IDs are bound by the build, never guessed or read from arbitrary query strings.
const Platform=(()=>{
 const api=()=>globalThis.tap;
 const key='property_journal_v6',oldKey='property_journal_v2';
 let memo={},storage=true;
 function read(k){try{return localStorage.getItem(k)??memo[k]}catch{storage=false;return memo[k]}}
 function write(k,v){memo[k]=v;try{localStorage.setItem(k,v);return true}catch{storage=false;return false}}
 function valid(s){
  try{
   const nat=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
   const money=v=>Number.isFinite(v)&&v>=0&&v<=Number.MAX_SAFE_INTEGER;
   const txt=v=>typeof v==='string'&&v.length<=160&&!/[<>]/.test(v);
   const has=(o,list,fn)=>list.split(' ').every(k=>fn(o[k]));
   if(!s||s.v!==1||typeof s.trial!=='boolean'||typeof s.sound!=='boolean'||!nat(s.city,4)||!['sun','rain','night'].includes(s.weather))return false;
   // Locked districts are valid saved views. Engine.acquire enforces access at trade time.
   if(!has(s,'money month time stamp first peak earned spent wait record',money)||s.stamp<s.first||!has(s,'id seed signed subbed rerolls flips refits visits script ads pity days',v=>nat(v)))return false;
   if(!nat(s.goal,GOALS.length)||!nat(s.tickets,5)||!nat(s.visits,6)||!nat(s.ads,2)||s.wait>=90||s.script!==0||s.pity>7)return false;
   if(!has(s,'jobs deals offers badges history cities owned saved delivered log dayClaims',Array.isArray)||!s.types||Array.isArray(s.types)||typeof s.types!=='object')return false;
   if(!Object.entries(s.types).every(([k,v])=>String(+k)===k&&nat(+k,TYPE.length-1)&&nat(v,4)))return false;
   if(![...s.cities,...s.owned,...s.delivered].every(v=>nat(v,4))||!s.badges.every(v=>nat(v,BADGES.length-1)))return false;
   if(s.dayClaims.length>30||s.dayClaims.some((v,i)=>!nat(v,s.days)||(i&&v<=s.dayClaims[i-1])))return false;
   if(s.history.length>32||s.history.some(a=>!Array.isArray(a)||a.length!==2||!nat(a[0])||!nat(a[1])))return false;
   if(s.log.length>38||s.log.some(a=>!Array.isArray(a)||a.length!==3||!nat(a[0])||!txt(a[1])||!Number.isSafeInteger(a[2])))return false;
   if(s.offers.length!==5||s.offers.some((a,i)=>!Array.isArray(a)||a.length>12||a.some(p=>p.c!==i))||s.jobs.length>5||s.saved.length>3)return false;
   Engine.Town.attach(s);Market.attach(s);if(!Venture.validate(s)||!Market.validate(s)||!Office.valid(s))return false;
   const ids=new Set(),add=v=>{if(!v||!nat(v,s.id)||ids.has(v))return false;ids.add(v);return true};
   const home=(p,own)=>{
    if(!p||!add(p.id)||!txt(p.name)||!nat(p.c,4)||!nat(p.t,TYPE.length-1)||!nat(p.r,4)||!nat(p.slot,8)||!nat(p.mode,2)||!nat(p.lv,Engine.Town.max(p))||!['own','sub','dev'].includes(p.kind))return false;
    if(!has(p,'room area units app price base upstream',v=>nat(v))||!p.units||!p.price||!p.base||!p.app||!p.area||p.units>24)return false;
    if(!Market.validTags(p.tags)||!nat(p.renCost)||p.benchmark!=null&&(!nat(p.benchmark)||!p.benchmark)||p.urgent!=null&&typeof p.urgent!=='boolean'||p.registered!=null&&p.registered!==true)return false;
    if(!Array.isArray(p.ren)||new Set(p.ren).size!==p.ren.length||p.ren.length!==p.lv||p.ren.some(v=>!nat(v,5))||!Array.isArray(p.attrs)||p.attrs.length!==6||!p.attrs.every(v=>nat(v,100)))return false;
    if(p.jobs7!==undefined&&(!Array.isArray(p.jobs7)||p.jobs7.length>p.lv||!p.jobs7.every((j,i)=>j&&j.k===p.ren[p.lv-p.jobs7.length+i]&&has(j,'cost before after',v=>nat(v)))))return false;
    if(own&&(!has(p,'start paid',money)||p.paid<=0||p.start>s.month||p.kind==='sub'&&!nat(p.deposit)))return false;
    return Number.isSafeInteger(Engine.bill(p).net)&&(!own||Engine.bill(p).net>0)
   };
   if(!s.deals.every(p=>home(p,true))||![...s.offers.flat(),...s.saved].every(p=>p.kind!=='dev'&&home(p,false)))return false;
   if(s.jobs.some(j=>!add(j.id)||!nat(j.c,4)||!nat(j.k,PLANS.length-1)||!home(j.home,false)||j.home.c!==j.c||j.home.kind!=='dev'||!has(j,'cost start due app',money)||!j.app||j.cost<=0||j.name!==PLANS[j.k][0]||j.count!==PLANS[j.k][2]||j.months!==PLANS[j.k][3]||j.due!==j.start+j.months))return false;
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
