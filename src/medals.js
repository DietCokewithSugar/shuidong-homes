// Compose the same enamel pin from the game's token set in H5 and TapTap Studio.
function honorPin(h,size=44,secret=false){
 const [dark,mid,base]=[
  ['#647572','#abb8a9','#f5f5de'],['#217961','#61b488','#d8f6c8'],
  ['#286594','#5ba3d7','#dcf5fc'],['#7451a0','#af85db','#f7e6ff'],
  ['#a35124','#f19b3b','#fff0b0']
 ][h.rank];
 const glyph=secret?'lock':h.kind==='city'?['home','rent','city','gift','wealth','collect'][+h.id.slice(-1)]:h.icon;
 const stars=Array.from({length:h.rank+1},(_,i)=>{
  const x=48+(i-h.rank/2)*10;
  return '<path transform="translate('+x+',77)" fill="#fff6be" d="M0 -4 1.3 -1.4 4 -1 2 1 2.7 4 0 2.6 -2.7 4 -2 1 -4 -1 -1.3 -1.4Z"/>'
 }).join('');
 return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 96 96" stroke-linecap="round" stroke-linejoin="round">
 <path d="M28 56 14 91 33 85 42 94 48 70 55 94 64 85 82 91 68 56" fill="${mid}" stroke="${dark}" stroke-width="3"/>
 <circle cx="48" cy="43" r="39" fill="${mid}" stroke="${dark}" stroke-width="4"/>
 <circle cx="48" cy="42" r="34" fill="${base}" stroke="#ffdf78" stroke-width="3"/>
 <path d="M21 28 Q30 11 50 12" fill="none" stroke="#ffffed" stroke-width="4"/>
 <g transform="translate(20,13) scale(1.4)" fill="none" stroke="#3a3026">${tokenArt[glyph]}</g>
 <path d="M16 65Q48 71 80 65L76 82Q48 88 20 82Z" stroke="${dark}" stroke-width="2" fill="${dark}"/>${stars}</svg>`
}
