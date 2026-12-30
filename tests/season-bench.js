// Stand-in for the native host in the isolated regression page only.
let finishVideo,videoMode='ok',shownVideos=0,inset=0;
window.tap={
 onHide(fn){window.hideNative=fn},onShow(fn){window.showNative=fn},
 getMenuButtonBoundingClientRect:()=>({bottom:inset}),
 getLeaderboardManager:()=>({}),
 createRewardedVideoAd(){
  return {
   onClose(f){finishVideo=f},onError(){},
   load(){return videoMode==='error'?Promise.reject(Error('no fill')):Promise.resolve()},
   async show(){shownVideos++;finishVideo({isEnded:videoMode==='ok'});finishVideo({isEnded:true})}
  }
 }
};
window.prepareSeason=(c,views=4,kinds=5,top=0,animate=false)=>{
 close();if(folded)setFolded(false,false);
 const now=realNow();Date.now=animate?realNow:()=>now;
 s=E.start(72131,now);s.quiet=!animate;s.runs=1;s.frontier=5;s.adViews=views;
 s.earned=s.money=1e18;
 for(let i=0;i<=c;i++){
  if(i&&!E.open(s,i))throw Error('branch');
  s.offices[i].earned=s.earned;
  for(let t=0;t<(i===c?kinds:10);t++)E.buy(s,i,t,t===0?6:1)
 }
 s.city=c;s.offices[c].team=[1];s.offices[c].cycles=[0];s.money=123456789;
 s.seen=['tips-v1',...RentalGoals.tips(E,s).map(([k])=>tipKey(k))];
 E.honors.refresh(s,E);profile.changed([],true);tab='agents';mode=1;inset=top;
 window.dispatchEvent(new Event('resize'));effects();save();redraw(true);
 if(!E.valid(s))throw Error('fixture');
 return s
};
window.videoResult=x=>videoMode=x;
window.adCount=()=>shownVideos;
window.seasonPass=n=>{E.advance(s,n);sync()};
window.seasonRate=()=>E.rate(s);
