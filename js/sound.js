/*
  StillBekoming sound: the talking voice, sound effects and background music.
  Everything is generated on the device (Web Audio + built-in speech), so it
  works offline and needs no sound files.
*/
(function () {
  const meta = () => window.Store.meta();

  // ---------- voice ----------
  const BAD = /zira|david|mark|fred|albert|bad news|bahh|bells|boing|bubbles|cellos|whisper|zarvox|trinoids|organ|hysterical|jester|superstar|wobble|grandma|grandpa|rocko|shelley|sandy|eddy|flo|reed|junior|ralph|kathy|good news/i;
  function rank(v) {
    if (!/^en/i.test(v.lang)) return -999;
    const n = v.name;
    let s = 0;
    if (/natural/i.test(n)) s += 60;
    if (/neural|online|premium|enhanced/i.test(n)) s += 40;
    if (/google/i.test(n)) s += 25;
    if (/\b(ana|jenny|aria|ava|samantha|allison|emma|michelle|libby|sonia|natasha|zoe|nicky|karen|moira|tessa)\b/i.test(n)) s += 15;
    if (/en[-_]US/i.test(v.lang)) s += 8;
    if (BAD.test(n)) s -= 50;
    return s;
  }
  function voices() {
    if (!("speechSynthesis" in window)) return [];
    return speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)).sort((a, b) => rank(b) - rank(a));
  }
  function currentVoice() {
    const list = voices();
    const chosen = meta().voiceName && list.find((v) => v.name === meta().voiceName);
    return chosen || list[0] || null;
  }
  if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => document.dispatchEvent(new Event("sb-voices"));

  // Best voice for another language, or null if this device has none.
  function voiceFor(lang) {
    if (!("speechSynthesis" in window) || !lang) return null;
    const base = lang.toLowerCase().split("-")[0];
    const list = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(lang.toLowerCase()) || v.lang.toLowerCase().split(/[-_]/)[0] === base);
    const score = (v) => (/natural|neural|online|premium|enhanced/i.test(v.name) ? 40 : 0) + (/google/i.test(v.name) ? 20 : 0) + (v.lang.toLowerCase().replace("_", "-") === lang.toLowerCase() ? 5 : 0);
    return list.sort((a, b) => score(b) - score(a))[0] || null;
  }

  // Play a saved recording (a data: URL). Resolves when it finishes.
  let currentAudio = null;
  function playClip(dataUrl, bubbleText) {
    return new Promise((resolve) => {
      if (currentAudio) { currentAudio.pause(); currentAudio = null; }
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      speakHooks.start(bubbleText || "");
      duck(true);
      const a = new Audio(dataUrl);
      currentAudio = a;
      let done = false;
      const finish = () => { if (done) return; done = true; duck(false); speakHooks.end(); resolve(); };
      a.onended = finish; a.onerror = finish;
      a.play().catch(finish);
      setTimeout(finish, 8000);
    });
  }

  // ---------- natural voice clips ----------
  // tools/make-voice.ps1 turns every line in voice/lines.json into an mp3
  // once, using OpenAI's voices. The app then plays those files, offline,
  // with no AI involved. Anything without a clip falls back to the device voice.
  const norm = (t) => String(t).toLowerCase().replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
  function lineId(key) { let h = 0x811c9dc5; const s = norm(key); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0"); }
  let clipIndex = new Set();
  fetch("voice/index.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : [])).then((ids) => { clipIndex = new Set(ids); }).catch(() => {});
  function clipFor(key) { if (meta().naturalVoice === false) return null; const id = lineId(key); return clipIndex.has(id) ? "voice/" + id + ".mp3" : null; }
  function noteMissing(key, text) {
    try {
      const m = JSON.parse(localStorage.getItem("sb-voice-missing") || "{}");
      const k = norm(key); if (m[k]) return;
      m[k] = text; localStorage.setItem("sb-voice-missing", JSON.stringify(m));
    } catch (e) {}
  }

  let speakHooks = { start: () => {}, end: () => {} };
  function say(text, opts) {
    opts = opts || {};
    if (!text) return Promise.resolve();
    if (meta().voice !== false && !opts.voice) {
      const clip = clipFor(opts.clip || text);
      if (clip) return playClip(clip, opts.bubble || text);
      noteMissing(opts.clip || text, text);
    }
    speakHooks.start(opts.bubble || text);
    if (meta().voice === false || !("speechSynthesis" in window)) {
      return new Promise((r) => setTimeout(() => { speakHooks.end(); r(); }, Math.min(2500, 400 + text.length * 45)));
    }
    return new Promise((resolve) => {
      let finished = false;
      const finish = () => { if (finished) return; finished = true; duck(false); speakHooks.end(); resolve(); };
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = opts.voice || currentVoice();
      if (v) { u.voice = v; u.lang = v.lang; }
      u.rate = (opts.rate || 1) * (meta().voiceRate || 0.92);
      u.pitch = opts.pitch || 1.05;
      u.onend = finish; u.onerror = finish;
      duck(true);
      speechSynthesis.speak(u);
      setTimeout(finish, 1500 + text.length * 120);
    });
  }
  function stopTalking() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
    speakHooks.end();
  }

  // ---------- audio engine ----------
  let ctx = null, master = null, musicBus = null;
  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.gain.value = 0.16; musicBus.connect(master);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  // Browsers only allow sound after a tap, so wake the audio on the first one.
  ["pointerdown", "keydown"].forEach((ev) => window.addEventListener(ev, () => audio(), { once: true, capture: true }));

  function tone(freq, start, dur, type, vol, dest, slideTo) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + (start || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function bell(freq, start, vol, dest) {
    tone(freq, start, 1.1, "sine", vol || 0.25, dest);
    tone(freq * 2.01, start, 0.6, "sine", (vol || 0.25) * 0.35, dest);
    tone(freq * 3.02, start, 0.3, "triangle", (vol || 0.25) * 0.12, dest);
  }
  function noise(start, dur, vol, from, to) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + (start || 0);
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
  }
  const N = (semi) => 523.25 * Math.pow(2, semi / 12); // semitones from C5
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const on = () => meta().sounds !== false;

  const sfx = {
    tap() { if (on()) tone(N(7), 0, 0.12, "sine", 0.18, null, N(12)); },
    pop() { if (on()) { tone(N(0), 0, 0.09, "triangle", 0.2, null, N(12)); } },
    right() { if (!on()) return; [0, 4, 7, 12].forEach((s, i) => bell(N(s), i * 0.07, 0.2)); noise(0.25, 0.35, 0.05, 6000, 12000); },
    wrong() { if (on()) { tone(N(-5), 0, 0.18, "sine", 0.22, null, N(-9)); tone(N(-9), 0.16, 0.25, "sine", 0.18, null, N(-12)); } },
    count(n) { if (on()) bell(N(PENTA[Math.min(n - 1, PENTA.length - 1)]), 0, 0.22); },
    whoosh() { if (on()) noise(0, 0.35, 0.06, 400, 3000); },
    tick() { if (on()) tone(N(12), 0, 0.05, "square", 0.05); },
    sparkle() { if (!on()) return; for (let i = 0; i < 6; i++) tone(N(PENTA[5 + Math.floor(Math.random() * 6)]), i * 0.05, 0.25, "sine", 0.08); },
    win() {
      if (!on()) return;
      const seq = [[0, 0], [4, 0.12], [7, 0.24], [12, 0.36], [7, 0.5], [12, 0.62]];
      seq.forEach(([s, t]) => { tone(N(s), t, 0.22, "triangle", 0.18); bell(N(s + 12), t, 0.06); });
      [0, 4, 7, 12].forEach((s) => tone(N(s), 0.8, 1.4, "triangle", 0.12));
      noise(0.8, 0.8, 0.05, 5000, 12000);
    },
    breatheIn() { if (on()) [0, 2, 4, 7].forEach((s, i) => bell(N(s - 12), i * 0.9, 0.12)); },
    breatheOut() { if (on()) [7, 4, 2, 0].forEach((s, i) => bell(N(s - 12), i * 1.0, 0.1)); },
    sticker() { if (!on()) return; noise(0, 0.25, 0.06, 800, 6000); [12, 16, 19, 24].forEach((s, i) => bell(N(s), 0.2 + i * 0.06, 0.12)); }
  };

  // ---------- background music: a soft music-box loop ----------
  let musicTimer = null, nextNoteTime = 0, step = 0;
  const CHORDS = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]]; // C, Am, F, G
  const PATTERN = [0, 1, 2, 1, 2, 1, 0, 2];
  function scheduleMusic() {
    const c = audio(); if (!c) return;
    while (nextNoteTime < c.currentTime + 0.3) {
      const chord = CHORDS[Math.floor(step / 8) % 4];
      const n = chord[PATTERN[step % 8]];
      const at = nextNoteTime - c.currentTime;
      bell(N(n), at, 0.22, musicBus);
      if (step % 8 === 0) tone(N(chord[0] - 24), at, 1.8, "sine", 0.25, musicBus);
      if (step % 16 === 6) bell(N(chord[2] + 12), at, 0.1, musicBus);
      nextNoteTime += 0.34; step++;
    }
  }
  const music = {
    playing: false,
    start() {
      if (this.playing || meta().music === false) return;
      const c = audio(); if (!c) return;
      this.playing = true; nextNoteTime = c.currentTime + 0.1;
      musicTimer = setInterval(scheduleMusic, 100);
    },
    stop() { this.playing = false; clearInterval(musicTimer); },
    toggle() { const off = meta().music === false; window.Store.setMeta({ music: off }); if (off) this.start(); else this.stop(); return off; }
  };
  function duck(down) {
    if (!musicBus || !ctx) return;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.linearRampToValueAtTime(down ? 0.05 : 0.16, ctx.currentTime + 0.25);
  }

  window.SBSound = { say, playClip, stopTalking, sfx, music, voices, currentVoice, voiceFor, rank, lineId, norm, clipFor, hasClips: () => clipIndex.size > 0, setSpeakHooks: (h) => (speakHooks = h) };
})();
