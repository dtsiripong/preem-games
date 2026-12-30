'use strict';
const meals = [
  {label:'มื้อเช้า',time:'07:30',icon:'breakfast',food:'ข้าวต้ม',speech:'อิ่มแล้วค่ะ!',face:[1,4,8],gap:[7]},
  {label:'มื้อกลางวัน',time:'12:00',icon:'lunch',food:'ข้าวผัดไข่',speech:'ข้าวผัดอร่อยจัง!',face:[0,3,9],gap:[2,8]},
  {label:'มื้อว่าง',time:'15:00',icon:'snack',food:'คุกกี้',speech:'คุกกี้กรอบจังเลย!',face:[2,5,7],gap:[1,9]},
  {label:'มื้อเย็น',time:'18:30',icon:'dinner',food:'ก๋วยเตี๋ยว',speech:'อิ่มท้องแล้วค่ะ!',face:[0,4,10],gap:[3,6]}
];
const $ = id => document.getElementById(id);
const storeKey = 'baan-funsai-day-v1';
const wear = {brush:3,floss:2};
function fresh(sound=true,music=sound){
  return {meal:0,phase:'meal',delay:0,cavity:false,tool:'brush',hits:{},sound,music,
    completed:[],brushedToday:false,atBedtime:false};
}
const anchors={
  brush:[[95,105],[168,100],[214,97],[268,97],[349,100],[381,106],
         [93,173],[153,220],[222,229],[291,226],[357,202]],
  floss:{1:[149,99],2:[241,103],3:[296,102],6:[111,182],7:[171,220],8:[239,229],9:[335,207]}
};
function targets(s){
  const meal=meals[s.meal];
  // Coordinates use the illustration's 480 x 320 viewBox. IDs stay stable across saved games.
  const positions=(arr,tool)=>arr.map(slot=>{
    const [x,y]=anchors[tool][slot];
    return {id:(tool==='brush'?'b':'f')+slot,tool,x,y};
  });
  const face=meal.face.slice();
  if(s.delay && !face.includes(6)) face.push(6);
  return [...positions(face,'brush'),...positions(meal.gap,'floss')];
}
function readGame(){
  try{
    const data=JSON.parse(localStorage.getItem(storeKey));
    const phases=['meal','clean','reward','end','evening','morning','helped'];
    if(!data||!Number.isInteger(data.meal)||!meals[data.meal]||!phases.includes(data.phase))return fresh();
    const s={...fresh(data.sound!==false),meal:data.meal,phase:data.phase,delay:[1,2].includes(data.delay)?data.delay:0,cavity:data.cavity===true,tool:data.tool==='floss'?'floss':'brush'};
    if(typeof data.music==='boolean')s.music=data.music;
    s.atBedtime=data.atBedtime===true;
    // Older saves progressed in meal order, with a star awarded on entering the reward screen.
    const earnedThrough=data.meal+(['reward','end'].includes(data.phase)?1:0);
    s.completed=meals.map((_,i)=>i).filter(i=>Array.isArray(data.completed)?data.completed.includes(i):i<earnedThrough);
    targets(s).forEach(t=>{const h=data.hits?.[t.id]; if(Number.isInteger(h)&&h>0)s.hits[t.id]=Math.min(h,wear[t.tool]);});
    s.brushedToday=data.brushedToday===true||s.completed.length>0||Object.keys(s.hits).some(id=>id.startsWith('b'));
    return s;
  }catch{return fresh();}
}
let state=readGame(), timer=0, drag=null, lastFocus=null;
const save=()=>{try{localStorage.setItem(storeKey,JSON.stringify(state));}catch{}};
const finished=t=>(state.hits[t.id]||0)>=wear[t.tool];
const stars=()=>state.completed.length;
const announce=message=>{$('announce').textContent=message;};
const iconMark=(key,cls='')=>'<i class="'+cls+'">'+art(key)+'</i>';
const remaining=()=>targets(state).filter(t=>!finished(t));
function soreMorning(){return state.phase==='morning'&&!state.brushedToday;}
function audioControls(){
  gameAudio.setScene(state.phase);
  gameAudio.configure(state.sound,state.music,soreMorning(),!$('shade').hidden);
  for(const [id,enabled,onIcon,offIcon,label] of [
    ['sound',state.sound,'sound','mute','เสียงพูดและเอฟเฟกต์'],
    ['music',state.music,'music','musicOff','เพลงคลอ']
  ]){
    const button=$(id);
    button.innerHTML=art(enabled?onIcon:offIcon);
    button.title=(enabled?'ปิด':'เปิด')+label;
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(enabled));
  }
}
function journey(){
  $('score').textContent=stars();
  const tomorrow=state.phase==='morning'||state.phase==='helped';
  $('road-title').textContent=tomorrow?'เส้นทางเมื่อวาน':'เส้นทางวันนี้';
  $('road-progress').textContent='สำเร็จ '+stars()+' จาก 4 มื้อ';
  $('road').innerHTML=meals.map((m,i)=>{
    const done=state.completed.includes(i);
    const current=!done&&!tomorrow&&i===state.meal;
    const skipped=state.atBedtime&&!done&&!current;
    const caption=done?'เสร็จแล้ว':skipped?'ข้ามมื้อนี้':m.time+' น.';
    return '<li class="stop '+(done?'done':current?'current':'')+'" '+(current?'aria-current="step"':'')+'><span class="stop-icon">'+art(m.icon)+(done?'<i class="mark">'+art('check')+'</i>':'')+'</span><span><strong>'+m.label+'</strong><small>'+caption+'</small></span></li>';
  }).join('');
}
function clockLabel(){
  const m=meals[state.meal];let [h,min]=m.time.split(':').map(Number);min+=state.delay*15;h+=Math.floor(min/60);
  return '<span class="clock">'+art('clock')+String(h).padStart(2,'0')+':'+String(min%60).padStart(2,'0')+' น.</span>';
}
function photo(speech){
  const image=['kitchen','lunch','snack','dinner'][state.meal];
  $('scene').innerHTML='<img class="scene-photo" src="'+image+'.jpg?v=preem2" alt="น้องพรีมหลังกิน'+meals[state.meal].food+'">'+clockLabel()+'<span class="speech">'+speech+'</span>';
}
function panelTop(icon,text){return '<div class="panel-top"><span class="meal-token">'+art(icon)+'</span><span class="chip">'+text+'</span></div>';}
function button(id,label,icon){return '<button class="primary" type="button" id="'+id+'">'+(icon?art(icon):'')+label+'</button>';}
function showPhase(phase){
  state.phase=phase;
  save();render();
  const title=$('panel').querySelector('h2');
  title.tabIndex=-1;
  title.focus({preventScroll:true});
  announce(title.textContent);
}
function startCleaning(){
  state.tool='brush';showPhase('clean');gameAudio.play('call');gameAudio.prepareTools();
}
function mealScreen(){
  const m=meals[state.meal];
  if(state.delay===2)mouthScene(true);
  else photo(state.delay?'มีเศษอาหารติดฟันค่ะ':m.speech);
  const titles=['อิ่มแล้ว แปรงฟันกัน!','เศษอาหารยังติดอยู่นะ','ถ้าทิ้งคราบไว้นาน…'];
  const copy=['น้องพรีมกิน'+m.food+'เสร็จแล้ว ชวนน้องมาแปรงฟันและเก็บเศษอาหารกันเถอะ','เวลาในเกมผ่านไปแล้ว คราบยังอยู่บนฟันของน้องพรีม มาเอาแปรงกับไหมขัดฟันมาช่วยกัน!','เกมเร่งเวลาให้ดู เมื่อคราบสะสมนาน ฟันอาจผุเป็นรู แปรงช่วยดูแลฟันซี่อื่น ส่วนซี่ที่ผุให้คุณหมอฟันช่วยนะ'];
  $('panel').innerHTML=panelTop(m.icon,m.label+' · มื้อที่ '+(state.meal+1)+'/4')+'<h2>'+titles[state.delay]+'</h2><p>'+copy[state.delay]+'</p><div class="panel-actions">'+button('call','เรียกน้องมาแปรงฟัน','bell')+(state.delay<2?'<button class="secondary" type="button" id="later">'+(state.delay?'ลองดูถ้าทิ้งไว้นาน':'ให้น้องเล่นต่ออีกนิด')+'</button>':'')+'</div>';
  $('call').onclick=startCleaning;
  if($('later'))$('later').onclick=delayMeal;
}
function scheduleDelay(){
  clearTimeout(timer);
  if(state.phase==='meal'&&state.delay<2&&!document.hidden&&$('shade').hidden)timer=setTimeout(delayMeal,state.delay?75000:90000);
}
function delayMeal(){
  if(state.phase!=='meal'||state.delay>=2||document.hidden||!$('shade').hidden)return;
  state.delay++; if(state.delay===2)state.cavity=true;
  save();render();announce(state.delay===2?'คราบสะสมนาน ฟันอาจผุได้':'เศษอาหารยังติดฟัน มาแปรงกันเถอะ');
}
function skipToEvening(){
  if(state.meal!==3){state.hits={};state.delay=0;}
  state.meal=3;
  state.atBedtime=true;
  showPhase('evening');gameAudio.play('night');
}
function storyPicture(file,alt,icon,time,speech){
  $('scene').innerHTML='<img class="scene-photo" src="'+file+'.jpg?v=preem2" alt="'+alt+'"><span class="clock">'+art(icon)+time+'</span><span class="speech">'+speech+'</span>';
}
function eveningScreen(){
  storyPicture('bedtime','น้องพรีมในชุดนอนบนเตียง','moon','20:00 น.','ง่วงแล้วค่ะ');
  const line=state.brushedToday?'หมดวันแล้ว ยังมีเศษอาหารจากมื้อเย็นติดอยู่':'ตั้งแต่มื้อเช้าจนถึงมื้อเย็น วันนี้น้องพรีมยังไม่ได้แปรงฟันเลย';
  $('panel').innerHTML=panelTop('moon','ก่อนเข้านอน')+'<h2>คืนนี้จะทำอะไรก่อนดี?</h2><p>'+line+'</p><div class="panel-actions">'+button('night-brush','ชวนน้องแปรงก่อนนอน','brush')+'<button id="sleep" type="button" class="night-choice">เข้านอนโดยไม่แปรงฟัน</button></div>';
  $('night-brush').onclick=startCleaning;
  $('sleep').onclick=()=>{
    showPhase('morning');
    if(soreMorning())gameAudio.play('ouch');
  };
}
function morningScreen(){
  const helped=state.phase==='helped';
  let heading,copy;
  if(helped){
    storyPicture('morning-with-mom','คุณแม่อยู่ข้างน้องพรีมและถือโทรศัพท์ติดต่อหมอฟัน','sun','เช้าวันถัดมา','แม่อยู่ตรงนี้จ้ะ');
    heading='คุณแม่มาช่วยแล้ว';
    copy='น้องชี้ให้คุณแม่ดูว่าเจ็บตรงไหน คุณแม่โทรหาหมอฟันเพื่อพาน้องไปตรวจวันนี้';
  }else if(!state.brushedToday){
    storyPicture('morning-toothache','น้องพรีมตื่นมาจับแก้มข้างที่บวม','sun','07:00 น. · วันถัดมา','โอ๊ย! โอ๊ย หนูปวดฟันค่ะ');
    const bubble=$('scene').querySelector('.speech');
    const replay=document.createElement('button');
    replay.type='button';replay.id='replay-ouch';replay.className='speech replay';
    replay.setAttribute('aria-label','ฟังเสียงน้องพรีมปวดฟันอีกครั้ง');
    replay.innerHTML=art('sound');
    replay.append(bubble.textContent);
    bubble.replaceWith(replay);
    replay.disabled=!state.sound;
    replay.onclick=()=>gameAudio.play('ouch');
    heading='น้องปวดฟัน แก้มบวม';
    copy='ในนิทานเช้านี้ ฟันซี่ที่ผุอยู่ก่อนแล้วเริ่มปวด แก้มข้างหนึ่งของน้องพรีมบวม มาช่วยน้องเรียกคุณแม่กันเถอะ';
  }else{
    storyPicture('morning-ready','น้องพรีมตื่นนอนและชูแขนรับเช้าวันใหม่','sun','07:00 น. · วันถัดมา','อรุณสวัสดิ์ค่ะ!');
    heading='เช้าวันใหม่ของน้องพรีม';
    copy=state.cavity?'เช้านี้มาชวนน้องดูแลฟันกันอีกครั้ง ส่วนซี่ที่ผุ คุณแม่จะพาน้องไปให้หมอฟันดูนะ':'พระอาทิตย์ขึ้นแล้ว เช้านี้มาชวนน้องแปรงฟันไปด้วยกันอีกครั้งนะ';
  }
  const askForHelp=!helped&&!state.brushedToday;
  $('panel').innerHTML=panelTop('sun','รุ่งเช้า')+'<h2>'+heading+'</h2><p>'+copy+'</p>'+button('morning-next',askForHelp?'เรียกคุณแม่มาช่วย':'เล่นวันใหม่',askForHelp?'bell':null);
  $('morning-next').onclick=()=>{
    if(askForHelp){showPhase('helped');return;}
    state=fresh(state.sound,state.music);showPhase('meal');
  };
}
const sparkleMark='<path d="m0-8 2.3 5.7L8 0 2.3 2.3 0 8-2.3 2.3-8 0l5.7-2.3Z" fill="#57b69e" stroke="white" stroke-width="1.2"/>';
function targetArt(t,preview=false){
  const done=finished(t),hit=state.hits[t.id]||0, brush=t.tool==='brush';
  if(done)return '<g class="piece-done" transform="translate('+t.x+' '+t.y+')"><g class="sparkle">'+sparkleMark+'</g></g>';
  const bound=brush?'เศษบนหน้าฟัน':'เศษในซอกฟัน';
  const attrs=preview?'':'class="crumb" data-id="'+t.id+'" role="button" tabindex="0" aria-label="'+bound+' เหลือ '+(wear[t.tool]-hit)+' ครั้ง"';
  const piece=brush?'<path d="M-11 -5q1-8 8-5l5 2q12 0 10 9-2 8-11 7-8 3-13-3-4-6 1-10Z" fill="#edaf50" stroke="#9c6731" stroke-width="2.1"/><path d="m-5-4 3-1m4 7 3-2" stroke="#ffe19a" stroke-width="2.5" stroke-linecap="round"/>':'<path d="M-5 -12Q5-9 7-2 8 7-2 13q-10-13-3-25Z" fill="#82af66" stroke="#48784c" stroke-width="2"/><path d="m-2 7 2-12" stroke="#d8e9a2" stroke-width="2" stroke-linecap="round"/>';
  return '<g '+attrs+' transform="translate('+t.x+' '+t.y+')"><circle r="23" fill="transparent"/><circle class="target-ring" r="'+(brush?15:11)+'" stroke="'+(brush?'#c49147':'#49835b')+'" stroke-dasharray="3 4" stroke-width="1.4" fill="none"/><g transform="scale('+((brush ? 0.82 : 0.63) - 0.10 * hit)+')">'+piece+'</g></g>';
}
function mouthScene(preview=false){
  const label=preview?'ภาพจำลองเมื่อปล่อยคราบสะสมนาน':'กระจกส่องฟัน';
  const hole=state.cavity?'<g transform="translate(315 102)"><path d="M-6-1Q-7-6-3-7q4-4 7 0 5 1 3 5 2 4-3 6-4 2-6-1Z" fill="#9b765c" stroke="#b69370" stroke-width="1.6"/><path d="M-3-3q4-3 6 0 2 3-2 4-4 0-4-4Z" fill="#654736"/></g>':'';
  const mouth='<svg class="mouth" id="mouth" viewBox="0 0 480 320" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="ฟันน้ำนมของน้องพรีม"><image href="primary-teeth.jpg" x="0" y="0" width="480" height="320"/>'+hole+'<g id="crumbs">'+targets(state).map(t=>targetArt(t,preview)).join('')+'</g><g id="tool-trace" pointer-events="none"></g></svg>';
  const helpText=preview?'จุดสีน้ำตาลคือรูผุ':state.tool==='brush'?'ถูวนที่เศษสีเหลืองบนฟัน':'ลากขึ้นลงที่เศษสีเขียวในซอกฟัน';
  $('scene').innerHTML='<div class="clean-scene"><div class="mouth-wrap">'+mouth+'</div><span class="clock">'+art(preview?'clock':'tooth')+label+'</span><div class="clean-hint"><span id="hint">'+helpText+'</span></div></div>';
  if(!preview)bindMouth();
}
function cleanScreen(){
  $('panel').className='panel cleaning';mouthScene();
  $('panel').innerHTML=panelTop(meals[state.meal].icon,meals[state.meal].label+' · มื้อที่ '+(state.meal+1)+'/4')+'<h2 id="tool-title"></h2><p id="tool-copy"></p><div class="tools"><button type="button" class="tool" id="brush">'+art('brush')+'แปรงสีฟัน</button><button type="button" class="tool" id="floss">'+art('floss')+'ไหมขัดฟัน</button></div><div class="meter-line"><span id="count"></span><div class="meter" id="progress" role="progressbar" aria-label="เศษอาหารที่เก็บแล้ว" aria-valuemin="0"><b></b></div></div>';
  for(const key of ['brush','floss'])$(key).onclick=()=>{
    if(state.tool!==key){gameAudio.stopStroke();gameAudio.play(key)}
    gameAudio.unlock();state.tool=key;save();updateTools();
  };
  updateTools();
}
function hint(msg){const el=$('hint');if(el)el.textContent=msg;}
function updateTools(){
  const left=remaining(),brush=state.tool==='brush',both=targets(state),count=both.length-left.length;
  const matching=left.some(t=>t.tool===state.tool);
  $('brush').setAttribute('aria-pressed',String(brush));$('floss').setAttribute('aria-pressed',String(!brush));
  $('tool-title').textContent=brush?'มาแปรงฟันกัน!':'ไหมขัดฟันช่วยได้!';
  const guide=brush?'ถูวนเบา ๆ บนเศษสีเหลืองที่หน้าฟัน':'ลากไหมขึ้นลงเบา ๆ ตรงเศษสีเขียวระหว่างฟัน';
  $('tool-copy').textContent=matching?guide:brush?'หน้าฟันสะอาดแล้ว! เลือกไหมขัดฟันเพื่อเก็บเศษที่ซ่อนอยู่':'ซอกฟันสะอาดแล้ว! เลือกแปรงสีฟันเพื่อเก็บเศษบนฟัน';
  hint(matching?(brush?'ถูวนที่เศษสีเหลืองบนฟัน':'ลากขึ้นลงที่เศษสีเขียวในซอกฟัน'):(brush?'ลองเปลี่ยนเป็นไหมขัดฟัน':'ลองเปลี่ยนเป็นแปรงสีฟัน'));
  $('count').textContent='เก็บเศษอาหารแล้ว '+count+' / '+both.length+' ชิ้น';
  $('progress').setAttribute('aria-valuemax',both.length);$('progress').setAttribute('aria-valuenow',count);$('progress').firstElementChild.style.width=count/both.length*100+'%';
}
function hitTarget(t){
  if(state.phase!=='clean'||finished(t))return;
  if(t.tool!==state.tool){gameAudio.play('try');const s=t.tool==='floss'?'เศษในซอกฟัน ลองใช้ไหมขัดฟันนะ':'เศษบนหน้าฟัน ลองใช้แปรงสีฟันนะ';hint(s);announce(s);return;}
  state.hits[t.id]=(state.hits[t.id]||0)+1;
  if(t.tool==='brush')state.brushedToday=true;
  if(!remaining().length){
    if(!state.completed.includes(state.meal))state.completed.push(state.meal);
    state.phase='reward';drag=null;save();render();
    gameAudio.stroke(t.tool);gameAudio.play('reward',0.14);announce('สะอาดแล้ว ได้ดาวหนึ่งดวง!');return;
  }
  const node=$('crumbs').querySelector('[data-id="'+t.id+'"]');
  if(node)node.outerHTML=targetArt(t);
  save();updateTools();
  gameAudio.stroke(t.tool);
  if(finished(t)){gameAudio.play('sparkle',0.14);announce($('tool-copy').textContent);}else hint(t.tool==='brush'?'อีกนิด ถูวนเบา ๆ':'อีกนิด ลากไหมขึ้นลง');
}
function nearby(p){let nearest=null,distance=27;for(const t of remaining()){const d=Math.hypot(t.x-p.x,t.y-p.y);if(d<distance){nearest=t;distance=d;}}return nearest;}
function bindMouth(){
  const mouth=$('mouth');
  function contactAt(p){
    const target=nearby(p);
    if(target)return {key:target.id,target};
    // Clean teeth and gaps still make contact sounds without earning extra progress.
    const radius=state.tool==='brush'?20:12;
    const surface=Object.values(anchors[state.tool]).findIndex(([x,y])=>Math.hypot(x-p.x,y-p.y)<=radius);
    return surface<0?null:{key:state.tool+surface};
  }
  function applyContact(contact){
    if(contact.target)hitTarget(contact.target);
    else gameAudio.stroke(state.tool);
  }
  function point(e){const matrix=mouth.getScreenCTM();if(!matrix)return null;const p=mouth.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(matrix.inverse());}
  function trace(p){
    const trace=$('tool-trace');if(!trace)return;
    trace.innerHTML='<g transform="translate('+p.x+' '+p.y+')"><svg x="-12" y="-32" width="67" height="67" viewBox="0 0 64 64" opacity=".86">'+art(state.tool)+'</svg></g>';
  }
  mouth.addEventListener('pointerdown',e=>{
    if(drag||!e.isPrimary||e.button!==0)return;
    const p=point(e);if(!p)return;e.preventDefault();gameAudio.unlock();mouth.setPointerCapture(e.pointerId);
    const contact=contactAt(p);drag={pointer:e.pointerId,p,lastId:contact?.key,distance:0};trace(p);if(contact)applyContact(contact);
  });
  mouth.addEventListener('pointermove',e=>{
    if(!drag||drag.pointer!==e.pointerId)return;const p=point(e);if(!p)return;
    const contact=contactAt(p);trace(p);
    const step=state.tool==='floss'?Math.abs(p.y-drag.p.y):Math.hypot(p.x-drag.p.x,p.y-drag.p.y);
    if(!contact||drag.lastId!==contact.key)drag.distance=0;
    if(contact)drag.distance+=Math.min(step,24);
    drag.lastId=contact?.key;drag.p=p;
    if(contact&&drag.distance>=12){drag.distance=0;applyContact(contact);}
  });
  function release(e){if(drag&&drag.pointer===e.pointerId){drag=null;if($('tool-trace'))$('tool-trace').replaceChildren();}}
  for(const kind of ['pointerup','pointercancel','lostpointercapture'])mouth.addEventListener(kind,release);
  function keyboardHit(e){
    const node=e.target.closest('[data-id]');if(!node)return;const t=remaining().find(t=>t.id===node.dataset.id);if(!t)return;
    gameAudio.unlock();hitTarget(t);if($('crumbs'))($('crumbs').querySelector('[data-id="'+t.id+'"]')||$('crumbs').querySelector('[data-id]'))?.focus();
  }
  mouth.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();keyboardHit(e);}});
  mouth.addEventListener('click',e=>{if(e.detail===0)keyboardHit(e);});
}
function rewardScreen(){
  const final=state.meal===3,ending=state.phase==='end';
  if(ending){
    $('scene').innerHTML='<img class="scene-photo" src="bedtime.jpg?v=preem2" alt="น้องพรีมยิ้มอยู่บนเตียงก่อนนอน"><span class="clock">'+art('moon')+'ก่อนนอน</span><div class="stars bedtime-stars">'+Array.from({length:4},()=>iconMark('star')).join('')+'</div>';
  }else if(state.atBedtime){
    storyPicture('bedtime','น้องพรีมพร้อมนอนหลังแปรงฟัน','moon','ก่อนนอน','ฟันสะอาดแล้ว ฝันดีค่ะ!');
  }else photo(final?'พร้อมเข้านอนแล้วค่ะ!':'ฟันสะอาดแล้ว ขอบคุณค่ะ!');
  const copy=ending?(state.cavity?'วันนี้ช่วยน้องเก็บเศษอาหารครบทั้ง 4 มื้อแล้ว ส่วนซี่ที่มีรูผุ น้องจะให้คุณหมอฟันช่วยดูแล':'วันนี้ช่วยน้องพรีมดูแลฟันครบทั้ง 4 มื้อแล้ว ก่อนเข้านอนคืนนี้ ชวนแปรงฟันไปด้วยกันนะ'):'เก็บเศษอาหารบนฟันและในซอกฟันครบแล้ว ได้ดาวเพิ่ม 1 ดวง'+(state.cavity?' ส่วนรูผุยังต้องให้คุณหมอฟันช่วย':'!');
  $('panel').innerHTML=panelTop('star',ending?'ดาวครบ 4 ดวง':'ได้รับ 1 ดาว')+'<h2>'+(ending?'ผู้พิทักษ์ฟันคนเก่ง!':'ยิ้มใสอีกหนึ่งมื้อ!')+'</h2><p>'+copy+'</p>'+button('next',ending?'เล่นวันใหม่':final?'เข้านอนกันเถอะ':'ไป'+meals[state.meal+1].label,final&&!ending?'moon':null);
  $('next').onclick=()=>{gameAudio.unlock();if(ending)state=fresh(state.sound,state.music);else if(final)state.phase=state.atBedtime?'morning':'end';else{state.meal++;state.phase='meal';state.delay=0;state.tool='brush';state.hits={};}save();render();gameAudio.play(final&&!ending?'night':'page');announce($('panel').querySelector('h2').textContent);};
}
function render(){
  clearTimeout(timer);gameAudio.stopEffect();drag=null;$('panel').className='panel';
  $('skip-night').hidden=state.atBedtime||state.phase==='end'||(state.meal===3&&state.phase==='reward');
  const screens={meal:mealScreen,clean:cleanScreen,reward:rewardScreen,end:rewardScreen,
    evening:eveningScreen,morning:morningScreen,helped:morningScreen};
  screens[state.phase]();
  journey();audioControls();scheduleDelay();
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=art(el.dataset.icon));
$('skip-night').onclick=skipToEvening;
$('sound').onclick=()=>{
  state.sound=!state.sound;save();audioControls();
  if($('replay-ouch'))$('replay-ouch').disabled=!state.sound;
  if(state.sound)gameAudio.play(soreMorning()?'ouch':'sparkle');
};
$('music').onclick=()=>{
  state.music=!state.music;save();audioControls();gameAudio.unlock();
};
document.addEventListener('click',e=>{
  if(!e.target.closest('#sound,#music'))gameAudio.unlock();
},true);
document.addEventListener('pointerup',e=>{
  if(e.target.closest('#mouth'))gameAudio.unlock();
},true);
$('help').onclick=()=>{lastFocus=document.activeElement;$('shade').hidden=false;clearTimeout(timer);audioControls();$('close').focus();};
function closeDialog(){$('shade').hidden=true;lastFocus?.focus();audioControls();gameAudio.unlock();scheduleDelay();}
$('resume').onclick=closeDialog;$('close').onclick=closeDialog;
$('shade').onclick=e=>{if(e.target===$('shade'))closeDialog();};
document.addEventListener('keydown',e=>{if($('shade').hidden)return;if(e.key==='Escape'){closeDialog();return;}if(e.key==='Tab'){const first=$('close'),last=$('resume');if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
document.addEventListener('visibilitychange',scheduleDelay);
render();
