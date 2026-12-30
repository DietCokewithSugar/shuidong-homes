// Controlled fixtures only. Gameplay routes in bot39.cjs earn every yuan.
const E=require('../src/empire');
function fill(s,c=s.offices.length-1){
 if(s.starter)E.claimStarter(s);
 E.post(s,10n**18n*E.S);
 for(let t=0;t<10;t++)if(!s.offices[c].h[t]&&!E.buy(s,c,t))throw Error('fixture '+c+' '+t);
}
module.exports={fill}
