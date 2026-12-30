'use strict';
(() => {
  const songs = [
    { title:'ยิ้มขาวใสของโอโจ้', file:'brush.m4a', duration:118.883, id:'brush', lang:'th' },
    { title:'หูพับลงมา', file:'hoopub.m4a', duration:154.671, id:'ojo', lang:'th' },
    { title:'โรงเรียนกระต่ายหลังคาสีส้ม', file:'school.m4a', duration:160.235, id:'school', lang:'th' },
    { title:'Morning Smiles with Ojo', file:'morning.m4a', duration:148.767, id:'morning', lang:'en' },
    { title:'Rabbit School and Ojo', file:'rabbit.m4a', duration:179.879, id:'rabbit', lang:'en' }
  ];
  const $ = id => document.getElementById(id);
  const audio = $('audio'), seek = $('seek');
  const fmt = seconds => {
    const n=Math.max(0,Math.round(seconds)||0);
    return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  };
  const paths = {
    play:'<path d="M6 4.5q0-2 1.9-.97l13 7.5q1.7.97 0 1.94l-13 7.5Q6 21.5 6 19.5z"/>',
    pause:'<rect x="5" y="3" width="5.2" height="18" rx="1.7"/><rect x="13.8" y="3" width="5.2" height="18" rx="1.7"/>',
    next:'<path d="M4 5q0-2 2-1l10.6 7q1.3 1 0 2L6 20q-2 1-2-1z"/><rect x="17" y="3.5" width="3.5" height="17" rx="1.5"/>',
    repeat:'<path d="M3 11V9a4 4 0 0 1 4-4h13l-3-3m3 3-3 3M21 13v2a4 4 0 0 1-4 4H4l3-3m-3 3 3 3"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6"/>'
  };
  paths.previous='<g transform="translate(24 0) scale(-1 1)">'+paths.next+'</g>';
  paths.one=paths.repeat+'<path d="M10.8 10.6 12.4 9v6" stroke-width="1.9"/>';
  const icon = id => {
    const solid = ['play','pause','previous','next'].includes(id);
    return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${solid?'currentColor':'none'}" stroke="${solid?'none':'currentColor'}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${paths[id]}</svg>`;
  };
  function setButton(el,symbol,label){
    el.innerHTML=icon(symbol);
    el.setAttribute('aria-label',label);
    el.title=label;
  }
  let current=0, continuous=true, repeat=0, request=0, busyTimer;
  const storage='preem-music-v1';
  function remember(){
    try { localStorage.setItem(storage,JSON.stringify({current,continuous,repeat})) } catch {}
  }
  try {
    const saved=JSON.parse(localStorage.getItem(storage));
    if(saved && Number.isInteger(saved.current) && songs[saved.current])current=saved.current;
    if(typeof saved?.continuous==='boolean')continuous=saved.continuous;
    if([0,1,2].includes(saved?.repeat))repeat=saved.repeat;
  } catch {}
  $('count').textContent=songs.length+' เพลง';
  $('list').innerHTML=songs.map((song,i)=>`<li>
    <button type="button" class="track" data-i="${i}">
      <span class="art song-${i}" aria-hidden="true"></span>
      <span class="meta"><b lang="${song.lang}">${song.title}</b><span class="details">${song.lang==='en'?'English':'ภาษาไทย'} · <time>${fmt(song.duration)}</time></span></span>
      <span class="mini" aria-hidden="true"></span>
    </button></li>`).join('');
  const rows=[...document.querySelectorAll('.track')];
  const lines=$('lines'), follow=$('follow');
  let cues=[], activeCue=null, following=true;
  function centerCue(){
    if(!activeCue)return;
    const line=activeCue.button;
    const top=line.offsetTop-(lines.clientHeight-line.offsetHeight)/2;
    lines.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  function setFollow(value){
    following=value;
    follow.setAttribute('aria-pressed',String(value));
    if(value)centerCue();
  }
  follow.onclick=()=>setFollow(!following);
  for(const event of ['wheel','touchmove'])lines.addEventListener(event,()=>setFollow(false),{passive:true});
  lines.addEventListener('keydown',event=>{
    if(['ArrowUp','ArrowDown','PageDown','PageUp','Tab'].includes(event.key))setFollow(false);
  });
  function showLyrics(song){
    lines.replaceChildren();
    lines.lang=song.lang;
    activeCue=null;
    const data=typeof songLyrics==='undefined'?[]:songLyrics[song.id]||[];
    $('lyrics').hidden=!data.length;
    cues=data.map(([at,text,section])=>{
      if(!text)return {at};
      if(section){
        const heading=document.createElement('h4');
        heading.textContent=section;
        lines.append(heading);
      }
      const button=document.createElement('button');
      button.type='button';
      button.textContent=text;
      button.onclick=()=>{
        jump(at);
        setFollow(true);
        if(audio.paused)start();
      };
      lines.append(button);
      return {at,button};
    });
    lines.scrollTop=0;
  }
  function syncLyrics(time){
    if(!cues.length)return;
    let next=null;
    for(const cue of cues){
      if(cue.at>time+0.12)break;
      next=cue.button?cue:null;
    }
    if(next===activeCue)return;
    activeCue?.button.removeAttribute('aria-current');
    activeCue=next;
    if(next)next.button.setAttribute('aria-current','true');
    if(following){
      if(time<cues[0].at)lines.scrollTop=0;
      else centerCue();
    }
  }
  function notify(text=''){
    clearTimeout(busyTimer);
    $('notice').hidden=!text;
    $('notice').textContent=text;
  }
  function loading(){
    clearTimeout(busyTimer);
    busyTimer=setTimeout(()=>{if(!audio.paused && audio.readyState<3)notify('กำลังโหลดเพลง…')},900);
  }
  function buttons(){
    const active=!audio.paused&&!audio.ended&&!audio.error;
    setButton($('play'),active?'pause':'play',active?'หยุดชั่วคราว':'เล่นเพลง');
    rows.forEach((row,i)=>{
      const playing=active&&current===i;
      row.setAttribute('aria-current',String(i===current));
      row.setAttribute('aria-label',(playing?'หยุดชั่วคราว ':'เล่น ')+songs[i].title);
      row.querySelector('.mini').innerHTML=icon(playing?'pause':'play');
    });
    if('mediaSession' in navigator)navigator.mediaSession.playbackState=active?'playing':'paused';
  }
  function modes(){
    const label=['','ซ้ำเพลงนี้','ซ้ำทั้งชุด'][repeat];
    $('mode').textContent=label;
    $('continuous').setAttribute('aria-checked',String(continuous));
    setButton($('repeat'),repeat===1?'one':'repeat',['เล่นซ้ำเพลงนี้','เล่นซ้ำทั้งชุด','ปิดเล่นซ้ำ'][repeat]);
    $('repeat').setAttribute('aria-pressed',String(repeat!==0));
    audio.loop=repeat===1;
  }
  function volume(){
    setButton($('sound'),audio.muted?'mute':'sound',audio.muted?'เปิดเสียง':'ปิดเสียง');
    $('sound').setAttribute('aria-pressed',String(audio.muted));
  }
  function position(at=audio.currentTime){
    const duration=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:songs[current].duration;
    const time=Math.max(0,Math.min(at||0,duration));
    $('elapsed').textContent=fmt(time);
    $('total').textContent=fmt(duration);
    seek.max=String(duration);
    seek.value=String(time);
    seek.style.setProperty('--filled',time/duration*100+'%');
    seek.setAttribute('aria-valuetext',fmt(time)+' จาก '+fmt(duration));
    syncLyrics(time);
  }
  function choose(i,autoplay=false){
    ++request;
    audio.pause();
    current=(i+songs.length)%songs.length;
    const song=songs[current];
    $('title').lang=song.lang;
    $('title').textContent=song.title;
    $('picture').className='art song-'+current;
    showLyrics(song);
    audio.src=song.file;
    audio.load();notify();position(0);buttons();remember();
    if('mediaSession' in navigator && window.MediaMetadata){
      navigator.mediaSession.metadata=new MediaMetadata({title:song.title,artist:'บ้านน้องพรีม'});
    }
    if(autoplay)start();
  }
  function failed(){
    notify('โหลดเพลงไม่สำเร็จ แตะปุ่มเล่นเพื่อลองอีกครั้ง');
    buttons();
  }
  async function start(){
    const token=++request;
    notify();
    if(audio.error)audio.load();
    if(audio.ended)audio.currentTime=0;
    try {
      await audio.play();
    } catch(e){
      if(token!==request||e.name==='AbortError')return;
      if(e.name==='NotAllowedError'){notify('แตะปุ่มเล่นเพื่อฟังเพลง');buttons()}
      else failed();
    }
  }
  function pause(){ ++request;audio.pause();notify();buttons() }
  function toggle(){ if(audio.paused||audio.ended||audio.error)start();else pause() }
  function jump(to){
    const duration=Number.isFinite(audio.duration)?audio.duration:songs[current].duration;
    const at=Math.min(duration,Math.max(0,to));
    try{audio.currentTime=at;position(at)}catch{position()}
  }
  rows.forEach((row,i)=>row.onclick=()=>{
    if(i===current)toggle();
    else choose(i,true);
    if(matchMedia('(max-width:745px)').matches && !audio.paused){
      document.querySelector('.player').scrollIntoView({block:'start'});
    }
  });
  setButton($('previous'),'previous','เพลงก่อนหน้า');
  setButton($('next'),'next','เพลงถัดไป');
  $('play').onclick=toggle;
  $('previous').onclick=()=>choose(current-1,true);
  $('next').onclick=()=>choose(current+1,true);
  $('sound').onclick=()=>{audio.muted=!audio.muted;volume()};
  $('repeat').onclick=()=>{
    repeat=(repeat+1)%3;
    if(repeat===2)continuous=true;
    modes();remember();
  };
  $('continuous').onclick=()=>{
    continuous=!continuous;repeat=0;modes();remember();
  };
  seek.oninput=()=>jump(Number(seek.value));
  for(const evt of ['timeupdate','durationchange','loadedmetadata','seeked'])audio.addEventListener(evt,()=>position());
  audio.addEventListener('play',()=>{buttons();loading()});
  audio.addEventListener('playing',()=>{notify();buttons()});
  audio.addEventListener('pause',()=>{clearTimeout(busyTimer);buttons()});
  audio.addEventListener('waiting',loading);
  audio.addEventListener('volumechange',volume);
  audio.addEventListener('error',failed);
  audio.addEventListener('ended',()=>{
    if(repeat===1){jump(0);start()}
    else if(continuous&&(current<songs.length-1||repeat===2))choose(current+1,true);
    else {notify();buttons()}
  });
  if('mediaSession' in navigator){
    const actions={play:start,pause,previoustrack:()=>choose(current-1,true),nexttrack:()=>choose(current+1,true),
      seekto:ev=>jump(ev.seekTime),seekbackward:ev=>jump(audio.currentTime-(ev.seekOffset||10)),
      seekforward:ev=>jump(audio.currentTime+(ev.seekOffset||10))};
    for(const [action,fn] of Object.entries(actions)){
      try { navigator.mediaSession.setActionHandler(action,fn) } catch {}
    }
  }
  const selectedId=new URLSearchParams(location.search).get('song');
  const linkedSong=songs.findIndex(song=>song.id===selectedId);
  volume();modes();choose(linkedSong<0 ? current : linkedSong);
})();
