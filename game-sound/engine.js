'use strict';
// One Web Audio graph for the game in this tab. The standalone song player
// never loads this script or shares any of these settings.
const gameAudio = (() => {
  const script=document.currentScript, scene=script.dataset.scene;
  const root=new URL('.',script.src);
  const files={
    bed:scene+'.flac', bank:'foley.wav', jump:'../bunny-hop/jump.wav',
    brush:'../tooth-day/audio/brush-stroke.wav',
    floss:'../tooth-day/audio/floss-pop.wav',
    call:'../tooth-day/audio/call.wav',
    ouch:'../tooth-day/audio/ouch-th.wav'
  };
  // Non-overlapping cuts in the foley recording, [offset, length] in seconds.
  const cuts={
    whistle:[0,1.473], rail:[1.523,1.79],
    paper:[3.363,.432], stamp:[3.845,.49],
    land:[4.385,.762], plop:[5.197,.543],
    plate:[5.79,.61], crunch:[6.45,.57],
    step:[7.07,.257], step2:[7.377,.246],
    pop:[7.673,.215], spring:[7.938,.267],
    shimmer:[8.255,1.485], block:[9.79,.339],
    knock:[10.179,.354], key:[10.583,1.407]
  };
  const tuning={train:294,pond:349.23,mail:392,kitchen:261.63,tooth:330}[scene]/392;
  const ctxType=window.AudioContext||window.webkitAudioContext;
  const loading=new Map(), playing=new Set();
  let ctx, score, tone, limiter, bed, offset=0, began=0, pending=false;
  let effects=false, music=false, quiet=false, paused=false, away=false;
  let generation=0,strokeId=0,voiceId=0,strokeNode=null,voiceNode=null;
  let duckTimer, speaking=false, level=1, rate=1, lastHint=-Infinity;
  const allowed=()=>!paused&&!away&&!document.hidden;
  const audible=()=>effects&&allowed();
  const wantScore=()=>music&&!quiet&&allowed();
  // Start the first short cue download on the level screen. A gesture
  // still unlocks playback and only the current game loads a score.
  let firstBank, jumpReady=false;
  function readFile(name){
    return fetch(new URL(files[name],root)).then(res=>{
      if(!res.ok)throw Error('Audio '+res.status);
      return res.arrayBuffer();
    });
  }
  function asset(name){
    if(!loading.has(name)){
      const data=name==='bank'&&firstBank ? firstBank.then(raw=>raw||readFile(name)) : readFile(name);
      if(name==='bank')firstBank=null;
      const ready=data.then(raw=>ctx.decodeAudioData(raw)).catch(err=>{
        loading.delete(name);
        console.warn('Game audio unavailable',name,err.message);
        return null;
      });
      loading.set(name,ready);
    }
    return loading.get(name);
  }
  function mix(){
    if(!ctx)return;
    const gain=score.gain,t=ctx.currentTime;
    gain.cancelScheduledValues(t);
    const target=wantScore() ? .25*level*(speaking ? .29 : 1) : 0;
    gain.setTargetAtTime(target,t,speaking ? .04 : .16);
  }
  function duck(value){
    clearTimeout(duckTimer);
    speaking=value;mix();
    if(value)duckTimer=setTimeout(()=>duck(false),9500);
  }
  function fade(node){
    if(!node)return;
    const t=ctx.currentTime;
    node.volume.gain.cancelScheduledValues(t);
    node.volume.gain.setTargetAtTime(0,t,.008);
    node.stop(t+.045);
  }
  function stopStroke(){
    strokeId++;fade(strokeNode);strokeNode=null;
  }
  function stopEffect(){
    generation++;strokeId++;voiceId++;
    playing.forEach(fade);
    playing.clear();strokeNode=voiceNode=null;duck(false);
  }
  function sync(){
    if(!ctx)return;
    mix();
    if(!wantScore()){
      if(bed){
        offset=(offset+(ctx.currentTime-began)*rate)%bed.buffer.duration;
        fade(bed);bed=null;
      }
      return;
    }
    if(bed||pending||ctx.state!=='running')return;
    pending=true;
    asset('bed').then(buffer=>{
      pending=false;
      if(!buffer||!wantScore()||ctx.state!=='running'||bed)return;
      const src=ctx.createBufferSource();
      src.buffer=buffer;src.loop=true;src.playbackRate.value=rate;
      src.volume=ctx.createGain();src.volume.gain.value=0;
      src.connect(src.volume).connect(tone);
      src.onended=()=>{src.disconnect();src.volume.disconnect()};
      began=ctx.currentTime;
      src.volume.gain.setTargetAtTime(1,began,.17);
      src.start(began,offset);bed=src;
    });
  }
  function unlock(){
    if(!ctxType||!allowed()||(!effects&&!wantScore()))return;
    try{
      if(!ctx){
        ctx=new ctxType();
        score=ctx.createGain();score.gain.value=0;
        tone=ctx.createBiquadFilter();tone.type='lowpass';tone.frequency.value=11000;tone.Q.value=-3;
        limiter=ctx.createDynamicsCompressor();
        limiter.threshold.value=-10;limiter.knee.value=8;limiter.ratio.value=5;
        limiter.attack.value=.004;limiter.release.value=.18;
        tone.connect(score).connect(limiter).connect(ctx.destination);
        ctx.onstatechange=sync;
        setScene(currentScene);
      }
      if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
      if(effects)asset('bank');
      // Decode during the red light. A late download must never call "Jump" on red.
      if(effects&&scene==='pond'&&!loading.has('jump')){
        asset('jump').then(buffer=>{jumpReady=!!buffer});
      }
      sync();
    }catch{}
  }
  // Keep the playhead while adjusting pace and tone for each scene.
  let currentScene='normal';
  function setScene(name){
    currentScene=name;
    const night=name==='evening'||name==='end'||name==='helped';
    level=night ? .56 : ({show:.59,clean:.76,race:1.14}[name]||1);
    const speed=name==='race'?1.12:night ? 0.89:1;
    if(ctx){
      const t=ctx.currentTime;
      tone.frequency.setTargetAtTime(night?1350:11000,t,.18);
      if(bed&&speed!==rate){
        offset=(offset+(t-began)*rate)%bed.buffer.duration;began=t;
        bed.playbackRate.setTargetAtTime(speed,t,.12);
      }
    }
    rate=speed;mix();
  }
  function configure(fx,bgm,silentScene=false,dialog=false){
    if(!fx||dialog||silentScene!==quiet)stopEffect();
    if(fx&&ctxType&&!ctx&&!firstBank)firstBank=readFile('bank').catch(()=>null);
    effects=fx;music=bgm;quiet=silentScene;paused=dialog;
    sync();
  }
  function pause(value){
    paused=value;
    if(value)stopEffect();
    sync();
  }
  // Stale decodes must not sound after a scene change, pause or mute.
  function hit(id,vol=1,delay=0,speed=1,pan=0,group='fx'){
    if(!audible()||!ctx)return;
    const version=generation, stroke=strokeId, voice=voiceId;
    const bank=cuts[id]?'bank':id;
    const due=ctx.currentTime+delay;
    asset(bank).then(buf=>{
      if(!buf||!audible()||version!==generation||
        (group==='tool'&&stroke!==strokeId)||(group==='voice'&&voice!==voiceId))return;
      if(ctx.currentTime-due>.45&&group==='fx')return;
      const src=ctx.createBufferSource(), gain=ctx.createGain();
      src.buffer=buf;src.playbackRate.value=speed;
      src.volume=gain;gain.gain.value=vol;
      src.connect(gain);
      let panner=null;
      if(pan&&ctx.createStereoPanner){
        panner=ctx.createStereoPanner();panner.pan.value=pan;
        gain.connect(panner).connect(limiter);
      }else gain.connect(limiter);
      if(group==='tool')strokeNode=src;
      if(group==='voice'){voiceNode=src;duck(true)}
      playing.add(src);
      src.onended=()=>{
        playing.delete(src);
        if(strokeNode===src)strokeNode=null;
        if(voiceNode===src){voiceNode=null;duck(false)}
        src.disconnect();gain.disconnect();panner?.disconnect();
      };
      const [from,duration]=cuts[id]||[0,buf.duration];
      src.start(Math.max(ctx.currentTime,due),from,duration);
    });
  }
  function key(ratio,at=0,volume=.46,pan=0){
    hit('key',volume,at,tuning*ratio,pan);
  }
  function reward(at){
    key(1,at,.49,-.14);key(1.25,at+.12,.46);key(1.5,at+.24,.47,.14);
    key(2,at+.45,.42);hit('shimmer',.38,at+.45);
  }
  function play(event,arg=0){
    if(!audible())return;
    unlock();if(!ctx)return;
    const variety=()=>.96+Math.random()*.08;
    switch(event){
      case 'tap':hit('block',.56,0,variety());break;
      case 'try':
        if(ctx.currentTime-lastHint<.48)break;
        lastHint=ctx.currentTime;
        hit('knock',.51,0,1.07);hit('knock',.38,.12,.87);break;
      // Each train friend has its own note, identical on reveal and recall.
      case 'seat':key([2,1.5,1.25,1][arg],0,.49);break;
      case 'depart':
        hit('rail',.54,.09,1.53,-.14);
        if(arg)hit('whistle',.24,.02,1.08,.14);
        else key(2,.17,.45);
        break;
      case 'ready':
        if(!jumpReady)return false;
        voiceId++;fade(voiceNode);hit('jump',.77,0,1,0,'voice');
        return true;
      case 'hop':hit('spring',.52,0,variety());hit('land',.65,.48,variety(),.16);break;
      case 'splash':
        hit('spring',.38,0,.83);
        hit('land',.83,.40,.81);
        hit('plop',.49,.62,.85,-.14);
        hit('plop',.32,.82,1.16,.16);
        break;
      case 'letter':hit('paper',.56,0,variety(),-.12);break;
      case 'switch':key(1.25,.06,.4,-.2);key(1.5,.21,.43,.2);break;
      case 'post':
        hit('paper',.54,0,1.27,arg ? 0.24:-.24);
        hit('stamp',.8,.28,1.06,arg ? 0.33:-.33);key(1.5,.54,.43);break;
      case 'food':
        hit(['pop','crunch','block'][Math.floor(arg/3)],.66,0,variety());
        key([1,1.25,1.5][Math.floor(arg/3)],.06,.39);break;
      case 'remove':hit('pop',.53,0,.74);break;
      case 'serve':hit('plate',.65,0,variety(),arg ? 0.2:-.2);key(1.5,.14,.43);
        if(arg){hit('stamp',.68,.25);key(2,.47,.4);hit('shimmer',.25,.49)}break;
      case 'page':hit('paper',.68);break;
      case 'measure':key(1);key(1.25,.09);key(1.5,.18);hit('block',.47,.29);break;
      case 'start':hit('spring',.57);key(2,.11,.45);break;
      case 'foot':hit(arg%2?'step':'step2',.42,0,variety()*1.18,arg%2 ? 0.21:-.21);break;
      case 'flag':key(2);hit('shimmer',.27);break;
      case 'call':hit('call',.53);break;
      case 'ouch':voiceId++;fade(voiceNode);hit('ouch',.65,0,1,0,'voice');break;
      case 'sparkle':hit('plop',.49,arg,1.32);key(2,arg+.05,.45);break;
      case 'reward':reward(arg);break;
      case 'night':hit('shimmer',.25,.02,.7);break;
      case 'brush':hit('block',.54);break;
      case 'floss':hit('pop',.58,0,1.1);break;
    }
  }
  function prepareTools(){
    if(!audible())return;
    unlock();if(ctx){asset('brush');asset('floss')}
  }
  function stroke(tool){
    if(!audible()||strokeNode)return;
    unlock();if(!ctx)return;
    strokeId++;
    hit(tool,tool==='brush' ? 0.61:.56,0,.93+Math.random()*.14,0,'tool');
  }
  function background(){
    away=true;stopEffect();sync();
    // Finish the short release before suspending to avoid a stale tail on return.
    setTimeout(()=>{
      if(away&&ctx?.state==='running')ctx.suspend().catch(()=>{});
    },65);
  }
  function foreground(){
    away=false;
    if(ctx)unlock();
  }
  document.addEventListener('visibilitychange',()=>document.hidden?background():foreground());
  window.addEventListener('pagehide',background);
  window.addEventListener('pageshow',foreground);
  function musicButton(button,on){
    button.title=(on?'ปิด':'เปิด')+'เพลงคลอ';
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(on));
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17V6l11-3v12M9 10l11-3"/><ellipse cx="6" cy="18" rx="3" ry="2.6" fill="currentColor"/><ellipse cx="17" cy="16" rx="3" ry="2.6" fill="currentColor"/>'+(on?'':'<path d="M3 3l18 18" stroke="white" stroke-width="5"/><path d="M3 3l18 18"/>')+'</svg>';
  }
  return {unlock,configure,play,stroke,prepareTools,stopStroke,stopEffect,pause,duck,setScene,musicButton};
})();
