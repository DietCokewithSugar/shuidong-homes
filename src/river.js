// The Shanghai desk uses exactly the same quote engine for rehearsal and sales.
function createRiverside({E,read,show,jump,root,render,save,redraw,tone,toast,act,btn,brief,box,label,tiny,stat,link,choice,feature,
 current,mainBtn,until,untilNext,ico,pill,track,art,tip}){
 const B=E.business,X=B.exchange,U=X.U;
 const fmt=v=>Math.abs(v)>=1e12?+(Math.abs(v)/1e12).toFixed(3)+'万亿':Math.abs(v)>=1e8?+(Math.abs(v)/1e8).toFixed(4)+'亿':+(Math.abs(v)/10000).toFixed(2)+'万';
 const sign=v=>(v<0?'−':'+')+fmt(v),phase=i=>B.markets[i][0];
 const scene=(i,style=-1,status=0)=>'<canvas aria-hidden="true" class="art" data-art="s:'+[0,3,2,1,5][i]+':3:'+style+':'+status+'"></canvas>';
 const portrait=k=>art([4,1,3][k],0,'a');
 const quotes=['我想在老木门旁摆一对藤椅。','给我一扇朝北的窗，白天就能拍人像。','我需要一整面白墙，周末能换展。'];
 const poster=(a,style,tag,title,desc,status=0)=>'<div class="bund">'+scene(a.i,style,status)+'<div><span>'+tag+'</span><strong>'+title+'</strong>'+tiny(desc)+'</div></div>';
 const ledger=rows=>'<div class="bill">'+rows.map(([t,v])=>stat(t,v)).join('')+'</div>';
 const exact=v=>'¥'+Math.round(v).toLocaleString('en-US');
 const pay=(key,text,n)=>act('biz:'+key,'<b>'+text+' · '+fmt(n)+'</b><em hidden></em>','gold pay',read().s.money<n,'data-cost="'+n+'"');
 const nextFee=(a,t)=>a.at+(Math.floor((t-a.at+1e-7)/30)+1)*30;
 function fees(a,t){
  const h=X.hold(a,t);
  return stat('持有费 · '+fmt(h),h===12*U?'已封顶':until(nextFee(a,t))+' 后再计 '+fmt(U))
 }
 function intro(stay){
  const {s}=read(),met=s.seen.includes('riverPhoto');
  const wood=s.seen.includes('riverStairs');
  let body=poster({i:0},wood?0:1,'上海 · 滨江大道','花店楼上，卖给谁？','一间旧房，两位买家。留木作，还是开天窗？')+
   '<div class="visiting">'+[0,1].map(i=>'<div>'+portrait(i)+'<b>'+X.people[i]+'</b>'+tiny(i?'摄影师 · 稍后到':'藏家 · 现在签')+'</div>').join('')+'</div>'+
   brief(met?'顾桐还记得玉林路的光':'摄影师顾桐的来信',wood?'“还记得你留的木楼梯吗？周先生想买一间这样的老房子。”':'“我喜欢这扇北窗。要是能等我来，咱们谈谈价格？”','key')+
   tiny('另购产权，卖出后花店照常收租。也能替房东代售，只垫装修费。')+
   btn('map','暂不接单，继续开店','tool');
  show('上海 · 房产交易',body,btn('shTry','免费试卖')+mainBtn('start','看本期挂牌','先比较，不扣钱'),stay)
 }
 function storyLink(s,c){
  const r=B.entry(s,3),record=Object.values(r.gallery||{}).find(v=>v.buyer===1);
  if(c===1&&record)return link('shAlbum',portrait(1),'顾桐寄来的落成照',X.homes[record.i]+' · 打开上海手记','postmark');
  if(c===1||c===2)return link('shStory',portrait(1),c===1?'玉林路的旧相片':'来自上海的看房日程',c===1?'顾桐要去上海开影棚了':'早卖还是等一等？','postmark');
  return ''
 }
 function story(stay){
  const {c,draft:f}=read(),early=c===1;
  const q=early?'预算只够改一处，你会留什么？':'周先生今天能签，我三个月后才到。要等我吗？';
  let body=poster({i:0},f.pick??-1,'顾桐 · '+(early?'玉林路':'五道营'),early?'最后一张民宿照片':'下一站，滨江大道',q);
  const rows=early?[['留木楼梯','周先生收藏老木作，他愿意当天看房。'],['开采光天窗','这面墙能当背景，我愿意等你完工。']]:
   [['今天签','早点拿回本金，还能开店。'],['等顾桐','多等 30 秒会增加 364.8 万持有费，要看净利。']];
  body+=rows.map(([name,t],k)=>choice('shPhoto:'+k,f.pick===k,portrait(k),name,f.pick===k?t:X.people[k])).join('')+
   tiny('只留一张纪念照。不会扣钱、签约或改变买家预算。');
  show('顾桐的相片',body,btn('shSkip','收进手记','green'),stay)
 }
 const quoteAt=(a,j,t)=>X.options(a,j,t,a.who[j]);
 function cardChoice(a,j,t,k,selected){
  const v=quoteAt(a,j,t),p=v.rows[0].yes;
  return choice(k,selected,portrait(v.buyer),X.people[v.buyer]+' · '+B.styles[v.buyer],
   (v.t>t+1e-7?Math.ceil(v.t-t)+' 秒后':'现在可签')+' · '+phase(v.phase)+(v.rare?' · 对口':''),
   '<div class="rightNote">'+tiny('现价净利')+'<b>'+sign(p.profit)+'</b></div>')
 }
 function rehearsal(stay){
  const {draft:f,r}=read(),a=X.card(60,0),j=f.j??1,k=f.k??0;
  const v=quoteAt(a,j,60),row=v.rows[k];
  let body=poster(a,v.buyer,'免费试卖 · 复苏初期','花店楼上','北向天光 · 切换方案看净利')+
   [0,1].map(i=>cardChoice(a,i,60,'shSample:'+i,j===i)).join('')+
   label('如果卖给'+X.people[v.buyer])+offerRows(v,k,'shRate')+
   feature('接受报价净利',sign(row.yes.profit),k?'拒绝后签约净利':'当场签约',k?sign(row.no.profit):'确定成交')+
   tip(j?'多花 1,459.2 万开窗，等 30 秒。按现价比现在卖多赚约 1,001 万。':'资金有别的用处？周先生愿意马上签字。')+
   tiny('固定演练，不占房、不发钱。实际挂牌按当前行情重新报价。');
  show('免费试卖',body,mainBtn(r.started?'shBoard':'start','去看真实挂牌'),stay)
 }
 function status(s,a){
  if(a.rented)return until(a.until)+' 后结束短租';
  if(X.waiting(s,a))return until(a.ask.end)+' 后收到答复';
  if(a.ask){
   const v=X.final(s,a,a.ask.j);
   return X.people[a.who[a.ask.j]]+(a.ask.accepted?'已接受':'还价')+' '+fmt(v.quote)+' · 净利 '+sign(v.profit)
  }
  if(a.until)return '回访买家到了';
  return a.style<0?'挑选翻新风格':B.styles[a.style]+' · 查看报价'
 }
 function board(stay){
  const {s,r,d}=read(),list=X.board(s),locked=X.slots(s),occupied=X.live(s);
  const p=X.phase(s.time),stage=phase(p);
  let body='<div class="riverTape">'+ico('city',25)+'<div><b>'+stage+'期 · '+B.markets[p][1]+'</b>'+tiny(untilNext(s,60)+' 换期 · '+phase((p+1)%4)+'期紧随其后')+'</div>'+pill('可接 '+Math.max(0,2-Math.max(occupied.length,locked.length))+' 套')+'</div>';
  if(d.deals.length){
   body+=label('我的项目')+d.deals.slice().sort((a,b)=>Number(!!X.liveQuote(s,b))-Number(!!X.liveQuote(s,a))).map(a=>{
    if(!a.sh)return link('deal:'+a.id,scene(a.i),'旧合约 · '+B.listings[a.i][0],a.rented?'原租约继续收租':'沿用原报价规则');
    return link('deal:'+a.id,scene(a.i,a.style,a.rented?1:a.ask?2:0),X.homes[a.i]+(a.agency?' · 代售':''),status(s,a))
   }).join('')
  }
  if(occupied.length===2)body+=tiny('先结清一套在手项目，再接新房。');
  else if(locked.length===2)body+=tiny('下一个接单名额还有 '+until(Math.min(...locked)+60)+' 恢复。');
  body+=label('本期挂牌 · 已含必付整修');
  if(!list.length)body+=tip('本期已售完，下一批挂牌正在路上。','clock');
  body+=list.map(a=>{
   const [x,y]=[0,1].map(j=>quoteAt(a,j,s.time).rows[0].yes.profit);
   return btn('shView:'+a.i,'<div class="lineup">'+scene(a.i)+'<div><b>'+X.homes[a.i]+' · '+fmt(a.price+a.repair)+'</b>'+
    tiny(a.name+' · '+X.traits[a.trait]+(a.i<2?' · 可代售':''))+tiny('今天 '+sign(x)+'　等客 '+sign(y))+'</div>'+ico('next',17)+'</div>','ticket shHome')
  }).join('');
  body+=tiny('按两位买家各自喜欢的风格估算自购净利。确认前不扣钱。')+
   link('shAlbum',ico('album',28),'交易手记 · '+r.wins+' 笔盈利翻新','已赚 '+fmt(r.net*100*U)+' / 3.648 亿')+
   btn('shTry','免费试卖 · 花店楼上','tool');
  show('滨江产权市场',current(3,0,body),btn('map','回到街区','green'),stay)
 }
 function inspect(stay){
  const {s,draft:f,d}=read(),a=X.board(s).find(x=>x.i===f.i);
  if(!a){show('挂牌已结束',tip('新一期房源已到，没有扣款。'),mainBtn('shBoard','看新挂牌'),stay);return}
  a.agency=!!f.agency;
  const j=f.j??0,v=quoteAt(a,j,s.time),k=v.buyer,selected=v.rows[0].yes;
  const price=a.agency?0:a.price+a.repair,spent=price+X.cost(k),left=s.money-spent;
  const stamp=[X.period(s.time),X.phase(s.time+30)].join('/');
  f.stamp??=stamp;
  let body=poster(a,k,a.name+' · '+X.traits[a.trait],X.homes[a.i],quotes[k])+
   (a.i<2?'<div class="duet shModes">'+['自购','替房东代售'].map((n,i)=>btn('shMode:'+i,n,!!i===a.agency?'green':'plain')).join('')+'</div>':'')+
   label('比较买家 · 按当前净利')+[0,1].map(i=>cardChoice(a,i,s.time,'shChoose:'+i,i===j)).join('')+
   feature('现在付',fmt(price),'含选中装修',fmt(spent))+
   ledger([['挂牌价',fmt(a.price)],...(a.repair?[['必付整修',fmt(a.repair)]]:[]),[B.styles[k],fmt(X.cost(k))],['预计净利',sign(selected.profit)],['每 30 秒持有费',fmt(U)+' · 最多 12 次']])+
   tiny('预计回款 '+fmt(selected.cash)+' · '+(j?'接手 30 秒后能签':'装修后可签')+'。'+(left>=0?'按当前现金，完工还剩 '+fmt(left)+'。':''));
  if(a.agency)body+=tip('只垫装修费，盈利分 40%，亏损最多扣光装修费。不可出租，同时只接一份代售。');
  if(a.i===3)body+=brief('步道开放日',quoteAt(a,1,s.time).planning?'第二位买家到场时刚好开放，多出 2,918.4 万。':'两次预约都赶不上这次利好。');
  if(left<0)body+=tip('完成这项装修还差 '+fmt(left)+'。可以先持有，装修不会自动扣款。');
  const flower=E.price(s,3,0),wait=n=>Math.ceil(Math.max(0,n)/Math.max(1,E.rate(s)));
  if(s.money>=flower&&left<flower)body+=brief('会推迟新开花店','按当前总租金约等 '+wait(flower-left)+' 秒。花店基础每秒 '+fmt(B.rental(s,3,0))+'，还可先去开店。');
  if(!s.offices[3].team.length&&spent>0&&left<E.hireCost(s,3))body+=tiny('预留首聘中介 '+fmt(E.hireCost(s,3))+'，预计比现在多等 '+(wait(E.hireCost(s,3)-left)-wait(E.hireCost(s,3)-s.money))+' 秒攒钱。');
  body+=tiny('挂牌还有 '+untilNext(s,60)+' 换期。接单后占一个名额 60 秒。买家意向会保留。');
  let foot;
  if(!X.allowed(s,a,a.agency))foot=btn('shBoard',a.agency&&d.deals.some(a=>a.agency)?'已有代售 · 返回市场':'暂无名额 · 回市场','green');
  else if(f.stamp!==stamp)foot=mainBtn('shRefresh','行情有变，重新核价');
  else if(a.agency)foot=mainBtn('shTake','接代售 · 现在付 0','含装修共 '+fmt(spent)+' · 只垫装修费');
  else foot=act('biz:shTake','<b>自购 · 现在付 '+fmt(price)+'</b>'+tiny('含装修共 '+fmt(spent)+(left<0?' · 先持有':''))+'<em hidden></em>',
   'gold pay',s.money<price,'data-cost="'+price+'"');
  show('这套房值得买吗？',current(3,0,body),foot,stay)
 }
 function file(a,stay){
  const {s,draft:f}=read(),newStyle=a.style<0,js=X.visits(a),base=a.agency?0:a.price+a.repair;
  if(f.k==null)f.k=a.who[js[0]];
  const k=newStyle?f.k:a.style;
  let body=poster(a,k,(a.agency?'代售':'自购')+' · '+X.traits[a.trait],X.homes[a.i],status(s,a),a.rented?1:a.ask?2:0)+fees(a,s.time);
  let foot=btn('shBoard','回到市场','green');
  if(a.rented){
   body+=feature('已收租金',fmt(X.income(s,a)),'租期总额',fmt(4*U))+
    tip('租期结束后由'+X.people[a.who[2]]+'回访。持有费继续累计，期满前不能装修或卖房。')
  }else if(X.waiting(s,a)){
   body+=brief('已递交 '+X.labels[a.ask.k]+' 的报价','等待答复，不会自动卖房。','clock')
  }else if(a.ask){
   const v=X.final(s,a,a.ask.j);
   body+=feature('对方最后出价',fmt(v.quote),'签约净利',sign(v.profit),v.profit<0)+
    tiny('买家不会再改价，持有费仍会增加。');
   foot=mainBtn('shSell:'+a.ask.j,'核对交易','签字前不会到账')
  }else if(newStyle){
   body+=label('只改一处 · 点击预览')+B.styles.map((name,i)=>{
    const target=js.find(j=>a.who[j]===i),v=target===undefined?null:quoteAt(a,target,s.time);
    return choice('shStyle:'+i,k===i,'',name+' · '+fmt(X.cost(i)),v?X.people[i]+(v.rare?' · 保留原特色':'')+(v.t>s.time?' · '+until(v.t)+' 后到':' · 已到'):'没有预约买家需要',
     v?'<div class="rightNote">'+tiny('现价净利')+'<b>'+sign(v.rows[0].yes.profit)+'</b></div>':'')
   }).join('')+tiny('完工后不能换风格。原始特征和买家都对口，可多卖 2,188.8 万。');
   if(!js.some(j=>a.who[j]===k))body+=tip('当前预约无人需要这项改造，可能亏损。');
   foot=pay('shBuild','装'+B.styles[k],X.cost(k));
   if(!a.agency)body+=btn('shVisitors','先看毛坯报价','plain')
  }else{
   body+=feature('个人投入',fmt(base+a.renovation),'已装好',B.styles[a.style])+
    (a.until?tiny('短租已结束，回访买家只谈一次。'):'');
   foot=mainBtn('shVisitors','比较买家报价')
  }
  if(!a.rented&&!X.waiting(s,a)){
   if(!a.agency&&!a.until)body+=btn('shRent','考虑过渡出租 · 60 秒','tool');
   if(!a.agency||!newStyle)body+=btn('shSell:-1','普通买断 · 净利 '+sign(X.plain(a,s.time).profit),'plain');
   if(a.agency)body+=btn('shSell:-2','退还委托'+(a.renovation?' · 损失 '+fmt(a.renovation):''),'plain')
  }
  if(!newStyle&&a.ask&&!X.waiting(s,a))body+=tiny('不签字可以另选退出方式，但不能再次还价。');
  if(f.acquired&&!a.rented&&!a.ask)body+=tiny('已接手，装修费另计。');
  if(!a.agency&&!a.rented&&!X.waiting(s,a))body+=tiny('离线也会增加持有费，最多 4,377.6 万。准备长时间离开，可先看普通买断。');
  show('经营 · '+X.homes[a.i],current(3,newStyle?1:2,body),foot,stay)
 }
 function visitors(a,stay){
  const {s}=read();
  let body=poster(a,a.style,a.style<0?'未装修':B.styles[a.style],X.homes[a.i],'接现价可直接签约，偏好匹配还能提价。')+fees(a,s.time);
  for(const j of X.visits(a)){
   const v=X.options(a,j,s.time),q=v.rows[0].yes,waiting=v.t>s.time+1e-7;
   body+=link('shBuyer:'+j,portrait(v.buyer),X.people[v.buyer]+' · '+X.moods[v.mood],
    (waiting?until(v.t)+' 后能签':'现在能签')+' · '+phase(v.phase)+'<br>出价 '+fmt(q.quote)+' · 净利 '+sign(q.profit),v.match?'postmark':'')
  }
  body+=btn('shSell:-1','普通买断 · 净利 '+sign(X.plain(a,s.time).profit),'plain');
  show('想卖给谁？',current(3,2,body),'',stay)
 }
 function offerRows(v,selected,key){
  return '<div class="tenders">'+v.rows.map(row=>{
   const {k,chance,yes,no,extra}=row,on=selected===k;
   return act('biz:'+key+':'+k,'<span><b>'+row.label+' · '+chance+'%</b>'+tiny('报价 '+fmt(yes.quote))+
    tiny(k?'被拒后签 '+sign(no.profit):'不等待答复')+(extra?tiny('已计共建 +'+fmt(extra*U)):'')+'</span><span>'+tiny('成功净利')+
    '<strong>'+sign(yes.profit)+'</strong></span>'+ico(on?'check':'next',18),'ticket'+(on?' chosen':''),false,'aria-pressed="'+on+'"')
  }).join('')+'</div>'
 }
 function negotiate(a,stay){
  const {s,draft:f}=read(),v=X.options(a,f.j,s.time),k=f.k||0,row=v.rows[k],later=v.t>s.time+1e-7;
  let body=brief(X.people[v.buyer]+' · '+X.moods[v.mood],quotes[v.buyer]+(v.rare?' 这里保留了我想要的特色。':''))+
   (v.match?offerRows(v,k,'shRate'):tip('偏爱'+B.styles[v.buyer]+'，目前只能接现价。'))+
   feature('预计到账',fmt(row.yes.cash),'个人净利',sign(row.yes.profit),row.yes.profit<0)+
   stat('项目保本成交价',fmt(row.yes.breakEven));
  if(k)body+=tip('只能递一次，10 秒后答复。'+(!a.until?'另一位买家会退出。':'')+'拒绝后只出 '+fmt(row.no.quote)+'，是否签字由你决定。'+
   (row.no.hold>v.rows[0].yes.hold?'答复前再计 364.8 万持有费。':''),'clock');
  body+=fees(a,s.time);
  const foot=later?btn('',until(v.t)+' 后可签','plain',true):k?mainBtn('shSend','递价 '+fmt(row.yes.quote),'放弃现价 · 等待 10 秒'):mainBtn('shSell:'+f.j,'核对现价');
  show('和'+X.people[v.buyer]+'谈价',body,foot,stay)
 }
 function rent(a,stay){
  const {s}=read(),x={...a,until:s.time+60,ask:null},v=X.options(x,2,x.until),after=v.rows[0].yes;
  const now=Math.max(X.plain(a,s.time).profit,...X.visits(a).map(j=>X.final(s,a,j)?.profit??-Infinity));
  const body=brief('出租 60 秒，放弃原有买家','期间不能卖房或装修，租金每秒 24.32 万，只能租一次。','clock')+
   ledger([['到期租金',fmt(4*U)],['新增持有费',fmt(after.hold-X.hold(a,s.time))],['回访买家',X.people[v.buyer]+' · '+phase(v.phase)],['回访现价净利',sign(after.profit)]])+
   feature('现在可签最高净利',sign(now),'期满卖出含租金',sign(after.profit+4*U),after.profit+4*U<now)+
   tiny('按现有装修计算，期满不会自动出售。回访买家喜欢'+B.styles[v.buyer]+'。');
  show('要先出租吗？',body,mainBtn('shLet','放弃报价，确认出租'),stay)
 }
 function review(a,stay){
  const {s,draft:f}=read(),v=X.final(s,a,f.j),giveBack=f.j===-2;
  if(!v){root('deal',{id:a.id},['main','market']);return}
  const who=giveBack?'退还委托':f.j===-1?'普通买断':X.people[a.who[f.j]];
  const rows=[['成交价',fmt(v.quote)],['交易费',fmt(v.fee)],['持有费',fmt(v.hold)],['产权及整修',fmt(a.price+a.repair)],['实付装修',fmt(a.renovation)]];
  if(a.agency&&!giveBack)rows.push(['项目净利',sign(v.project)],['个人分成','盈利的 40%']);
  const body=brief(X.homes[a.i]+' · '+who,giveBack?'装修款不退，接单名额按原时间恢复。':'签字后产权转出，其他意向失效。')+
   feature('实际到账',fmt(v.cash),'个人净利',sign(v.profit),v.profit<0)+(giveBack?'':ledger(rows))+
   tiny('到账 '+exact(v.cash)+'，个人投入 '+exact(v.cost)+'。'+(a.until?'租金另计，已入账。':''))+
   (v.profit<0&&!a.until&&!a.ask&&s.time<a.at+30?tip('下一位买家还没到，可以等 '+until(a.at+30)+' 再决定。'):'');
  const same=v.cash===f.cash;
  show('核对交易',body,same?btn('shClose',giveBack?'确认退还':v.profit<0?'确认亏损出售':'签字成交',v.profit<0?'danger':'gold'):mainBtn('shRecheck','金额已变，重新核对'),stay)
 }
 function completed(stay){
  const {d,draft:f}=read(),v=d.receipt;
  let body=poster(v,v.style,v.buyer<0?'项目结束':X.uses[v.buyer],f.giveBack?'已退还委托':'买卖已成交',v.buyer<0?'本笔已结清':X.notes[v.buyer],3)+
   feature('个人净利',sign(v.profit),'实际到账',fmt(v.cash),v.profit<0)+
   ledger([['个人投入',fmt(v.cost)],['持有时间',v.seconds+' 秒'],['另收租金',fmt(v.rent)],['合计现金贡献',sign(v.profit+v.rent)]])+
   (f.badge?brief('金牌中介','已解锁跨城转售','trophy'):tip(f.reason,'wealth'));
  if(v.buyer>=0)body+=btn('nyStory','顾桐的邀请 · 看楼顶草图','tool');
  show('成交回执',body,btn('shAlbum','交易手记')+mainBtn('shBoard','继续看房'),stay)
 }
 function album(stay){
  const {s}=read(),d=B.estate(s,3),r=B.entry(s,3),all=Object.values(r.gallery||{});
  const goal=100*U;
  let body=feature('盈利翻新',r.wins+' / 3 笔','还差净利',fmt(Math.max(0,goal*(1-r.net))))+
   track(Math.min(1,r.net),1)+tiny('累计个人盈利 '+fmt(r.net*goal)+' / 3.648 亿。仅正盈利翻新计入，亏损仍记入本轮总账。')+
   stat('本轮交易总盈亏',sign(d?.profit||0))+label('滨江作品 · '+all.length+' / 15');
  if(!all.length)body+=tiny('把房子卖给具名买家，看看他们后来怎样生活。');
  for(const a of all)body+=poster(a,a.style,X.homes[a.i]+' · '+X.people[a.buyer],X.uses[a.buyer],X.notes[a.buyer]+'<br>最好净利 '+sign(a.best),3);
  if(d?.history?.length)body+=label('最近成交')+d.history.map(v=>stat(X.homes[v.i]+' · '+(v.agency?'代售':'自购')+' · '+v.seconds+' 秒',sign(v.profit))).join('');
  show('滨江手记',body,'',stay)
 }
 function view(stay){
  const {route,c,draft:f,d,r}=read();
  if(c===3&&route==='main'&&!r.started){intro(stay);return true}
  if(route==='shStory'){story(stay);return true}
  if(route==='shAlbum'){album(stay);return true}
  if(c!==3)return false;
  const direct={market:board,shView:inspect,shTry:rehearsal,shDone:completed};
  if(direct[route]){direct[route](stay);return true}
  const pages={deal:file,shVisitors:visitors,shBuyer:negotiate,shRent:rent,shSell:review};
  if(!pages[route])return false;
  const a=d?.deals.find(x=>x.id===f.id);
  if(route==='deal'&&a&&!a.sh)return false;
  if(!a?.sh){root('market',{},['main']);return true}
  pages[route](a,stay);return true
 }
 function handle(key,i){
  const {s,c,d,r,route,draft:f}=read();
  if(key==='shStory'||key==='shAlbum'){jump(key);return}
  if(key==='shPhoto'||key==='shSkip'){
   if(!s.seen.includes('riverPhoto'))s.seen.push('riverPhoto');
   if(c===1&&key==='shPhoto'){
    s.seen=s.seen.filter(x=>x!=='riverStairs');
    if(i===0)s.seen.push('riverStairs')
   }
   save();
   if(key==='shPhoto'){f.pick=i;render(true)}else root('main');
   return
  }
  if(c!==3)return;
  if(key==='shTry'){jump('shTry');return}
  if(key==='shBoard'){root('market',{},['main']);return}
  if(key==='shView'){jump(key,{i});return}
  if(key==='shRefresh'){delete f.stamp;render();return}
  if(key==='shSample'||key==='shChoose'){f.j=i;f.k=0;render(true);return}
  if(key==='shMode'){f.agency=!!i;render(true);return}
  if(key==='shStyle'||key==='shRate'){f.k=i;render(true);return}
  const a=d?.deals.find(x=>x.sh&&x.id===f.id);
  if(a&&(key==='shVisitors'||key==='shBuyer'||key==='shRent')){
   jump(key,{id:a.id,j:i,k:0});return
  }
  if(a&&key==='shSell'){
   const v=X.final(s,a,i);
   if(v)jump(key,{id:a.id,j:i,cash:v.cash});
   return
  }
  if(a&&key==='shRecheck'){f.cash=X.final(s,a,f.j)?.cash;render();return}
  let ok=false,msg='',last=false;
  const done=B.mastered(s,3);
  if(key==='shTake'&&route==='shView'&&f.stamp===[X.period(s.time),X.phase(s.time+30)].join('/')){
   ok=B.acquire(s,3,f.i,!!f.agency);msg=f.agency?'已接代售，尚未扣款':'已拿下产权'
  }else if(a){
   if(key==='shBuild'&&route==='deal'){ok=B.remodel(s,3,a.id,f.k);msg='已装好'+B.styles[f.k]}
   if(key==='shSend'&&route==='shBuyer'){ok=X.ask(s,a.id,f.j,f.k);msg='已递价，10 秒后答复'}
   if(key==='shLet'&&route==='shRent'){ok=X.rental(s,a);msg='过渡出租已开始'}
   if(key==='shClose'&&route==='shSell'){ok=X.close(s,a.id,f.j,f.cash);last=ok}
  }
  if(!ok){render(true);toast('条件已变，请重新确认');return}
  save();redraw();tone(last?3:1);
  if(last){
   const reason=f.j<0?'这笔回款已入账。收益只算扣除成本后的部分。':a.ask?
    (a.ask.accepted?'买家接受了你的主动报价。':'买家没有接受提价，按最后还价签字。'):
    a.style===a.who[f.j]?'翻新符合需求'+(a.style===a.trait?'，保留原特色又多收了 2,188.8 万。':'，多收了 6,566.4 万。'):'买家按现状接手，没有偏好溢价。';
   root('shDone',{giveBack:f.j===-2,reason,badge:!done&&B.mastered(s,3)});return
  }
  const taken=key==='shTake',id=taken?d.serial:a.id;
  root('deal',{id,k:taken?d.deals.find(x=>x.id===id).who[f.j||0]:undefined,acquired:taken},['main','market']);
  toast(msg)
 }
 return {view,handle,storyLink,scene,status}
}
if(typeof module!=='undefined')module.exports=createRiverside;
