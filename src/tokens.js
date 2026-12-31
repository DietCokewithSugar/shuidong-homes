// Shared toy-scale illustrations. The caller provides the accessible button name.
const tokenArt = (() => {
  const ink='#3a3026', cream='#fff6d8', yellow='#ffdb62', amber='#efa138',
        red='#ed7153', rust='#bd4937', mint='#87dab0', jade='#3ca385',
        blue='#8ccce4', sea='#4c93bc', white='#fffdf2', silver='#c6d8d9';
  const p=(d,fill='none',stroke=ink,w=2.55)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line=(d,c=ink,w=2)=>p(d,'none',c,w);
  const shade=(d,c)=>p(d,c,'none');
  const dot=(x,y,r,color,stroke=ink,w=2.45)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${stroke}" stroke-width="${w}"/>`;
  const box=(x,y,width,height,rx,color,w=2.5)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${color}" stroke-width="${w}"/>`;
  const rotate=(a,art)=>`<g transform="rotate(${a} 20 20)">${art}</g>`;
  const star=p('M20 3Q21 3 22 5L26 13L36 14.5Q39 15 36.5 17.6L29.5 24.5L31.5 34Q32 37 29 35.5L20 31L11 35.5Q8 37 8.5 34L10.5 24.5L3.5 17.6Q1 15 4 14.5L14 13L18 5Q19 3 20 3Z',yellow)
    +shade('M20 29L10 34L11.5 30L20 25L27 28.5L26 23L35 16L28 24L30 34Z',amber)
    +line('M10 17L16.5 16L19.5 10',white,2.3);
  const lens=p('M23 28L28 23L36 30Q39 33 36 36Q33 39 30 36Z',amber)+line('M30 29L34 33',cream,1.5)
    +dot(16.5,16.5,13.5,blue)+dot(16.5,16.5,10.2,'#e2f7f2','none');
  const tick='M7 20L16 29L33 11';
  const mark=(d,c)=>line(d,ink,10)+line(d,c,5.25);
  return Object.freeze({
    car:p('M5 17 11 8Q12 6 16 6H25Q27 6 28 8L34 17Z',blue)+shade('M11 15 16 8H20L15 15',white)
      +box(5,23,7,12,2,ink)+box(28,23,7,12,2,ink)+p('M4 20Q5 16 10 16H30Q35 16 36 20L37 26Q37 30 32 30H8Q3 30 3 26Z',red)
      +dot(10,22,3,cream,ink,1.6)+dot(30,22,3,cream,ink,1.6)+line('M16 26H24',ink,3),
    coin:dot(20,20,17,yellow)+shade('M5 25A16 16 0 0 0 35 14Q33 32 16 33Q9 32 5 25',amber)
      +dot(20,20,12.2,'#ffc445','#bc7325',1.7)+line('M8 15A13 13 0 0 1 18 7',cream,2.6)
      +line('M15 14L20 20L25 14M15 20H25M15 24H25M20 20V28',ink,2.7),
    rent:rotate(-9,box(4,12,32,22,3,jade)+box(3,7,34,22,3,mint)
      +line('M7 12H10M30 24H33',cream,2.1)+dot(20,18,7,cream,ink,1.9)
      +shade('M20 13L23.5 18L20 23L16.5 18Z',jade)+line('M8 18H9M31 18H32',ink,2.8)),
    home:p('M7 16V33Q7 36 10 36H30Q33 36 33 33V16L20 6Z',cream)
      +shade('M8.4 20L20 10L31.6 20V25L20 15L8.4 25Z','#e0c38f')
      +box(26,5,5.5,11,1,amber,2.1)+p('M3 17L18 4Q20 2.4 22 4L37 17Q39 19 35 22L20 10L5 22Q1 19 3 17Z',red)
      +line('M10 14L19 6.5',cream,1.75)+p('M16 36V26Q16 21 20 21Q24 21 24 26V36Z',mint,ink,2.3)
      +dot(21,29,1,ink,'none'),
    agents:p('M13 12V8Q13 5 16 5H24Q27 5 27 8V12',cream)
      +box(4,12,32,23,4,'#cc7542')+shade('M5.4 22H34.6V26Q20 30 5.4 26Z','#a75631')
      +p('M3 14Q3 10 7 10H33Q37 10 37 14V21Q20 26 3 21Z','#efaa54')
      +line('M7 17V15Q7 13.5 9 13.5H17',cream,2.15)+box(16,19,8,9,2,yellow,2.1)
      +line('M20 22V24',white),
    city:p('M11 35V7L25 3V35Z',blue)+shade('M20 6L24 5V34H20Z',sea)
      +p('M3 35V17H16V35Z',yellow)+p('M23 35V14H36V35Z',red)
      +line('M15.5 10H19M15.5 14H19M7.5 22H11.5M7.5 27H11.5M27 19H31.5M27 24H31.5',cream,2.7)
      +line('M9.5 35V32M29.5 35V30',ink,3)+line('M2.5 35H37.5',ink,2.8),
    talents:line('M20 16V31M8 29V25Q8 23 10 23H30Q32 23 32 25V29',ink,2.8)
      +dot(8,32,4.6,blue)+dot(32,32,4.6,red)+dot(20,32,4.6,mint)
      +`<g transform="translate(8 -.2) scale(.6)">${star}</g>`,
    album:rotate(-7,p('M10 4H32Q35 4 35 7V33Q35 36 32 36H10Q5 36 5 31V9Q5 4 10 4Z',jade)
      +p('M10 28H34V36H10Q5 36 5 32Q5 28 10 28Z',cream)
      +line('M10 8V24',mint,2.2)+p('M17 21V15L22.5 10L28 15V21Z',yellow,ink,1.85)
      +line('M15.5 16L22.5 9.5L29.5 16',ink,2.2)+line('M23 21V18',ink,2.25)
      +p('M24 28V38L28 35L32 38V28Z',red,ink,1.8)),
    settings:p('M16 3H24L25 8L29 10L33 8L37 15L33 18V22L37 25L33 32L29 30L25 32L24 37H16L15 32L11 30L7 32L3 25L7 22V18L3 15L7 8L11 10L15 8Z',silver)
      +shade('M9 26Q24 34 31 16Q33 28 21 31Q13 32 9 26','#87a5b6')
      +dot(20,20,6.1,cream)+line('M10 17Q12 12 17 11',white,2.4),
    gift:p('M20 13C7 14 5 7 10 4Q16 1 20 13C24 1 30 3 31 6Q34 13 20 13Z',yellow)
      +box(6,17,28,19,3,red)+shade('M7.4 18H32.6V24H7.4Z',rust)
      +box(3,12,34,9,2.6,red)+p('M16 12H24V36H16Z',yellow,ink,2)
      +line('M7 15.5H12M19 15.5H21',cream),
    star,
    search:lens+line('M10 16Q10.5 11 16 10',white,3)+dot(18,19,4,'#b1e2e8','none'),
    up:p('M20 3L37 20H28V35Q28 37 26 37H14Q12 37 12 35V20H3Z',mint)
      +shade('M20 5L34 18.6H26.5V34.6H14V30H22V15H27Z',jade)+line('M12.5 16L19 9.5',white,2.6),
    lock:p('M10 19V13A10 10 0 0 1 30 13V19H24V13A4 4 0 0 0 16 13V19Z',silver)
      +box(5,16,30,20,4,yellow)+shade('M6.5 29Q13 35 33.5 28V32Q33.5 34.5 31 34.5H9Q6.5 34.5 6.5 32Z',amber)
      +dot(20,24,3.4,ink,'none')+line('M20 26V30',ink,3.7)+line('M10 21H13',cream,2.3),
    trophy:p('M11 8H3Q3 22 14 22M29 8H37Q37 22 26 22',yellow)
      +p('M17 23V27Q17 31 13 31V34H27V31Q23 31 23 27V23Z',amber)
      +p('M9 4H31Q32 25 20 25Q8 25 9 4Z',yellow)
      +shade('M29.5 5.5Q30 22 20 23.5Q16 23.5 14 20Q27 21 26 5.5Z',amber)
      +line('M13 8V12',white,2.2)+p('M20 9L23.5 14L20 19L16.5 14Z',red,ink,1.55)
      +box(10,31,20,5.5,1.5,'#be7643',2.1),
    clock:dot(20,20,17,blue)+dot(20,20,12.5,cream,ink,1.8)
      +line('M20 11.5V20L26 23.5',ink,3)+dot(20,20,2.2,red,'none'),
    plus:mark('M20 8V32M8 20H32',cream),
    minus:mark('M8 20H32',cream),
    check:mark(tick,mint),
    close:mark('M10 10L30 30M30 10L10 30',cream),
    back:mark('M25 8L13 20L25 32',cream),
    next:mark('M15 8L27 20L15 32',cream),
    auto:line('M20 12V6',ink,3)+dot(20,5.5,3.5,red)
      +box(2,18,36,10,3,yellow,2.2)+box(5,11,30,24,7,silver)
      +box(9,16,22,12,5,'#384b50',1.8)+line('M15 21V23M25 21V23',mint,3.5)
      +line('M17 31.5H23',ink,1.8),
    crown:p('M7 30L3 10L13 18L20 5L27 18L37 10L33 30Z',yellow)
      +shade('M19.5 8.5L27 21L35 13L31.5 28H25L31 17L26 23Z',amber)
      +box(7,28,26,7,2.5,amber,2.2)+p('M20 16L23.5 21L20 26L16.5 21Z',red,ink,1.7)
      +line('M11 31.5H17',cream,1.8),
    hammer:rotate(36,box(16,12,8,25,2.5,'#cb743f')+line('M19 21V32','#ffbd79',1.8)
      +p('M6 5H14V8H18V5H23Q32 6 35 16Q29 12 25 14L24 18H16V14H14V17H6Z',silver)
      +line('M9.5 9V13M21 8H24',white,2)),
    key:rotate(44,p('M16 18H24V28H29V35H16Z',yellow)+dot(20,12,10,yellow)
      +dot(20,11,4.2,cream,ink,2.1)+line('M19 25V32',cream,1.9)),
    spark:p('M20 2Q23 17 38 20Q23 23 20 38Q17 23 2 20Q17 17 20 2Z',yellow)
      +shade('M20 12Q21 19 28 20Q21 21 20 28Q19 21 12 20Q19 19 20 12',cream),
    wealth:p('M20 15L12 5Q10 2 16 3L20 5Q30 1 28 5Z',amber)
      +p('M15 11C5 16 -6 37 20 37C46 37 35 16 25 11Z',yellow)
      +shade('M27 15Q43 35 20 35.5Q10 35.5 7 31Q31 36 27 15Z',amber)
      +line('M13 12H27',ink,3.6)+line('M11 23L14 19',white,2.3)
      +line('M17 19L21 23.5L25 19M17 23.5H25M17 27H25M21 24V30',ink,2.15),
    hunt:lens+p('M10.5 15L16.5 10L22.5 15V23H10.5Z',yellow,ink,1.7)
      +line('M9.5 16L16.5 9.5L23.5 16',ink,2.3)+line('M16.5 23V19',ink,2.6),
    manage:p('M10 6L15 3H25L30 6L25 14H15Z',red)
      +p('M15 14H25L29 30L20 37L11 30Z',red)
      +shade('M14 23L24.5 18L25.5 22L13 28.5ZM15 31L26 25L27 29L19 34Z',yellow)
      +line('M16 6.5H21',cream,2),
    tech:line('M13 3V37M20 3V37M27 3V37M3 13H37M3 20H37M3 27H37',ink,3)
      +box(7,7,26,26,4,blue)+box(13,13,14,14,2.5,cream,2)
      +line('M16 21L21 16M20 24L24 20',sea,2),
    collect:p('M3 15L11 5H29L37 15L20 36Z',blue)
      +shade('M20 34L27 15H35ZM4.5 15L12 15L20 34Z',sea)
      +shade('M12 15L20 6L28 15Z',cream)
      +line('M4 15H36M11 5L12 15L20 35L28 15L29 5M12 15L20 5L28 15',ink,1.7)
      +line('M16 18L18 23',white,2)
  });
})();

function token(name,size=28){
  if(!Object.hasOwn(tokenArt,name))return '';
  size=Number.isFinite(+size)&&size>0?+size:28;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" stroke="#3a3026" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false">${tokenArt[name]}</svg>`;
}
