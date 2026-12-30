// Orthographic world to centred tabletop model. Cut streets and the riverbed to
// the same extent. Close the edges of the three land masses at the cut plane.
module.exports=function trim(parts,D,{cx,cy,w,h}){
 const {cos,sin,abs}=Math,C=cos(.68),S=sin(.68);
 const point=(a,i)=>[a[i]*C-a[i+1]*S-cx,a[i]*S+a[i+1]*C-cy,a[i+2]];
 const planes=[[0,-w,-1],[0,w,1],[1,-h,-1],[1,h,1]];
 const vertex=(p,c)=>[...D.world(p[0],p[1]),p[2],...c];
 const tri=(arr,a,b,c,rgb)=>arr.push(...vertex(a,rgb),...vertex(b,rgb),...vertex(c,rgb));
 const base=[];
 const land=(parts['东江与西枝江']||parts['黄浦江与苏州河'])? -1.4:0;
 function quad(a,b,c,d,color){tri(base,a,b,c,color);tri(base,c,d,a,color)}
 for(const [name,data] of Object.entries(parts)){
  let out=[];
  for(let i=0;i<data.length;i+=18){
   let poly=[point(data,i),point(data,i+6),point(data,i+12)];
   let intersect=false;
   for(let [ax,edge,sign] of planes){
    if(poly.every(p=>sign*(p[ax]-edge)<=0))continue;
    const q=[];
    for(let j=0;j<poly.length;j++){
     let a=poly[j],b=poly[(j+1)%poly.length];
     let x=sign*(a[ax]-edge),y=sign*(b[ax]-edge);
     if(x<=0)q.push(a);
     if(x*y<0){let p=a.map((v,k)=>v+(b[k]-v)*x/(x-y));p[ax]=edge;q.push(p)}
    }
    intersect=true;poly=q;if(!q.length)break;
   }
   if(!poly.length)continue;
   if(intersect&&(name==='东江与西枝江'||name==='黄浦江与苏州河')&&poly[0][2]===0){
    for(let j=0;j<poly.length;j++){
     const a=poly[j],b=poly[(j+1)%poly.length];
     if(planes.some(([k,t])=>a[k]===t&&b[k]===t))quad(a,b,[b[0],b[1],-1.42],[a[0],a[1],-1.42],[171,153,93])
    }
   }
   let rgb=[data[i+3],data[i+4],data[i+5]];
   for(let j=2;j<poly.length;j++)tri(out,poly[0],poly[j-1],poly[j],rgb)
  }
  parts[name]=new Float32Array(out)
 }
 const corners=[[-w,-h],[w,-h],[w,h],[-w,h]];
 for(let j=0;j<4;j++){
  const a=corners[j],b=corners[(j+1)%4];
  for(let [u,v,c] of [[land,-2.4,land===0?[113,151,55]:[28,141,149]],[-2.4,-8,[173,115,76]],[-8,-8.4,[244,202,129]],[-8.4,-10,[39,76,68]]]){
   quad([...a,u],[...b,u],[...b,v],[...a,v],c.map(n=>Math.round(n*(j%2?.87:1))))
  }
 }
 quad(...corners.map(p=>[...p,-10]),[38,65,60]);parts['台座']=new Float32Array(base)
}
