'use strict';

const $ = id => document.getElementById(id);
const foods = ['หมูย่าง', 'หมูก้อน', 'หมูปิ้ง', 'บรอกโคลี', 'แคร์รอต', 'ฟักทอง', 'คุกกี้', 'โดนัท', 'อมยิ้ม'];
const menus = [[0,3,6],[7,4,1],[5,8,2],[3,1,7],[8,0,4],[2,6,5],[4,2,7]];
const twins = ['พรีมโบเขียว', 'พรีมโบชมพู'];
const heights = [107,103];
const raceTimes = [5.8,8.4];
const phases = ['green','pink','stamp','measure','track','result'];
const storeKey = 'preem-twin-kitchen-v1';
const fresh = (sound=true) => ({day:0, phase:'green', choice:[], measured:0, sound});
const wanted = s => menus[s.day].filter(n => s.phase==='green' ? n<6 : n>=6);
function restore() {
  try {
    const s = JSON.parse(localStorage.getItem(storeKey));
    if (!s || !Number.isInteger(s.day) || !menus[s.day] || !phases.includes(s.phase)) return fresh();
    if (['measure','track','result'].includes(s.phase) && s.day!==6) return fresh(s.sound!==false);
    const allowed = wanted(s);
    const choice = allowed.filter(n => Array.isArray(s.choice) && s.choice.includes(n));
    const measured = Number.isInteger(s.measured) ? Math.min(2, Math.max(0,s.measured)) : 0;
    return {day:s.day, phase:s.phase, choice, measured, sound:s.sound!==false};
  } catch {return fresh();}
}
let game = restore();
let audio, run=null;
function save() {
  try {localStorage.setItem(storeKey,JSON.stringify(game));} catch {}
}
function say(message) { $('announce').textContent = message; }
function playNotes(notes) {
  if (!game.sound) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio ||= new Ctx();
    if (audio.state==='suspended') audio.resume().catch(()=>{});
    notes.forEach((frequency,i)=>{
      const osc = audio.createOscillator(), gain = audio.createGain();
      const t = audio.currentTime + .11*i;
      osc.frequency.value=frequency; osc.type='sine';
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(.065,t+.015);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.22);
      osc.connect(gain); gain.connect(audio.destination); osc.start(t); osc.stop(t+.24);
    });
  } catch {}
}
const dayNumber = () => game.day+1;
const daysDone = () => ['green','pink'].includes(game.phase) ? game.day : dayNumber();
const foodImg = n => '<img src="food-'+n+'.png" alt="" draggable="false">';
function nameTag(i) {return '<span class="name-tag twin-'+i+'">'+icon('bow')+twins[i]+'</span>';}
function badge(symbol, label) {return '<span class="scene-badge">'+icon(symbol)+label+'</span>';}
function kitchen() {
  const menu=menus[game.day];
  const green=game.phase==='green' ? game.choice : menu.filter(n=>n<6);
  const pink=game.phase==='stamp' ? menu.filter(n=>n>=6) : game.phase==='pink' ? game.choice : [];
  $('scene').innerHTML='<div class="kitchen"><img class="kitchen-art" src="twins-kitchen.jpg?v=preem2" alt="พรีมฝาแฝดผมสั้นนั่งรออาหารที่โต๊ะ คนซ้ายติดโบเขียว คนขวาติดโบชมพู">'+badge('sun','วันที่ '+dayNumber())+
    '<div class="plate green-plate">'+green.map(foodImg).join('')+'</div><div class="plate pink-plate">'+pink.map(foodImg).join('')+'</div>'+
    '<div class="names">'+nameTag(0)+nameTag(1)+'</div></div>';
}
function eyebrow(symbol, label, color='') {return '<span class="eyebrow '+color+'">'+icon(symbol)+label+'</span>';}
function card(top,title,body,actions='') {
  $('recipe').innerHTML='<div class="card-top">'+top+'</div><h2 id="turn-title" tabindex="-1">'+title+'</h2>'+body+'<div class="actions">'+actions+'</div>';
}
function button(id,label,symbol='bowl',style='') {
  return '<button id="'+id+'" class="action '+style+'" type="button">'+icon(symbol)+label+'</button>';
}
function focusTurn() {document.getElementById('turn-title')?.focus({preventScroll:true});}
function change(phase) {
  game.phase=phase; game.choice=[]; say(''); save(); render(); focusTurn();
}
function foodTurn() {
  const green=game.phase==='green', index=green?0:1, required=wanted(game);
  const selected=game.choice;
  const pieces=menus[game.day].map(n=>{
    const chosen=selected.includes(n);
    return '<button class="food '+(chosen?'picked':'')+'" type="button" data-food="'+n+'" aria-pressed="'+chosen+'"><span class="food-art">'+foodImg(n)+'</span><strong>'+foods[n]+'</strong><span class="pickmark">'+icon('check')+'</span></button>';
  }).join('');
  card(eyebrow('bow','ถึงตา'+twins[index],green?'':'pink')+'<span class="turn-count">จานที่ '+(index+1)+' / 2</span>',
    'จัดจานให้ฝาแฝด',
    '<p class="instruction">'+(green?'แตะเลือกหมูกับผักใส่จานข้าวให้พรีม':'พรีมโบชมพูขอกินแต่ขนม ช่วยเลือกให้หน่อย')+'</p>'+
    '<div class="foods">'+pieces+'</div>'+
    '<div class="choice-line"><span class="choice-dots" aria-hidden="true">'+required.map((_,i)=>'<i class="'+(i<selected.length?'full':'')+'"></i>').join('')+'</span><span id="hint">เลือกแล้ว '+selected.length+' / '+required.length+' อย่าง</span></div>',
    button('serve','เสิร์ฟจานนี้'));
  $('serve').addEventListener('click',()=>{
    if(selected.length!==required.length) {
      const missing=required.filter(n=>!selected.includes(n)).map(n=>foods[n]).join('กับ');
      hint('เลือก'+missing+'ก่อนนะ'); return;
    }
    playNotes(green?[523,659]:[523,659,784]);
    change(green?'pink':'stamp');
  });
  $('recipe').querySelectorAll('[data-food]').forEach(el=>el.addEventListener('click',()=>{
    const n=Number(el.dataset.food);
    if (!required.includes(n)) {
      hint(green?'เก็บขนมไว้ให้พรีมโบชมพู ลองเลือกหมูหรือผักนะ':'จานนี้พรีมโบชมพูอยากได้'+foods[required[0]]+'จ้ะ');
      el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle');return;
    }
    const picked=selected.includes(n);
    game.choice=picked?selected.filter(x=>x!==n):[...selected,n];
    playNotes([picked?392:660]); save(); kitchen(); foodTurn();
    if (keyboardMode) $('recipe').querySelector('[data-food="'+n+'"]').focus({preventScroll:true});
    say((picked?'นำออกจากจานแล้ว ':'ใส่จานแล้ว ')+foods[n]);
  }));
}
function hint(text) {$('hint').textContent=text; $('hint').className='attention'; say(text);}
function stamp() {
  const menu=menus[game.day], last=game.day===6;
  card(eyebrow('check','เสิร์ฟครบสองจานแล้ว'),
    last?'ครบ 7 วันแล้ว!':'ได้ตรามะเขือเทศแล้ว!',
    '<p class="instruction">บันทึกมื้อที่ '+dayNumber()+' ของฝาแฝด</p>'+
    '<div class="summary-pair"><p>'+nameTag(0)+'<strong>ข้าว '+menu.filter(n=>n<6).sort((a,b)=>a-b).map(n=>foods[n]).join(' และ')+'</strong></p><p>'+nameTag(1)+'<strong>'+foods[menu.find(n=>n>=6)]+'</strong></p></div>',
    button('next',last?'ไปดูตอนฝาแฝดโตขึ้น':'เปิดวันที่ '+(dayNumber()+1),last?'ruler':'sun'));
  $('next').onclick=()=>{
    playNotes([587,740]);
    if(last) change('measure');
    else {game.day++;change('green');}
  };
}
function measurement() {
  const chartTicks=[0,20,40,60,80,100,120].map(n=>'<span class="tick" style="bottom:'+n*.6+'%">'+n+'</span>').join('');
  const children=heights.map((h,i)=>{
    const marked=i<game.measured;
    return '<div class="child-measure m'+i+'" style="height:'+h*.6+'%"><img src="twin-'+i+'.png?v=preem2" alt="'+twins[i]+'ยืนวัดส่วนสูง">'+(marked?'<span class="height-label">'+h+' ซม.</span>':'')+'</div>';
  }).join('');
  $('scene').innerHTML='<div class="measure-wall">'+badge('ruler','หลายเดือนต่อมา')+'<div class="ruler-zone"><div class="ticks">'+chartTicks+'</div>'+children+'</div><div class="names">'+nameTag(0)+nameTag(1)+'</div></div>';
  const count=game.measured;
  card(eyebrow('ruler','วันวัดส่วนสูง'),count===2?'ฝาแฝดสูงขึ้นแล้ว!':'มาวัดส่วนสูงกัน',
    '<p class="instruction">'+(count===2?'พรีมโบเขียวสูงกว่า '+(heights[0]-heights[1])+' เซนติเมตรในนิทานเรื่องนี้':'วันแรกทั้งคู่สูง 100 ซม. กินแบบเดิมมาหลายเดือน ตอนนี้สูงเท่าไรกันนะ?')+'</p>'+
    '<div class="readouts">'+[0,1].map(i=>'<div>'+nameTag(i)+'<b>'+(i<count?heights[i]+' ซม.':'รอวัด')+'</b></div>').join('')+'</div>',
    button('measure',count===2?'ไปที่ลู่วิ่ง':'วัด'+twins[count],count===2?'flag':'ruler'));
  $('measure').onclick=()=>{
    playNotes([523,784]);
    if(count===2) change('track');
    else {game.measured++;save();measurement();focusTurn();say(twins[count]+'สูง '+heights[count]+' เซนติเมตร');}
  };
}
function trackScene(finished=false) {
  $('scene').innerHTML='<div class="track">'+badge('flag','สนามวิ่งของฝาแฝด')+'<div class="finish-line"></div>'+
    [0,1].map(i=>'<div class="lane lane-'+i+'"><div class="runner" id="runner-'+i+'" style="left:'+(finished?'100%':'0%')+'"><img src="twin-'+(i+2)+'.png?v=preem2" alt="'+twins[i]+'กำลังวิ่ง"></div></div>').join('')+
    '<div class="banner" id="race-banner" hidden></div></div>';
}
function track() {
  trackScene();
  card(eyebrow('flag','แข่งวิ่ง'), 'พร้อมออกวิ่ง!',
    '<p class="instruction">มาเชียร์ฝาแฝดวิ่งไปให้ถึงธงกันเถอะ</p>'+
    '<div class="readouts">'+[0,1].map(i=>'<div>'+nameTag(i)+'<b id="race-status-'+i+'">เตรียมตัว</b></div>').join('')+'</div>',
    button('start','เริ่มวิ่ง','flag'));
  $('start').onclick=()=>{
    if(run) return;
    playNotes([523,659,784]);run={elapsed:0,last:performance.now(),greenDone:false};
    $('start').hidden=true;
    $('turn-title').textContent='วิ่งไปด้วยกัน!';
    $('race-status-0').textContent='กำลังวิ่ง'; $('race-status-1').textContent='กำลังวิ่ง';
    $('scene').classList.add('racing'); say('ออกวิ่งแล้ว'); requestAnimationFrame(advanceRace);
  };
}
function advanceRace(now) {
  if(!run) return;
  if(!$('guide').open && !document.hidden) run.elapsed+=(now-run.last)/1000;
  run.last=now;
  const t=run.elapsed;
  const progress=[Math.min(1,t/raceTimes[0]),Math.min(1,t<2?t/6:1/3+(2/3)*(t-2)/(raceTimes[1]-2))];
  progress.forEach((p,i)=>{$('runner-'+i).style.left=(p*100)+'%';});
  if(t>=2 && !run.greenDone) $('race-status-1').textContent='เริ่มเหนื่อย วิ่งช้าลง';
  if(t>=raceTimes[0] && !run.greenDone){
    run.greenDone=true; $('runner-0').classList.add('arrived');$('race-status-0').textContent='ถึงธงแล้ว!';
    $('race-status-1').textContent='อีกนิดเดียว';say('พรีมโบเขียวถึงธงแล้ว มาเชียร์พรีมโบชมพูกัน');playNotes([784]);
  }
  if(t>=raceTimes[1]){
    run=null;$('scene').classList.remove('racing');playNotes([587,740,880]);change('result');return;
  }
  requestAnimationFrame(advanceRace);
}
function result() {
  trackScene(true);
  $('race-banner').hidden=false;$('race-banner').innerHTML=icon('flag')+' ถึงเส้นชัยทั้งคู่แล้ว!';
  card(eyebrow('heart','จบนิทานของฝาแฝด'),'ถึงเส้นชัยทั้งคู่!',
    '<p class="instruction">พรีมโบเขียวมีแรงวิ่งถึงธงก่อน พรีมโบชมพูเหนื่อยจึงค่อย ๆ วิ่งตามมา</p>'+
    '<div class="readouts">'+[0,1].map(i=>'<div>'+nameTag(i)+'<b>'+raceTimes[i].toFixed(1)+' วินาที</b></div>').join('')+'</div>',
    button('again','เล่นใหม่ตั้งแต่วันแรก','repeat')+button('rerun','ดูการวิ่งอีกครั้ง','flag','secondary'));
  $('again').onclick=()=>{game=fresh(game.sound);say('เริ่มวันที่หนึ่ง');save();render();focusTurn();};
  $('rerun').onclick=()=>change('track');
}
function diary() {
  const done=daysDone();
  $('progress-text').innerHTML='เสิร์ฟแล้ว <b>'+done+' / 7</b> วัน';
  $('days').innerHTML=menus.map((_,i)=>{
    const stamped=i<done, current=!stamped && i===game.day;
    return '<li class="'+(stamped?'stamped':current?'today':'later')+'" '+(current?'aria-current="step"':'')+'><div class="day-seal">'+(stamped?'<img src="tomato.svg" alt="ได้ตราแล้ว">':current?icon('sun'):'<span>'+String(i+1).padStart(2,'0')+'</span>')+'</div><span>วันที่ '+(i+1)+'</span></li>';
  }).join('');
}
function soundControl() {
  $('sound').innerHTML=icon(game.sound?'sound':'mute');
  $('sound').setAttribute('aria-pressed',String(game.sound));
  $('sound').setAttribute('aria-label',game.sound?'ปิดเสียง':'เปิดเสียง');
  $('sound').title=game.sound?'ปิดเสียง':'เปิดเสียง';
}
function render() {
  diary();soundControl();
  if(['green','pink','stamp'].includes(game.phase)){kitchen();game.phase==='stamp'?stamp():foodTurn();}
  else if(game.phase==='measure')measurement();
  else if(game.phase==='track')track();
  else result();
}
let keyboardMode=false;
document.addEventListener('keydown',()=>{keyboardMode=true;});
document.addEventListener('pointerdown',()=>{keyboardMode=false;});
document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
$('sound').onclick=()=>{game.sound=!game.sound;save();soundControl();if(game.sound)playNotes([660]);else if(audio)audio.suspend().catch(()=>{});};
$('help').onclick=()=>{$('guide').showModal();};
$('resume').onclick=$('close').onclick=()=>{$('guide').close();};
$('guide').addEventListener('close',()=>{if(run)run.last=performance.now();});
document.addEventListener('visibilitychange',()=>{if(run)run.last=performance.now();});
render();
