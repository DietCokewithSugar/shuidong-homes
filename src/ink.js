// Hand-inked construction section. Each span occupies its actual share of the game project.
function worksite(months,elapsed){
 const ratio=Math.max(0,Math.min(1,elapsed/months)),end=Math.max(1,Math.round(months*.25)),frame=Math.round(months*.75);
 const states=[['base','地基',0,end],['shell','主体',end,frame],['fit','装修',frame,months],['handover','交付',months,months]];
 const index=states.findLastIndex?states.findLastIndex(a=>elapsed>=a[2]):states.reduce((m,a,i)=>elapsed>=a[2]?i:m,0);
 const pos=m=>12+388*m/months;
 return `<div class="crossSection"><svg viewBox="0 0 440 114" role="img" aria-label="${states[index][1]}，工期 ${months} 个月" stroke-linejoin="round" stroke-linecap="round" stroke="#514e40" fill="none" stroke-width="1.15">
 <path d="M11 64L399 64l1 9L11 73Z" fill="#e9dfc8"/><path stroke="#488067" stroke-width="6" d="M12 68.5H${pos(elapsed>months?months:Math.max(0,elapsed))}"/>
 ${states.map(([id,title,l,r],i)=>{
 const x=i===3?411:pos((l+r)/2),on=index===i;
 return `<g data-state="${id}" class="${on?'activeSection':''}" transform="translate(${x},0)">
 ${on?'<path d="M-33 52q-13-37 18-43 41-11 50 16Q47 57 4 60Q-16 62-33 52Z" stroke="none" fill="#f7dfbd"/>':''}
 <g transform="translate(0,55)">
 ${[
 '<path fill="#cdab86" d="M-32 -5L-11 -17L30 -9L8 3Z"/><path fill="#eed9b3" d="M-31 -10l20-11 41 6L8 -3Z"/><path d="M-15 -8v-12m12 14v-14m14 14v-14m12 9v-12m-45 11v-11M-4 -14l14-6M-17 -16l34 6"/>',
 '<path fill="#b7c3b7" d="M-26 -7l32 5L25 -13V-37L-6 -43L-26 -32Z"/><path fill="#faf6e8" d="M-26 -32l32 5 19-10-31-6Z"/><path d="M6 -2v-25M-26 -15l32 5 19-11M-26 -23l32 5 19-11m-42-4v27m11-24v25m20-25v22"/><path stroke="#a55b30" stroke-width="2.1" d="M-31 -2v-44h53m-58 4h52v10M-31 -46l6-5L7 -46"/>',
 '<path fill="#ba7855" d="M-20 -32v25l27 5L23 -11v-26L-4 -41Z"/><path d="M-20 -32v25l27 5v-25Z" fill="#ecd6b2"/><path d="M-23 -32l9-12 16 2 24 5-19 11Z" fill="#647969"/><path fill="#e3ecdf" d="M-16 -25l6 1v6l-6-1Zm11 2 6 1v6l-6-1Zm17 -3 6-3v7l-6 3Z"/><path d="M-8 -5v-8l7 1v7M-24 0v-29m-5 28v-28M-29 -22h5m-5 6h5m-5 6h5"/>',
 '<g transform="rotate(32)"><path d="M-17 -33a10 10 0 1 1 20 0 10 10 0 1 1-20 0Zm8 9V-1h5v-5h5v-5h-5v-13Z" fill="#e4b658"/><circle cx="-7" cy="-34" r="4" fill="#fffdf4"/></g>'
 ][i]}</g>
 <text x="0" y="91" font-size="14" font-weight="650" fill="${on?'#b44732':'#324c40'}" stroke="none" text-anchor="middle">${title}</text>
 <text x="0" y="107" font-size="12" font-family="monospace" fill="#676653" stroke="none" text-anchor="middle">${i===3?months+'月末':(r-l)+'个月'}</text></g>`
 }).join('')}
 ${[0,end,frame,months].map(m=>'<path d="M'+pos(m)+' 63v11"/>').join('')}
 <circle cx="${pos(ratio*months)}" cy="68" r="5" fill="#cc563a" stroke="#fff9e7" stroke-width="2"/>
 </svg></div>`
}
function apartments(n,total){
 return `<div class="between small"><b class="green">自持 ${n} 套</b><b class="accent">出售 ${total-n} 套</b></div><div class="allocation">${Array.from({length:total},(_,i)=>`<button type="button" data-keep="${i+1}" aria-label="第 ${i+1} 套，${i<n?'自持':'出售'}" aria-pressed="${i<n}"><svg viewBox="0 0 26 24" aria-hidden="true" stroke="#43473b" stroke-linejoin="round" fill="${i<n?'#94b39d':'#f9ddc1'}"><path d="M4 10v11h18V10L13 3Z"/><path d="M1 11L13 1l12 10-2 1L13 5 3 12Z" fill="${i<n?'#396752':'#b66741'}"/><path d="M8 21v-8h5v8m2-10h4v5h-4z" fill="#fff6dd"/></svg></button>`).join('')}</div>`
}

