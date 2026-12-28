// The goal bar and the city desk share the same action. No cost or game
// progress is tied to viewing a goal, closing a panel, or reviewing a choice.
function createGuide(E){
 const B=E.business;
 const roles=['二房东','民宿老板','公寓经理','房产投资人','地产开发商'];
 const lessons=[
  ['帮街坊找到家','安顿好街坊，就能接到介绍信。比较租金，再决定多久后腾房。',
   ['选街坊','看谁想住进来'],['配房','按要求选一套，差一点就装修'],['签约','持续多收租，还能拿到熟人推荐']],
  ['开一家人气民宿','让游客住到店铺楼上，赚房费。季末可改回长租。',
   ['选房','挑一套可用的房子'],['定主题','两项条件都达标，开店就是三星'],['定价','比较每秒收入，付开业费迎客']],
  ['接第一笔企业单','把几套房一起租给企业。合同期内，每秒多收一笔补贴。',
   ['看订单','看需要几套、要什么条件'],['凑房','同城不同房型可以拼在一起'],['签约','合同到期自动还房，积累合作次数']],
  ['花店楼上，卖给谁？','比较两位买家的到访时间与净利。自购赚差价，代售赚分成。',
   ['选房','先看总成本和当前买家出价'],['翻新','挑合适的风格，提高报价'],['谈价','接现价或提价一次，被拒后再决定卖不卖']],
  ['盖第一栋楼','先决定给团队留几套，再定开盘价。没卖掉的房子自动收租。',
   ['选项目','比较工期和总套数'],['选出资','自己盖、找合伙人或帮人代建'],['开工','锁定预租，交楼时可再调价。只开盘一次']]
 ];
 const aims=['帮三位街坊安家','住满 140 晚，完整经营淡旺季，升至五星','完成三类订单，其中一家合作两次','翻新盈利三次，并达到累计盈利目标','独资、合伙各交楼，建成自有地标'];
 const rewards=['在其他城市也能买到熟人推荐的折扣房','解锁后，回惠州也能开民宿','回其他城市也能签企业单','在其他城市也能翻新转售','在其他城市也能盖楼'];
 const first=['选一位街坊','挑一套房','去看订单','去看挂牌','选开发项目'];
 const views=['neighbors','hotel','contracts','market','build'];
 function bestRoom(s,c){
  let best=null,score=-1;
  for(const a of B.estate(s,c).inns)if(a.on){
   const points=B.lodge.rating(s,c,a)*200+Math.min(140,a.nights);
   if(points>score){best=a;score=points}
  }
  return best
 }
 function task(s,c){
  const r=B.entry(s,c),d=B.estate(s,c);
  const step=(title,hint,n,total,view=views[c],args={})=>({title,hint,n,total,view,args});
  if(!r.started)return step(lessons[c][0],'开始',0,3,'main');
  if(c===4&&d.project){
   const left=Math.ceil(d.project.end-s.time);
   return left>0?step('正在盖'+B.plans[d.project.i][0],left+'秒',d.project.seconds-left,d.project.seconds):
    step(d.project.share?'交楼分房':'领回管理费','已竣工',1,1)
  }
  if(c===3){
   const X=B.exchange,open=X.live(s),a=open.find(a=>X.liveQuote(s,a))||open.find(a=>!a.rented&&!X.waiting(s,a))||open[0];
   if(a){
    const waiting=X.waiting(s,a);
    const title=a.rented?'过渡出租中':waiting?'等买家答复':a.ask?'核对最终报价':a.style<0?'挑选翻新风格':'比较买家报价';
    const sub=a.rented||waiting?Math.ceil((a.rented?a.until:a.ask.end)-s.time)+' 秒':X.homes[a.i];
    return step(title,sub,a.style<0?1:2,3,'deal',{id:a.id})
   }
  }
  if(B.mastered(s,c))return step(B.badges[c],'已精通',1,1,'hub');
  if(c===0){
   const n=B.wishes.filter((_,i)=>r.wishes&(1<<i)).length;
   return step('帮街坊安家',n+'/3 人',n,3)
  }
  if(c===1){
   const a=bestRoom(s,c);
   if(!a)return d.inns.length?step('恢复民宿营业','去查看',0,5):step('开第一家民宿','选房',0,5,'setup');
   const stars=B.lodge.rating(s,c,a),room=(t,h,n,m)=>step(t,h,n,m,'room',{id:a.id});
   if(stars<3)return room('补齐主题配套',stars-1+'/2 项',stars-1,2);
   const nights=B.lodge.count(a),need=a.decor&&stars>=4?140:40;
   if(nights<need)return room(a.decor?'积累五星口碑':'攒入住夜数',nights+'/'+need+' 晚',nights,need);
   if(stars===3&&a.decor)return room('次月恢复四星','看进度',3,5);
   if(!a.decor)return room(a.paid?'装修中，次月升星':'特色装修升四星',a.paid?'看进度':'去装修',3,5);
   if(a.seasons===3)return room('月末升五星','看进度',4,5);
   return room('完整经营'+(a.seasons&1?'淡季':'旺季'),'看进度',4,5)
  }
  if(c===2&&d.jobs.length){
   const end=Math.min(...d.jobs.map(j=>j.end));
   return step('企业合同履约中',Math.ceil(end-s.time)+'秒',r.relations.filter(Boolean).length,3)
  }
  if(c===3&&d.deals.length){
   const a=d.deals[d.deals.length-1];
   return step(a.style<0?'挑选翻新风格':'比较买家报价',B.listings[a.i][0],a.style<0?1:2,3,'deal',{id:a.id})
  }
  const [name,info,n,m]=B.progress(s,c);
  if(c===4)return step(['盖第一栋楼','完成合伙开发','完成独立开发','建成自有地标'][r.builds&3],n+'/3 项',n,3);
  return step(name,info,n,m)
 }
 return {roles,lessons,aims,rewards,first,views,task}
}
if(typeof module!=='undefined')module.exports=createGuide;
