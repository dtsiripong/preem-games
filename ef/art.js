'use strict';
// All pieces are drawn at the same scale as their matching controls.
const art = (() => {
  const svg=(s,box='0 0 100 100')=>`<svg aria-hidden="true" viewBox="${box}" fill="none" stroke-linejoin="round" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  const icons={
    help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.4 2.7Q12 12.4 12 14m0 3h.1"/>',
    voice:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
    quiet:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6"/>',
    reset:'<path d="M3 11a9 9 0 1 1 2.5 7 M3 4v7h7"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',
    eye:'<path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    play:'<path fill="currentColor" d="M6 4v16l13-8Z"/>',
    hear:'<path d="M5 11a7 7 0 1 1 12 4.9Q14 18 14 19a3 3 0 0 1-6 0M9 11a3 3 0 1 1 5 2l-2 2"/>',
    ok:'<path d="m5 12 4 4 10-10"/>',
    stop:'<path d="M6 13V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v9q0 7-6 7-4 0-6-4l-3-5q-1-3 2-2l3 4"/>'
  };
  const icon=k=>svg(`<g stroke="currentColor" stroke-width="2">${icons[k]}</g>`,'0 0 24 24');
  const shape=(id,filled=true)=>`<path d="${id===0?'M50 6 63 34 94 38 71 61 77 92 50 77 23 92 29 61 6 38 37 34Z':'M50 90C38 78 6 58 6 33C6 11 34 1 50 23C66 1 94 11 94 33C94 58 62 78 50 90Z'}" stroke="${filled?'#91522b':'#b8cfcf'}" stroke-width="5" fill="${filled?'#ffdc65':'#f3f9f7'}"/>`;
  const star=on=>svg(shape(0,on)+(on?'<path d="m26 45 15-2 6-12" stroke="#fff9c2" stroke-width="6"/>':''));
  const animalNames=['ลูกเจี๊ยบ','แมว','กระต่าย','หมี'];
  function animal(i){
    const face=['#ffdc65','#ffad65','#fffdf3','#c68554'][i];
    const front=['<path d="M39 39Q12 2 45 23Q48 0 62 10L54 33" fill="#fbc54b"/>',
    '<path d="M14 52 15 15Q15 9 22 12L43 30M55 30 79 11Q86 8 86 17L87 51" fill="#ffaa65"/><path d="M22 37V22L35 32M67 31 79 22 80 39" fill="#f97d7a" stroke="none"/>',
    '<ellipse cx="33" cy="30" rx="12" ry="27" transform="rotate(-12 33 30)" fill="#fffdf3"/><ellipse cx="67" cy="30" rx="12" ry="27" transform="rotate(12 67 30)" fill="#fffdf3"/><path d="M33 34 29 15M67 34 71 15" stroke="#ffadab" stroke-width="8"/>',
    '<circle cx="21" cy="31" r="16" fill="#c68554"/><circle cx="79" cy="31" r="16" fill="#c68554"/><circle cx="21" cy="31" r="9" fill="#f9caa0" stroke="none"/><circle cx="79" cy="31" r="9" fill="#f9caa0" stroke="none"/>'][i];
    return `<g fill="${face}" stroke="#633f35" stroke-width="3.2">${front}
      <path d="M9 61Q9 26 50 26T91 61Q94 93 50 93T9 61Z"/>
      ${i===1?'<path d="m38 28 3 8m9-9v12m12-11-3 8" stroke="#b76937" stroke-width="4"/><path d="M17 67 3 65m16 9L6 79m77-12 14-2m-16 9 13 5" stroke-width="2"/>':''}
      ${i===3?'<ellipse cx="50" cy="72" rx="18" ry="14" fill="#ffe0b8" stroke="none"/>':''}
      <g fill="#52372e" stroke="none"><ellipse cx="32" cy="58" rx="4.3" ry="5.8"/><ellipse cx="68" cy="58" rx="4.3" ry="5.8"/>
      <g fill="white"><circle cx="33" cy="56" r="1.6"/><circle cx="69" cy="56" r="1.6"/></g>
      <g fill="#fe918a" opacity=".78"><ellipse cx="24" cy="68" rx="7" ry="4"/><ellipse cx="76" cy="68" rx="7" ry="4"/></g></g>
      ${i===0?'<path d="M39 67Q49 56 61 67L50 76Z" stroke-width="2.6" fill="#ff9045"/>':`<path d="M43 65Q50 62 57 65Q50 75 43 65Z" stroke-width="2" fill="${i===2?'#f6938b':'#56362b'}"/><path d="M50 70q-6 10-11 3m11-3q6 10 11 3" stroke-width="2.6" fill="none"/>`}
    </g>`;
  }
  const palette=svg('<path d="M48 8C-5 9-10 84 41 92Q67 96 60 73Q54 61 71 61C112 60 94 5 48 8Z" stroke="#895527" stroke-width="5" fill="#ffdd8d"/><circle cx="26" cy="55" r="10" fill="#478cde"/><circle cx="40" cy="30" r="10" fill="#e94e49"/><circle cx="68" cy="32" r="10" fill="#469758"/><circle cx="41" cy="74" r="6" fill="#fff9ef"/>');
  const shapes=svg(`<g transform="translate(0 1) scale(.72)">${shape(0)}</g><g transform="translate(36 40) scale(.63)">${shape(1)}</g>`);
  const red=['#ef6157','#a43632','#ffd0b6'],blue=['#5099dc','#205580','#c6f0ff'];
  function letter(color,stamp){
    const [fill,edge,light]=color?blue:red;
    return svg(`<g stroke="${edge}" stroke-width="5"><rect x="5" y="6" width="190" height="126" rx="14" fill="${fill}"/><path d="M9 123 89 52q11-9 22 0l80 71" fill="${fill}"/><path d="M7 18 87 83q13 11 26 0l80-65" fill="${light}" fill-opacity=".38"/><path d="M16 14H184" stroke="${light}" stroke-width="4" opacity=".75"/></g><circle cx="100" cy="75" r="42" fill="#fff9df" stroke="${edge}" stroke-width="4"/><g transform="translate(62 37) scale(.76)">${shape(stamp)}</g>`,'0 0 200 140');
  }
  function mailbox(i){
    const [fill,edge,high]=i?blue:red;
    return svg(`<g stroke="${edge}" stroke-width="4"><path d="M18 139V55Q18 13 69 13H94Q143 13 143 55V139Z" fill="${edge}"/><path d="M8 139V55Q8 12 63 12Q118 12 118 55V139Z" fill="${fill}"/><path d="M19 45Q23 24 55 22" stroke="${high}" stroke-width="5"/><rect x="22" y="49" width="82" height="16" rx="6" fill="#442f31"/><path d="M26 48H100" stroke="${high}"/><path d="M5 138H144V149H5Z" fill="${high}"/></g><g transform="translate(30 69) scale(.66)">${shape(i)}</g>`,'0 0 150 155');
  }
  return {svg,icon,star,animalNames,animal,face:i=>svg(animal(i)),palette,shapes,letter,mailbox};
})();

// Each scene has a fixed coordinate system so the active seat and landing
// point remain lined up with the surroundings on phones and larger screens.
const scenes=(()=>{
  const sky=`<rect width="720" height="310" fill="#b7e8f8"/>
    <circle cx="605" cy="63" r="36" fill="#ffda76" stroke="#fff0ab" stroke-width="9"/>
    <g fill="#fffff4"><path d="M-6 68q8-34 41-27Q59 0 94 34q25-11 35 9 27 0 29 25Z"/><path d="M373 58q0-17 26-16 19-48 61-13 32-8 43 29Z"/></g>
    <path d="M0 159 169 35 299 134 372 80 470 148 535 84 720 165V235H0Z" fill="#83c3c5"/>
    <path d="M103 83 169 35 224 77 181 68 167 83 150 70Z" fill="#fafff8"/>
    <path d="M0 99Q126 161 230 140T430 125Q568 151 720 92V280H0Z" fill="#a7d381"/>
    <path d="M0 152Q153 119 281 160T720 139V310H0Z" fill="#81be79"/>`;
  const trees=[8,56,116,642,700].map((x,i)=>`<g transform="translate(${x} ${155+(i%3)*7}) scale(${1-i%3*.16})"><path d="M0 0V-31" stroke="#97643e" stroke-width="10"/><path d="M-32-23Q-32-93 0-99Q32-94 32-25Q24-10 0-10T-32-23Z" fill="#449978"/><path d="M-20-39Q-12-78-1-84" stroke="#79bf8a" stroke-width="9"/></g>`).join('');
  function train(seats,active,done){
    const step=Math.min(196,680/seats.length);
    const wheels=[-46,46].map(x=>`<g transform="translate(${x} 229)"><circle r="18" fill="#475465" stroke="#253e50" stroke-width="4"/><circle r="8" fill="#ffe0a4"/></g>`).join('');
    const cars=seats.map((id,i)=>{
      const focus=i===active, x=360+step*(i-(seats.length-1)/2);
      return `<g transform="translate(${x} 0)"><rect x="-78" y="91" width="156" height="136" rx="15" fill="${focus?'#ffbc54':'#4dabc0'}" stroke="${focus?'#ab5627':'#326a83'}" stroke-width="5"/>
        <rect x="-64" y="104" width="128" height="97" rx="12" fill="#fff7d9" stroke="#4c6b7b" stroke-width="4"/>
        <rect x="-83" y="81" width="166" height="19" rx="9" fill="#ec7159" stroke="#a14737" stroke-width="4"/>
        ${id!==null?`<g transform="translate(-49 101) scale(.98)">${art.animal(id)}</g>`:`<text x="0" y="176" text-anchor="middle" font-size="65" font-weight="800" fill="${focus?'#b46715':'#9d9480'}">?</text>`}
        ${wheels}<circle cx="0" cy="222" r="19" fill="#fff9e7" stroke="#a36b3c" stroke-width="3"/><text y="230" text-anchor="middle" font-size="24" font-weight="800" fill="#734722">${i+1}</text>
        ${focus?'<path class="pointer" d="M-24 38H24L0 68Z" fill="#f9b338" stroke="#9c552c" stroke-width="4"/>':''}
      </g>`;
    }).join('');
    return art.svg(`${sky}${trees}<rect y="213" width="720" height="97" fill="#f9d288"/><path d="M0 247H720M0 274H720" stroke="#68514a" stroke-width="9"/><path d="M0 262H720" stroke="#94644a" stroke-width="21" stroke-dasharray="14 24"/>
      <g class="${done?'depart':''}"><path d="M${360-step*(seats.length-1)/2} 214h${step*(seats.length-1)}" stroke="#435568" stroke-width="12"/>${cars}</g>`,'0 0 720 298');
  }
  const ripple=[42,125,178,297,470,520,623,665].map((x,i)=>`<path d="M${x} ${174+i%3*39}q15-5 30 0" stroke="#cdf5ee" stroke-width="5"/>`).join('');
  const lily=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="7" rx="49" ry="18" fill="#36948c"/><ellipse rx="49" ry="18" fill="#98cf65" stroke="#528849" stroke-width="3"/><path d="M-35-4Q-13-13 10-11" stroke="#cee789" stroke-width="5"/><path d="M-6 3 16 21 33 15Z" fill="#50b8b7"/></g>`;
  const flower=`<g fill="#ffa5ac" stroke="#d76980" stroke-width="2"><path d="M0 0Q-24-11-23-25Q-3-25 0-12Q7-24 25-25Q22-6 0 0"/><path d="M0 0Q-17-18 0-38Q17-18 0 0Z" fill="#ffd6df"/></g>`;
  function pondSplash(x,y,bunny){
    // The splash sits halfway between pads, just in front of both leaves.
    const drops=[[-80,-53,6],[-51,-91,5],[-96,-18,4],[57,-78,6],[83,-39,5],[98,-15,3.6]]
      .map(([dx,dy,r])=>`<g transform="translate(${Math.sign(dx)*29} 0)"><circle class="pond-drop" r="${r}" style="--dx:${dx}px;--dy:${dy}px" fill="#d7fcff" stroke="#258eac" stroke-width="2"/></g>`).join('');
    return `<g transform="translate(${x+50} 270)" style="--home-y:${y-270}px">
      <clipPath id="pond-waterline"><path d="M-160-280H160V0H40Q26-6 10 0T-20 0T-55 0H-160Z"/></clipPath>
      <g class="pond-rings" stroke="#d6ffff" stroke-width="3.5">
        <ellipse rx="86" ry="20"/><ellipse rx="60" ry="13" opacity=".75"/>
      </g>
      <g clip-path="url(#pond-waterline)"><g class="pond-tumble">${bunny}</g></g>
      <g class="pond-spray">
        <path d="M-56 3Q-58-8-75-21Q-58-26-42-10Q-50-24-42-34Q-35-16-15-6Q0 0 15-6Q36-16 43-34Q50-24 42-10Q59-26 75-21Q58-9 56 3Q0 21-56 3Z" fill="#8de4ef" stroke="#ecffff" stroke-width="4"/>
        <path d="M-32 1Q0 13 32 1" stroke="#faffff" stroke-width="5"/>
      </g>
      ${drops}
      <path class="pond-foam" d="M-44-1Q-32 5-20 0T5 0T30 0L43-2" stroke="#e9ffff" stroke-width="5"/>
    </g>`;
  }
  function pond(round,motion=false){
    const point=i=>[60+i*100,245-(i%2)*25];
    const pads=Array.from({length:7},(_,i)=>lily(...point(i),.93)).join('');
    const [x,y]=point(round),[lx,ly]=point(Math.max(0,round-1));
    const bunny=`<ellipse cx="-3" cy="-24" rx="27" ry="25" stroke="#69463d" stroke-width="3" fill="#fff8ea"/>
      <ellipse cx="-21" cy="-8" rx="12" ry="9" fill="#ffede1" stroke="#69463d" stroke-width="3"/><ellipse cx="17" cy="-8" rx="12" ry="9" fill="#ffede1" stroke="#69463d" stroke-width="3"/>
      <path d="M-20-41Q0-25 22-41M-16-39l-18 15" stroke="#e85944" stroke-width="10"/>
      <g transform="translate(-49 -124) scale(.98)">${art.animal(2)}</g>`;
    const rabbit=motion==='splash' ? pondSplash(x,y,bunny) :
      `<g transform="translate(${x} ${y})"><g class="${motion?'leap':''}" style="--from-y:${ly-y}px;--from-x:${lx-x}px">${bunny}</g></g>`;
    return art.svg(`${sky}${trees}<path d="M0 142Q116 155 274 145T720 152V310H0Z" fill="#65cacc"/><path d="M0 204Q158 221 295 213T720 179V310H0Z" fill="#51b9bf"/>${ripple}${pads}
    ${lily(36,189,.68)}<g transform="translate(35 185) scale(.73)">${flower}</g>
    ${lily(569,285,.79)}<g transform="translate(569 282)">${flower}</g>
    <g transform="translate(666 168) rotate(16)"><path d="M-16-20Q0-37 16-20L0 21Z" fill="#ff9944" stroke="#af5d30" stroke-width="3"/><path d="m-3-24-10-14m13 14 3-21m0 21 13-14" stroke="#367f53" stroke-width="7"/></g>
    ${rabbit}`,'0 0 720 300');
  }
  return {train,pond};
})();