// Medallions double as the service's app-specific achievement icons.
function seal(i){
 const [path,fill]=[['key','#efc16a'],['home','#c3d7bc'],['map','#a6c8c6'],['star','#efb692'],['globe','#acc9d9'],['build','#f2c081'],['cup','#f0ce71'],['city','#bcb1cd'],['book','#afca9b']][i];
 const edge='#344d3f';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke="${edge}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="#a74a35" d="M27 49 20 94 38 85 49 96 54 49Z"/><path fill="#de764f" d="M42 51 63 96 70 84 88 88 69 38Z"/><circle cx="49.5" cy="45" r="40" fill="#a58354" stroke-width="2.1"/><circle cx="49.5" cy="42.5" r="40" fill="#fff2cb" stroke-width="2.1"/><circle cx="49.5" cy="42.5" r="35" fill="${fill}" stroke-width="1.3"/><circle cx="49.5" cy="42.5" r="31.5" fill="none" stroke-dasharray="1 4" stroke-width="1.4"/><path d="${paths[path]}" transform="translate(20.7 14) scale(2.4)" stroke-width="1.55" fill="${[0,1,3,6,7,8].includes(i)?'#fff8e3':'none'}"/></svg>`
}

// Each commission leaves a dated short story. Days without a check-in never erase a stamp.
const RESIDENTS=[
 ['第一趟早班车','公交司机想住得离总站近一点，天还没亮就能走去交班。'],
 ['一张靠窗的桌子','插画师从合租房搬出来，想在家里摆开自己的画具。'],
 ['客厅里的首映','一对电影迷想在周五晚上，请朋友来家里看老电影。'],
 ['夜班回家','急诊护士常常凌晨回家，希望楼道明亮，门禁可靠。'],
 ['阳台菜园','隔壁早餐铺的阿姨想在窗台种一排小葱。'],
 ['录音的午后','播客主播在家录音，最怕窗外那台空调外机。'],
 ['十分钟上班','新入职的工程师面试了六家公司，这次只想少换一班车。'],
 ['两只猫的家','宠物医生带着两只猫搬家，想留一条够长的跑道。'],
 ['旧物新家','修复师收藏了几件胡桃木家具，想找一间能衬出木色的房。'],
 ['放学的路','一位父亲在替女儿挑住所，最关心回家路上的照明。'],
 ['一墙胶片','摄影师需要一面朝南的白墙，试拍新冲出来的底片。'],
 ['白天睡觉的人','面包师凌晨四点开炉，回到住处时正是街上最热闹的时候。'],
 ['一箱旧唱片','唱片店老板想离车站近些，方便拖着一箱黑胶进货。'],
 ['团圆饭','外婆搬来同住，一家人想找一间能放下大圆桌的餐厅。'],
 ['一面新橱窗','珠宝设计师准备接待第一批客人，希望陈列室足够体面。'],
 ['仓库的钥匙','独立书店寄存了几箱绝版书，店长仔细检查了每把锁。'],
 ['追光的画架','建筑系学生要画毕业设计，希望下午也不用开灯。'],
 ['窗外的脚步声','译者交稿在即，想在巷子深处安静地校完最后一章。'],
 ['一辆折叠车','通勤族骑车换乘地铁，想找一个进出方便的楼栋。'],
 ['第二间书房','夫妻俩都开始远程办公，想各自关起门来开会。'],
 ['试衣镜','裁缝开了自己的预约制工作室，想让客人进门就喜欢这里。'],
 ['第一次独居','第一次离家上班的年轻人，想找一栋有值班门卫的楼。'],
 ['冬日的暖意','退休教师喜欢靠着窗看书，午后的一小时阳光最重要。'],
 ['城市里的雨声','作曲家说晚上能听见雨落在屋檐上，就算找对了住处。'],
 ['下一站换乘','经常出差的记者，最看重回家时能少转一次车。'],
 ['满屋的书','书评人搬了十七箱书，希望把书架从客厅排到走廊。'],
 ['周年纪念','主厨要请老朋友来试菜，想找一间有开放式厨房的公寓。'],
 ['留一盏灯','住户轮流照顾老人，需要无障碍门厅和可靠的求助装置。'],
 ['开花的栀子','花店主理人送来一盆栀子，希望新家的窗边有足够的光。'],
 ['长住此城','第一位租客打来电话。他还住在那条安静的小巷里，想再续一年。']
];
function story(k){
 return `<section class="letter"><small>街区手记　${pad(k+1)}</small><h3>${RESIDENTS[k][0]}</h3><p>${RESIDENTS[k][1]}</p></section>`
}
