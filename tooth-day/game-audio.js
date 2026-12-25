'use strict';

// Use one gesture-unlocked audio context on iPad for the loop, chimes and Thai voice.
const gameAudio = (() => {
  const clips = {
    music: ['playroom.wav', 0.29],
    call: ['call.wav', 0.64],
    // Trimmed from colorsCrimsonTears' CC0 recording: https://freesound.org/s/562295/
    brush: ['brush-stroke.wav', 0.87],
    floss: ['floss-pop.wav', 0.80],
    sparkle: ['sparkle.wav', 0.65],
    reward: ['reward.wav', 0.72],
    ouch: ['ouch-th.wav', 0.78]
  };
  const buffers = new Map();
  let context;
  let effectsEnabled = true;
  let musicEnabled = true;
  let quietScene = false;
  let paused = false;
  let musicSource = null;
  let effectSource = null;
  let strokeSource = null;
  let activeTool = null;
  let strokeRequest = 0;
  let musicRequest = 0;
  let musicPending = false;
  let effectRequest = 0;

  function bufferFor(name) {
    if (!buffers.has(name)) {
      const loading = fetch('audio/' + clips[name][0])
        .then(response => {
          if (!response.ok) throw Error('Audio unavailable');
          return response.arrayBuffer();
        })
        .then(bytes => context.decodeAudioData(bytes))
        .catch(error => { buffers.delete(name); throw error; });
      buffers.set(name, loading);
    }
    return buffers.get(name);
  }

  function playBuffer(name, buffer, {loop = false, delay = 0, rate = 1} = {}) {
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.loop = loop;
    source.playbackRate.value = rate;
    gain.gain.value = clips[name][1];
    source.connect(gain);
    gain.connect(context.destination);
    source.onended = () => {
      source.disconnect(); gain.disconnect();
      if (effectSource === source) effectSource = null;
      if (strokeSource === source) { strokeSource = null; activeTool = null; }
    };
    source.start(context.currentTime + delay);
    return source;
  }

  function stopCue() {
    ++effectRequest;
    if (effectSource) { effectSource.stop(); effectSource = null; }
  }

  function stopStroke() {
    ++strokeRequest;
    activeTool = null;
    if (strokeSource) { strokeSource.stop(); strokeSource = null; }
  }

  function stopEffect() {
    stopCue();
    stopStroke();
  }

  function syncMusic() {
    const shouldPlay = musicEnabled && !quietScene && !paused && !document.hidden && context?.state === 'running';
    if (!shouldPlay) {
      ++musicRequest; musicPending = false;
      if (musicSource) { musicSource.stop(); musicSource = null; }
      return;
    }
    if (musicSource || musicPending) return;
    const request = ++musicRequest;
    musicPending = true;
    bufferFor('music').then(buffer => {
      if (request === musicRequest) musicSource = playBuffer('music', buffer, {loop:true});
    }).catch(() => {}).finally(() => {
      if (request === musicRequest) musicPending = false;
    });
  }

  function unlock() {
    if (document.hidden || paused || (!effectsEnabled && !musicEnabled)) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!context) {
        context = new Audio();
        context.onstatechange = syncMusic;
      }
      if (context.state !== 'running') context.resume().catch(() => {});
      syncMusic();
    } catch {}
  }

  function play(name, delay = 0) {
    if (!effectsEnabled || document.hidden || paused) return;
    unlock();
    if (!context) return;
    stopCue();
    const request = effectRequest;
    bufferFor(name).then(buffer => {
      if (request === effectRequest) effectSource = playBuffer(name, buffer, {delay});
    }).catch(() => {});
  }

  function prepareTools() {
    if (!effectsEnabled) return;
    unlock();
    if (context) for (const tool of ['brush', 'floss']) bufferFor(tool).catch(() => {});
  }

  function stroke(tool) {
    if (!effectsEnabled || paused || document.hidden || activeTool === tool) return;
    unlock();
    if (!context) return;
    stopStroke();
    const request = strokeRequest;
    activeTool = tool;
    bufferFor(tool).then(buffer => {
      if (request !== strokeRequest) return;
      const rate = 0.95 + Math.random() * 0.10;
      strokeSource = playBuffer(tool, buffer, {rate});
    }).catch(() => { if (request === strokeRequest) activeTool = null; });
  }

  function configure(effects, music, quiet, pause) {
    if (!effects || pause || quiet !== quietScene) stopEffect();
    effectsEnabled = effects;
    musicEnabled = music;
    quietScene = quiet;
    paused = pause;
    syncMusic();
  }

  function background() {
    stopEffect();
    ++musicRequest; musicPending = false;
    if (musicSource) { musicSource.stop(); musicSource = null; }
    if (context?.state === 'running') context.suspend().catch(() => {});
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) background();
    else if (context) unlock();
  });
  window.addEventListener('pagehide', background);
  window.addEventListener('pageshow', () => { if (context) unlock(); });
  return {unlock, configure, play, stroke, prepareTools, stopStroke, stopEffect};
})();
