'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const game=document.body.className;
  const info={
    train:{
      goal:'จำลำดับเพื่อน ๆ แล้วพากลับไปนั่งตู้เดิม',
      skill:'ฝึกจำลำดับ',
      steps:['มองเพื่อนในรถไฟจากซ้ายไปขวา','พอเพื่อนซ่อนตัว ให้แตะรูปสัตว์ตามลำดับ เริ่มที่ตู้ที่มีลูกศร','ถ้าจำไม่ได้ แตะ “ดูอีกครั้ง” ได้เสมอ'],
      parent:'ชวนลูกพูดชื่อเพื่อนตามลำดับก่อนซ่อน แล้วค่อย ๆ ให้ลูกจำเอง',
      levels:['จำทีละ 2–3 ตัว','จำทีละ 3–4 ตัว'],
      finish:'เพื่อน ๆ ขึ้นรถไฟครบแล้ว!'
    },
    pond:{
      goal:'รอไฟเขียวแล้วพากระต่ายกระโดดไปหาแคร์รอต',
      skill:'ฝึกหยุดรอ',
      steps:['เห็นไฟแดงรูปมือ ให้วางนิ้วรอก่อน','พอไฟเขียวรูปเครื่องหมายถูก แตะ “กระโดด” เพื่อข้ามไปทีละใบบัว','ถ้ากระโดดตอนไฟแดง กระต่ายจะตกน้ำแล้วกลับมาใบบัวเดิม ดาวยังอยู่ครบ รอไฟเขียวแล้วลองใหม่นะ'],
      parent:'ลองเล่นต่อกันนอกจอ ผลัดกันเป็นคนให้สัญญาณไฟแดงและไฟเขียว',
      levels:['ไฟเขียวรอจนกว่าจะแตะ','ไฟเขียวสั้นลง ต้องดูให้ทัน'],
      finish:'กระต่ายถึงแคร์รอตแล้ว!'
    },
    mail:{
      goal:'ส่งจดหมายให้ถูกตู้ บางครั้งดูสี บางครั้งดูรูป',
      skill:'ฝึกสลับกติกา',
      steps:['เห็นจานสี ให้ดูสีของซองแล้วแตะตู้สีเดียวกัน','เห็นดาวกับหัวใจ ให้ดูรูปบนซองแล้วแตะตู้ที่มีรูปเดียวกัน','ดูกติกาเหนือซองทุกครั้ง เพราะกติกาจะเปลี่ยนไป'],
      parent:'ก่อนส่งซองถัดไป ลองถามลูกว่า “คราวนี้เราดูสีหรือดูรูปนะ?”',
      levels:['สลับกติกาทุก 2 ซอง','เปลี่ยนกติกาบ่อยขึ้น'],
      finish:'ส่งจดหมายครบทุกฉบับแล้ว'
    }
  }[game];
  const key='preem-ef-'+game+'-v1';
  const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
  function put(k,value){try{if(value===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(value))}catch{}}
  const previous=read(key);
  let state=rules.valid(game,previous)?previous:null;
  let hard=state?.hard??false,phase='intro',sound=read('preem-ef-audio')!==false;
  let music=read('preem-ef-music')??sound;
  let picked=0,misses=0,task=null,currentSpeech='';
  const board=$('board'),support=$('support'),guide=$('guide');
  const {icon,animalNames}=art;
  const active=()=>!document.hidden&&!guide.open;
  function stopTimer(){if(task)clearTimeout(task.id);task=null}
  function runTimer(){
    if(!task||task.running||!active())return;
    if(phase==='splash')$('scene').classList.remove('paused');
    task.running=true;
    task.started=performance.now();
    task.id=setTimeout(()=>{
      const ready=task;
      task=null;
      ready.fn();
    },task.ms);
  }
  function delay(ms,fn){
    stopTimer();
    task={ms,fn,running:false};runTimer();
  }
  function pause(){
    if(phase==='splash')$('scene').classList.add('paused');
    if(task?.running){
      clearTimeout(task.id);
      task.ms=Math.max(0,task.ms-(performance.now()-task.started));
      task.running=false;
    }
    silence();
  }
  const play=gameAudio.play;
  let speechToken=0;
  const synth=window.speechSynthesis;
  function thaiVoice(){return synth?.getVoices().find(v=>/^th(?:-|_|$)/i.test(v.lang))}
  function silence(){
    ++speechToken;
    gameAudio.stopEffect();
    synth?.cancel();
  }
  function speak(text){
    if(!sound||!active()||!text)return;
    const jump=game==='pond'&&text==='Jump';
    if(jump){
      silence();
      if(play('ready'))return;
    }
    // If the clip is still loading, ask the device to say just the English word.
    const voice=jump?synth?.getVoices().find(v=>/^en(?:-|_|$)/i.test(v.lang)):thaiVoice();
    if(!synth||(!jump&&!voice))return;
    const token=++speechToken;
    if(!jump)synth.cancel();
    const line=new SpeechSynthesisUtterance(text);
    if(voice)line.voice=voice;
    line.lang=jump?(voice?.lang||'en-US'):'th-TH';line.rate=.92;line.volume=.9;
    const done=()=>{if(token===speechToken)gameAudio.duck(false)};
    line.onend=line.onerror=done;
    gameAudio.duck(true);
    try{synth.speak(line)}catch{done()}
  }
  function updateListen(){
    if($('listen'))$('listen').hidden=!sound||(currentSpeech!=='Jump'&&!thaiVoice());
  }
  function say(text,voice=false,detail=''){
    // Some Thai voices pronounce an exclamation mark as a separate English word.
    currentSpeech=(typeof voice==='string'?voice:text).replace(/[!！]+\s*/g,' ').trim();
    $('announce').lang=currentSpeech==='Jump'?'en':'th';
    $('announce').textContent=detail?currentSpeech+' '+detail:currentSpeech;
    updateListen();
    if(voice)speak(currentSpeech);
  }
  function updateSound(){
    $('sound').innerHTML=icon(sound?'voice':'quiet');
    $('sound').setAttribute('aria-pressed',String(sound));
    $('sound').title=(sound?'ปิด':'เปิด')+'เสียงพูดและเอฟเฟกต์';
    $('sound').setAttribute('aria-label',$('sound').title);
    gameAudio.musicButton($('music'),music);
    gameAudio.configure(sound,music,false,guide.open);
    updateListen();
  }
  const btn=(id,title,cls='primary',symbol='')=>`<button type="button" id="${id}" class="${cls}">${symbol?icon(symbol):''}${title}</button>`;
  function progress(){
    const el=$('stars');
    el.hidden=false;
    el.innerHTML=Array.from({length:rules.count},(_,i)=>`<span class="${i<state.round?'earned':''}">${art.star(i<state.round)}</span>`).join('')+
      `<b>${state.round} / ${rules.count}</b>`;
    el.setAttribute('aria-label',`ได้ ${state.round} ดาว จาก ${rules.count} ดาว`);
    el.setAttribute('role','img');
  }
  function tools(){
    support.innerHTML=`${btn('levels','เลือกระดับ','minor','reset')}${btn('listen','ฟังอีกครั้ง','minor','hear')}`;
    $('levels').onclick=()=>{pause();startScreen()};
    $('listen').onclick=()=>speak(currentSpeech);
    updateSound();
  }
  function startScreen(){
    gameAudio.setScene('normal');stopTimer();phase='intro';currentSpeech=info.goal;support.innerHTML='';$('stars').hidden=true;
    const canContinue=state&&state.hard===hard&&state.round>0&&state.round<rules.count;
    board.innerHTML=`<div class="poster" aria-hidden="true"></div>
      <div class="intro">
        <p class="skill">${info.skill}</p><h2>${info.goal}</h2>
        <div class="levels" role="group" aria-label="เลือกระดับ">
          <button id="easy" type="button" aria-pressed="${!hard}">ง่าย</button>
          <button id="hard" type="button" aria-pressed="${hard}">ท้าทาย</button>
        </div>
        <p class="level-text">${info.levels[Number(hard)]}</p>
        <div class="controls">${btn('start',canContinue?`เล่นต่อ · ${state.round}/6`:'เริ่มเล่น','primary','play')}
        ${canContinue?btn('again','เริ่มใหม่','minor','reset'):''}</div>
      </div>`;
    $('easy').onclick=()=>{hard=false;startScreen();$('easy').focus({preventScroll:true})};
    $('hard').onclick=()=>{hard=true;startScreen();$('hard').focus({preventScroll:true})};
    $('start').onclick=()=>begin(!!canContinue);
    if($('again'))$('again').onclick=()=>begin(false);
  }
  function begin(resume){
    if(!resume)state={hard,deck:rules.make(game,hard),round:0};
    silence();put(key,state);tools();gameAudio.unlock();round();
  }
  function round(){
    stopTimer();misses=0;picked=0;progress();
    if(game==='train')showSeats();
    if(game==='pond')redLight();
    if(game==='mail')deliver();
  }
  function win(){
    stopTimer();phase='won';state.round++;progress();
    put(key,state.round<rules.count?state:null);
    const final=state.round===rules.count;
    if(game==='train')play('depart',final||state.round===1);
    if(game==='pond')play('hop');
    if(final)play('reward',game==='train'?.73:.53);
    if(state.round===rules.count){support.innerHTML='';delay(1120,finish);}
    else if(game==='train')delay(1300,round);
    else delay(game==='pond'?740:1250,round);
  }
  function finish(){
    phase='end';support.innerHTML='';
    board.innerHTML=`<div class="poster" aria-hidden="true"></div>
    <div class="intro"><p class="skill">เก็บดาวครบ 6 ดวง</p><h2>${info.finish}</h2>
    <div class="controls">${btn('replay','เล่นอีกครั้ง','primary','reset')}${btn('change',hard?'เล่นระดับง่าย':'ลองระดับท้าทาย','minor')}</div>
    <a class="choose" href="../">เลือกเกมอื่น</a></div>`;
    state=null;
    $('replay').onclick=()=>begin(false);
    $('change').onclick=()=>{hard=!hard;begin(false)};
    say(info.finish,true);
    $('replay').focus({preventScroll:true});
  }
  function note(msg,voice=false,detail=''){
    $('cue').textContent=msg;say(msg,voice,detail);
  }
  // The same four choices stay in place as the child fills each carriage.
  function showSeats(){
    gameAudio.setScene('show');stopTimer();phase='show';picked=0;misses=0;
    const list=state.deck[state.round];
    board.innerHTML=`<div class="scene" id="scene"></div>
      <div class="panel"><h2 id="cue"></h2><div class="animals">${animalNames.map((name,i)=>`<button type="button" id="friend${i}" disabled>${art.face(i)}<strong>${name}</strong></button>`).join('')}</div>
      <div class="controls">${btn('repeat','ดูอีกครั้ง','minor','eye')}</div></div>`;
    $('repeat').disabled=true;
    $('repeat').onclick=showSeats;
    for(let i=0;i<4;i++)$('friend'+i).onclick=()=>guess(i);
    const listWords=list.map(i=>animalNames[i]).join(' แล้วก็ ');
    $('scene').setAttribute('role','img');
    $('scene').setAttribute('aria-label',listWords);
    note('จำเพื่อนจากซ้ายไปขวานะ');
    const display=i=>{
      $('scene').innerHTML=scenes.train(list,i,false);
      play('seat',list[i]);
      if(i===0)say(listWords,true);
      if(i+1<list.length)delay(hard?970:1250,()=>display(i+1));
      else delay(hard?1450:1900,()=>{
        phase='guess';gameAudio.setScene('normal');
        $('repeat').disabled=false;
        for(let j=0;j<4;j++)$('friend'+j).disabled=false;
        askSeat();
      });
    };
    display(0);
  }
  function askSeat(){
    const seats=state.deck[state.round].map((n,i)=>i<picked?n:null);
    $('scene').innerHTML=scenes.train(seats,picked,false);
    $('scene').setAttribute('aria-label',`ตู้ที่ ${picked+1} ยังว่างอยู่`);
    note(`ใครนั่งตู้ที่ ${picked+1} นะ?`,picked===0);
  }
  function guess(id){
    if(phase!=='guess')return;
    const list=state.deck[state.round],button=$('friend'+id);
    if(id!==list[picked]){
      play('try');misses++;button.classList.add('wiggle');
      button.onanimationend=()=>button.classList.remove('wiggle');
      if(misses>=2)$('friend'+list[picked]).classList.add('hint');
      note(misses>=2?'ลองแตะเพื่อนในกรอบสีทอง':'ลองใหม่ หรือแตะดูอีกครั้ง');
      return;
    }
    button.classList.remove('hint');
    button.disabled=true;button.classList.add('used');
    picked++;misses=0;
    play('seat',id);
    if(picked<list.length){askSeat();return}
    $('repeat').disabled=true;
    for(let j=0;j<4;j++)$('friend'+j).disabled=true;
    $('scene').innerHTML=scenes.train(list,-1,true);
    $('scene').setAttribute('aria-label','เพื่อนขึ้นรถครบแล้ว');
    note('ครบแล้ว รถไฟออกได้!');
    win();
  }
  function redLight(){
    phase='wait';
    board.innerHTML=`<div class="scene" id="scene">${scenes.pond(state.round)}</div>
    <div class="panel">
      <div class="signal" id="signal" role="img" aria-label="ไฟแดง หยุดรอ">
        <div class="lamp red">${icon('stop')}</div><div class="lamp green">${icon('ok')}</div>
      </div>
      <h2 id="cue"></h2><div class="controls">${btn('jump','กระโดด','primary')}</div>
    </div>`;
    const jump=$('jump');
    let beganOnRed=false;
    jump.onpointerdown=()=>{beganOnRed=phase==='wait'};
    jump.onpointercancel=()=>{beganOnRed=false};
    jump.onkeydown=e=>{
      if(e.key!==' '&&e.key!=='Enter')return;
      if(e.repeat){e.preventDefault();return}
      beganOnRed=phase==='wait';
    };
    jump.onclick=()=>{
      if(!active()||(phase!=='wait'&&phase!=='go'))return;
      if(phase==='wait'||beganOnRed){
        beganOnRed=false;
        misses++;
        splash();
        return;
      }
      jump.disabled=true;
      $('scene').innerHTML=scenes.pond(state.round+1,true);
      note('ฮึบ! ข้ามมาอีกใบแล้ว');
      win();
    };
    wait('ไฟแดง หยุดรอก่อน',state.deck[state.round]);
  }
  function showRed(){
    $('signal').classList.remove('go');
    $('signal').setAttribute('aria-label','ไฟแดง หยุดรอ');
    $('jump').classList.remove('ready');
  }
  function splash(){
    const scene=$('scene'),jump=$('jump'),duration=1800;
    phase='splash';
    showRed();
    // Keep keyboard focus, but ignore further taps until the rabbit is back.
    jump.setAttribute('aria-disabled','true');
    scene.style.setProperty('--splash-time',duration+'ms');
    scene.innerHTML=scenes.pond(state.round,'splash');
    silence();
    play('splash');
    note('จ๋อม! กระต่ายตกน้ำ');
    // Replace the pending light change. The round and its saved stars stay put.
    delay(duration,()=>{
      scene.innerHTML=scenes.pond(state.round);
      jump.removeAttribute('aria-disabled');
      wait('รอไฟเขียวแล้วลองใหม่นะ',Math.min(2250,state.deck[state.round]));
    });
  }
  function wait(label,ms){
    phase='wait';
    showRed();
    if(misses===0)play('tap');
    note(label,misses===0);
    delay(ms,()=>{
      phase='go';
      $('signal').classList.add('go');
      $('signal').setAttribute('aria-label','ไฟเขียว กระโดดได้');
      $('jump').classList.add('ready');
      note('ไฟเขียว กระโดดเลย','Jump');
      if(hard)delay(misses>=2?4200:2900,()=>{
        silence();misses++;wait('รอไฟเขียวรอบใหม่นะ',1700);
      });
    });
  }
  function deliver(){
    phase='mail';
    const i=state.round,card=state.deck[i];
    const changed=i>0&&card.rule!==state.deck[i-1].rule;
    const names=['ตู้แดงรูปดาว','ตู้ฟ้ารูปหัวใจ'];
    const envelope=`ซองสี${card.color?'ฟ้า':'แดง'} รูป${card.stamp?'หัวใจ':'ดาว'}`;
    const rule=card.rule?'ดูรูป':'ดูสี';
    const instruction=card.rule?'หารูปที่เหมือนกัน':'หาตู้สีเดียวกับซอง';
    board.innerHTML=`<div class="post">
      <div class="rule ${changed?'switch':''}">${card.rule?art.shapes:art.palette}<b>${rule}</b></div>
      <div class="envelope" id="letter" role="img" aria-label="${envelope}">${art.letter(card.color,card.stamp)}</div>
      <div class="boxes">${names.map((name,n)=>`<button type="button" aria-label="${name}" id="box${n}">${art.mailbox(n)}</button>`).join('')}</div>
    </div><div class="panel"><h2 id="cue"></h2><p class="detail">${instruction}</p></div>`;
    for(let n=0;n<2;n++)$('box'+n).onclick=()=>post(n);
    const call=changed?`เปลี่ยนแล้ว คราวนี้${rule}`:`คราวนี้${rule}นะ`;
    play('letter');if(changed)play('switch');
    note(call,true,envelope);
  }
  function post(n){
    if(phase!=='mail')return;
    const card=state.deck[state.round],answer=rules.answer(card);
    const box=$('box'+n);
    if(n!==answer){
      misses++;
      play('try');box.classList.add('wiggle');box.onanimationend=()=>box.classList.remove('wiggle');
      if(misses>=2)$('box'+answer).classList.add('hint');
      note(card.rule?'ลองดูรูปบนซองอีกที':'ลองดูสีของซองอีกที',true);
      return;
    }
    $('box0').disabled=true;$('box1').disabled=true;
    $('letter').classList.add(n?'right':'left');box.classList.add('received');
    play('post',n);note('ส่งถูกตู้แล้ว');
    win();
  }
  $('instructions').innerHTML=info.steps.map(s=>`<li>${s}</li>`).join('');
  $('parent').innerHTML='<strong>ชวนเล่นต่อ</strong> '+info.parent;
  $('help').innerHTML=icon('help')+'<span>วิธีเล่น</span>';
  $('close').innerHTML=icon('close');
  $('help').onclick=()=>{pause();gameAudio.pause(true);guide.showModal()};
  $('resume').onclick=$('close').onclick=()=>guide.close();
  guide.addEventListener('close',()=>{gameAudio.pause(false);runTimer()});
  $('music').onclick=()=>{
    music=!music;put('preem-ef-music',music);updateSound();gameAudio.unlock();
  };
  $('sound').onclick=()=>{
    sound=!sound;put('preem-ef-audio',sound);put('preem-ef-music',music);updateSound();
    if(sound){gameAudio.unlock();play('tap');speak(currentSpeech||info.goal)}
    else silence();
  };
  synth?.addEventListener?.('voiceschanged',updateSound);
  document.addEventListener('visibilitychange',()=>document.hidden?pause():runTimer());
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',runTimer);
  updateSound();startScreen();
})();
