/*
  StillBekoming play mode: big, simple, TV-friendly games.
  - Sprout (the mascot) talks with a speech bubble.
  - Works with touch, mouse, keyboard (arrows + Enter/Space, Esc to go back,
    number keys to pick) and game controllers (D-pad/stick + A, B to go back).
  - Plays Mom's recordings when there are any, otherwise the device voice.
*/
(function () {
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const SND = window.SBSound;
  const sfx = SND.sfx;

  // ---------- Sprout the mascot ----------
  const MASCOT_SVG = `
  <svg viewBox="0 0 140 150" class="mascot-svg" aria-hidden="true">
    <defs>
      <radialGradient id="mBody" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#C8F59E"/><stop offset=".55" stop-color="#6CCB5F"/><stop offset="1" stop-color="#2F8A45"/></radialGradient>
      <radialGradient id="mLeaf" cx="30%" cy="30%" r="80%"><stop offset="0" stop-color="#D9FFB8"/><stop offset="1" stop-color="#3FAE55"/></radialGradient>
      <radialGradient id="mShadow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="70" cy="142" rx="44" ry="7" fill="url(#mShadow)" class="m-shadow"/>
    <g class="m-bod">
      <path d="M70 46 C70 36 70 30 72 22" stroke="#3B9A4C" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g class="m-leaves">
        <path d="M72 24 C58 6 34 8 28 16 C38 30 60 32 72 24 Z" fill="url(#mLeaf)"/>
        <path d="M72 24 C84 4 110 4 116 14 C104 30 82 32 72 24 Z" fill="url(#mLeaf)"/>
      </g>
      <ellipse cx="70" cy="92" rx="50" ry="46" fill="url(#mBody)"/>
      <ellipse cx="52" cy="68" rx="16" ry="10" fill="#fff" opacity=".45" transform="rotate(-20 52 68)"/>
      <g class="m-eyes">
        <ellipse cx="52" cy="88" rx="10" ry="12" fill="#fff"/><ellipse cx="88" cy="88" rx="10" ry="12" fill="#fff"/>
        <circle cx="54" cy="90" r="6" fill="#23202E"/><circle cx="90" cy="90" r="6" fill="#23202E"/>
        <circle cx="56" cy="87" r="2.2" fill="#fff"/><circle cx="92" cy="87" r="2.2" fill="#fff"/>
      </g>
      <ellipse cx="40" cy="106" rx="8" ry="5" fill="#FF8FA3" opacity=".55"/><ellipse cx="100" cy="106" rx="8" ry="5" fill="#FF8FA3" opacity=".55"/>
      <path class="m-smile" d="M58 110 Q70 122 82 110" stroke="#23202E" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse class="m-mouth" cx="70" cy="114" rx="9" ry="7" fill="#7A2236"/>
    </g>
  </svg>`;
  function mascotHTML() { return `<div class="mascot-wrap"><div class="mascot">${MASCOT_SVG}</div><div class="bubble" hidden></div></div>`; }
  function mascot() { return $(".mascot"); }
  function react(kind) { const m = mascot(); if (!m) return; m.classList.remove("happy", "sad"); void m.offsetWidth; m.classList.add(kind); setTimeout(() => m.classList.remove(kind), 900); }
  SND.setSpeakHooks({
    start(text) {
      const m = mascot(), b = $(".bubble");
      if (m) m.classList.add("talking");
      if (b && text) { b.textContent = text; b.hidden = false; }
    },
    end() {
      const m = mascot(), b = $(".bubble");
      if (m) m.classList.remove("talking");
      if (b) { clearTimeout(b._t); b._t = setTimeout(() => { if (!mascot() || !mascot().classList.contains("talking")) b.hidden = true; }, 1600); }
    }
  });
  const say = (t, o) => SND.say(t, o);

  // Recordings made by a grown-up, keyed like "yo:thanks" or "letter:B".
  function recording(key) { const r = window.Store.get("recordings", key); return r && r.data ? r : null; }
  function playRecordingOr(key, fallback, bubble) {
    const r = recording(key);
    return r ? SND.playClip(r.data, bubble) : fallback();
  }

  // ---------- celebrations ----------
  function confetti(amount) {
    const c = document.createElement("canvas");
    c.className = "confetti";
    c.width = innerWidth; c.height = innerHeight;
    document.body.appendChild(c);
    const g = c.getContext("2d");
    const colors = ["#FFD166", "#EF476F", "#06D6A0", "#118AB2", "#9D4EDD", "#F4A259"];
    const parts = Array.from({ length: amount || 140 }, () => ({
      x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .45,
      vx: (Math.random() - .5) * 18, vy: -Math.random() * 18 - 6, s: 6 + Math.random() * 8,
      r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: pick(colors), shape: Math.random() < .3
    }));
    const t0 = performance.now();
    (function frame(t) {
      g.clearRect(0, 0, c.width, c.height);
      parts.forEach((p) => {
        p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
        if (p.shape) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, 6.3); g.fill(); } else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        g.restore();
      });
      if (t - t0 < 2600) requestAnimationFrame(frame); else c.remove();
    })(t0);
  }
  function sparkle(el) {
    const host = (el && el.closest(".play-stage")) || $(".play-stage") || document.body;
    for (let i = 0; i < 12; i++) {
      const s = document.createElement("span");
      s.className = "spark"; s.textContent = pick(["⭐", "✨", "🌟", "💛"]);
      s.style.left = 50 + (Math.random() * 50 - 25) + "%"; s.style.top = 45 + (Math.random() * 30 - 15) + "%";
      s.style.setProperty("--dx", (Math.random() * 400 - 200) + "px"); s.style.setProperty("--dy", (Math.random() * -300 - 50) + "px");
      host.appendChild(s); setTimeout(() => s.remove(), 1200);
    }
  }
  async function cheer(stage, btn) {
    sfx.right(); react("happy"); sparkle(btn || stage);
    await say(pick(["Yes!", "You got it!", "Great job!", "Amazing!", "That's right!", "Woo hoo!", "Super!"]));
  }
  function oops(btn) { sfx.wrong(); react("sad"); btn.classList.remove("wobble"); void btn.offsetWidth; btn.classList.add("wobble"); }
  function dots(total, done) { return `<div class="dots">${Array.from({ length: total }, (_, i) => `<i class="${i < done ? "on" : ""}"></i>`).join("")}</div>`; }
  function render(stage, html) { stage.innerHTML = html; stage.classList.remove("enter"); void stage.offsetWidth; stage.classList.add("enter"); focusFirst(); }
  function bindChoices(stage, onPick) {
    $$(".choice", stage).forEach((b) => b.addEventListener("click", () => { if (stage._busy) return; sfx.tap(); onPick(b); }));
  }
  async function busy(stage, fn) { stage._busy = true; try { await fn(); } finally { stage._busy = false; } }

  // ---------- game data ----------
  const LETTERS = {
    A: { s: "a, like apple", w: [["apple", "🍎"], ["ant", "🐜"], ["alligator", "🐊"]] },
    B: { s: "buh", w: [["ball", "🏀"], ["bear", "🐻"], ["banana", "🍌"]] },
    C: { s: "kuh", w: [["cat", "🐱"], ["car", "🚗"], ["cake", "🎂"]] },
    D: { s: "duh", w: [["dog", "🐶"], ["duck", "🦆"], ["drum", "🥁"]] },
    F: { s: "fff", w: [["fish", "🐟"], ["frog", "🐸"], ["flower", "🌸"]] },
    G: { s: "guh", w: [["goat", "🐐"], ["grapes", "🍇"], ["gift", "🎁"]] },
    H: { s: "hhh", w: [["hat", "🎩"], ["house", "🏠"], ["horse", "🐴"]] },
    K: { s: "kuh", w: [["kite", "🪁"], ["key", "🔑"], ["kangaroo", "🦘"]] },
    L: { s: "lll", w: [["lion", "🦁"], ["lemon", "🍋"], ["leaf", "🍃"]] },
    M: { s: "mmm", w: [["moon", "🌙"], ["mouse", "🐭"], ["monkey", "🐵"]] },
    N: { s: "nnn", w: [["nest", "🪺"], ["nose", "👃"], ["nut", "🥜"]] },
    P: { s: "puh", w: [["pig", "🐷"], ["pizza", "🍕"], ["penguin", "🐧"]] },
    R: { s: "rrr", w: [["rabbit", "🐰"], ["rainbow", "🌈"], ["rocket", "🚀"]] },
    S: { s: "sss", w: [["sun", "☀️"], ["snake", "🐍"], ["star", "⭐"]] },
    T: { s: "tuh", w: [["tiger", "🐯"], ["train", "🚂"], ["tree", "🌳"]] },
    W: { s: "wuh", w: [["whale", "🐳"], ["watermelon", "🍉"], ["worm", "🪱"]] },
    Z: { s: "zzz", w: [["zebra", "🦓"], ["zipper", "🤐"], ["zero", "0️⃣"]] }
  };
  const COUNT_THINGS = ["🍎", "🐶", "⭐", "🚗", "🦆", "🍓", "🐟", "🎈", "🌸", "🐞", "🍪", "🦋"];
  const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const FEELINGS = [
    { f: "😊", n: "happy", p: "What makes you feel happy?", little: true },
    { f: "😢", n: "sad", p: "Sad is okay. What helps when you feel sad?", little: true },
    { f: "😠", n: "mad", p: "Mad is okay. What can we do with mad feelings?", little: true },
    { f: "😨", n: "scared", p: "Who can you go to when you feel scared?", little: true },
    { f: "😮", n: "surprised", p: "What surprised you today?", little: true },
    { f: "😴", n: "tired", p: "What does your body need when it's tired?", little: true },
    { f: "🤪", n: "silly", p: "Can you make a silly face?" },
    { f: "🥰", n: "loved", p: "Who makes you feel loved?" },
    { f: "😟", n: "worried", p: "Worries are thoughts. What could we say to a worry?" },
    { f: "🤩", n: "excited", p: "What are you excited about?" },
    { f: "😤", n: "frustrated", p: "Frustrated means it's hard. What can we try next?" },
    { f: "😌", n: "calm", p: "How does your body feel when it's calm?" },
    { f: "😳", n: "embarrassed", p: "Everybody feels embarrassed sometimes. What helps?" },
    { f: "🥹", n: "proud", p: "What did you work hard on?" }
  ];
  const COLORS = [
    ["red", "#E53935"], ["blue", "#1E88E5"], ["yellow", "#FDD835"], ["green", "#43A047"], ["orange", "#FB8C00"],
    ["purple", "#8E24AA"], ["pink", "#F06292"], ["brown", "#8D6E63"], ["black", "#212121"], ["white", "#FFFFFF"]
  ];
  const STICKERS = ["🦄", "🐳", "🚀", "🦖", "🌈", "🐙", "🦁", "🐼", "🦋", "🍦", "🎈", "🐢", "🌻", "🦒", "🐬", "🍩", "⚽", "🎸", "🦜", "🐝", "🌟", "🍉", "🦊", "🐧", "🚂", "🏰", "🎨", "🧁", "🐸", "🪐"];

  function letterSound(L) {
    return playRecordingOr("letter:" + L, () => say(`${LETTERS[L] ? LETTERS[L].s : L}`, { rate: .85, clip: "lettersound:" + L, bubble: L + " says " + (LETTERS[L] ? LETTERS[L].s : "") }), L + "…");
  }

  // ---------- games ----------
  const Games = {};

  Games.letters = function (stage, kid, done) {
    const keys = shuffle(Object.keys(LETTERS)).slice(0, 6);
    let round = 0, score = 0;
    async function next() {
      if (round >= keys.length) return done(score, keys.length);
      const L = keys[round];
      const target = pick(LETTERS[L].w);
      const others = shuffle(Object.keys(LETTERS).filter((k) => k !== L && LETTERS[k].s !== LETTERS[L].s)).slice(0, 2).map((k) => pick(LETTERS[k].w));
      const options = shuffle([target].concat(others));
      render(stage, `
        <div class="play-q"><div class="big-letter">${L}<small>${L.toLowerCase()}</small></div>
        <button class="hear" aria-label="Hear again">🔊</button></div>
        <div class="choices">${options.map((o, i) => `<button class="choice" data-w="${o[0]}"><span class="kbd">${i + 1}</span><span class="emoji">${o[1]}</span><span class="cap">${o[0]}</span></button>`).join("")}</div>
        ${dots(keys.length, round)}`);
      const prompt = async () => { await say(`This is ${L}.`); await letterSound(L); await say(`Which one starts with that sound?`); };
      busy(stage, prompt);
      $(".hear", stage).onclick = () => busy(stage, prompt);
      let tries = 0;
      bindChoices(stage, (b) => busy(stage, async () => {
        if (b.dataset.w === target[0]) {
          if (tries === 0) score++;
          b.classList.add("right");
          await cheer(stage, b);
          await say(`${target[0]} starts with ${L}!`);
          round++; next();
        } else { tries++; oops(b); await say(`That's ${b.dataset.w}. Try again!`); }
      }));
    }
    next();
  };

  Games.count = function (stage, kid, done) {
    const age = window.Store.ageYears(kid.birthdate) || 4;
    const little = age < 3.5;
    const rounds = 6;
    let round = 0, score = 0;
    function next() {
      if (round >= rounds) return done(score, rounds);
      const n = little ? 1 + Math.floor(Math.random() * 5) : 2 + Math.floor(Math.random() * (age >= 5 ? 9 : 6));
      const thing = pick(COUNT_THINGS);
      if (little) {
        render(stage, `<div class="play-title">Tap each one to count!</div>
          <div class="count-field">${Array.from({ length: n }, (_, i) => `<button class="count-item" data-i="${i}">${thing}</button>`).join("")}</div>${dots(rounds, round)}`);
        say("Tap each one and let's count together!");
        let c = 0;
        $$(".count-item", stage).forEach((b) => b.onclick = () => busy(stage, async () => {
          if (b.classList.contains("counted")) return;
          c++; b.classList.add("counted"); b.dataset.num = c; sfx.count(c);
          say(NUMBER_WORDS[c]);
          const nextBtn = $$(".count-item:not(.counted)", stage)[0]; if (nextBtn) nextBtn.focus();
          if (c === n) {
            score++;
            await wait(700);
            await cheer(stage);
            await say(`${NUMBER_WORDS[n]}! There are ${NUMBER_WORDS[n]}.`);
            round++; next();
          }
        }));
      } else {
        let opts = new Set([n]);
        while (opts.size < 3) { const d = n + pick([-2, -1, 1, 2, 3]); if (d > 0 && d <= 12) opts.add(d); }
        opts = shuffle([...opts]);
        render(stage, `<div class="play-title">How many? <button class="hear" aria-label="Hear again">🔊</button></div>
          <div class="count-field static">${Array.from({ length: n }, () => `<span class="count-item">${thing}</span>`).join("")}</div>
          <div class="choices nums">${opts.map((o, i) => `<button class="choice num" data-n="${o}"><span class="kbd">${i + 1}</span>${o}</button>`).join("")}</div>${dots(rounds, round)}`);
        const prompt = () => say("How many do you see? Count them, then pick the number.");
        prompt(); $(".hear", stage).onclick = prompt;
        let tries = 0;
        bindChoices(stage, (b) => busy(stage, async () => {
          if (+b.dataset.n === n) {
            if (!tries) score++;
            b.classList.add("right");
            const items = $$(".count-item", stage);
            for (let i = 0; i < items.length; i++) { items[i].classList.add("counted"); items[i].dataset.num = i + 1; sfx.count(i + 1); await wait(140); }
            await cheer(stage, b);
            round++; next();
          } else { tries++; oops(b); await say("Let's count again together."); }
        }));
      }
    }
    next();
  };

  Games.colors = function (stage, kid, done) {
    const rounds = 6;
    let round = 0, score = 0;
    const basic = COLORS.slice(0, 6);
    function next() {
      if (round >= rounds) return done(score, rounds);
      const set = shuffle(window.Store.ageYears(kid.birthdate) < 3 ? basic : COLORS).slice(0, 3);
      const target = pick(set);
      render(stage, `<div class="play-title">Find <b style="color:${target[1] === "#FFFFFF" ? "#ddd" : target[1]}">${target[0]}</b> <button class="hear" aria-label="Hear again">🔊</button></div>
        <div class="choices">${set.map((c, i) => `<button class="choice swatch" data-c="${c[0]}" style="--sw:${c[1]}" aria-label="${c[0]}"><span class="kbd">${i + 1}</span></button>`).join("")}</div>
        ${dots(rounds, round)}`);
      const prompt = () => say(`Can you find ${target[0]}?`);
      prompt(); $(".hear", stage).onclick = prompt;
      let tries = 0;
      bindChoices(stage, (b) => busy(stage, async () => {
        if (b.dataset.c === target[0]) {
          if (!tries) score++;
          b.classList.add("right");
          await cheer(stage, b);
          await say(`That's ${target[0]}!`);
          round++; next();
        } else { tries++; oops(b); await say(`That one is ${b.dataset.c}. Try again!`); }
      }));
    }
    next();
  };

  Games.feelings = function (stage, kid, done) {
    const age = window.Store.ageYears(kid.birthdate) || 4;
    const deck = shuffle(FEELINGS.filter((f) => age >= 3.5 || f.little)).slice(0, 6);
    let i = 0;
    function show() {
      if (i >= deck.length) return done(deck.length, deck.length);
      const f = deck[i];
      render(stage, `<div class="feel-card"><div class="feel-face">${f.f}</div><div class="feel-name">${f.n}</div>
        <div class="feel-prompt">${f.p}</div></div>
        <div class="play-row"><button class="pbtn soft" data-act="face">Make the face! 🪞</button><button class="pbtn" data-act="next">Next ➜</button></div>
        ${dots(deck.length, i)}`);
      say(`This is ${f.n}. ${f.p}`);
      $('[data-act="face"]', stage).onclick = () => { sfx.sparkle(); react("happy"); say(`Show me your ${f.n} face!`); sparkle(stage); };
      $('[data-act="next"]', stage).onclick = () => { sfx.whoosh(); i++; show(); };
    }
    show();
  };

  Games.breathe = function (stage, kid, done) {
    const cycles = 5;
    let c = 0, stopped = false;
    render(stage, `<div class="breathe-wrap"><div class="breathe-circle"><span class="breathe-icon">🌸</span></div>
      <div class="breathe-word">Get ready…</div></div>
      <div class="play-row"><button class="pbtn soft" data-act="stop">All done</button></div>`);
    const circle = $(".breathe-circle", stage), word = $(".breathe-word", stage), icon = $(".breathe-icon", stage);
    $('[data-act="stop"]', stage).onclick = () => { stopped = true; done(c, cycles); };
    (async function loop() {
      await say("Let's breathe together. Smell the flower, then blow out the candle.");
      while (c < cycles && !stopped && circle.isConnected) {
        icon.textContent = "🌸"; word.textContent = "Smell the flower…"; circle.className = "breathe-circle in";
        sfx.breatheIn(); say("Smell the flower", { rate: 0.8 });
        await wait(4000); if (stopped || !circle.isConnected) return;
        icon.textContent = "🕯️"; word.textContent = "Blow out the candle…"; circle.className = "breathe-circle out";
        sfx.breatheOut(); say("Blow out the candle", { rate: 0.8 });
        await wait(4500); c++;
      }
      if (!stopped && circle.isConnected) { word.textContent = "So calm!"; await say("You did it. How does your body feel now?"); done(c, cycles); }
    })();
  };

  const HUNT_COLORS = [["red", "#E63946"], ["blue", "#2D7DD2"], ["yellow", "#F7C548"], ["green", "#3FA34D"], ["pink", "#F28AB2"], ["orange", "#F48C06"], ["purple", "#8E5BD0"]];
  const SILLY_MOVES = [
        ["🐰", "Hop like a bunny and put away one toy."], ["🦀", "Walk sideways like a crab and put away a book."],
        ["🐘", "Stomp like an elephant and put clothes in the basket."], ["🤖", "Move like a robot and put away two things."],
        ["🐸", "Jump like a frog to something on the floor and put it away."], ["🐢", "Go slow like a turtle and put away the smallest thing you see."],
        ["🦩", "Stand on one foot like a flamingo, then put away one toy."], ["🚀", "Zoom like a rocket and put away three things."],
        ["🐧", "Waddle like a penguin and put away something soft."], ["🙈", "Tiptoe like a sneaky mouse and put away a shoe."],
  ];
  // Cleanup missions: several ways to tidy so the novelty doesn't wear off.
  // Kids are called "helpers" on purpose: young children help more when
  // helping is framed as who they are, not just a task (Bryan et al., 2014).
  const MISSIONS = [
    { id: "timer", icon: "⏱️", name: "Beat the clock" },
    { id: "color", icon: "🌈", name: "Color hunt" },
    { id: "count", icon: "🔟", name: "Count 10 things" },
    { id: "silly", icon: "🦀", name: "Silly moves" },
    { id: "freeze", icon: "🧊", name: "Freeze cleanup" },
    { id: "surprise", icon: "🎁", name: "Surprise me!" },
  ];
  Games.cleanup = function (stage, kid, done) {
    const name = kid && kid.name ? kid.name : "helper";
    render(stage, `<div class="play-title">Cleanup mission! Pick one</div>
      <div class="choices">${MISSIONS.map((m, i) => `<button class="choice" data-m="${m.id}"><span class="kbd">${i + 1}</span><span class="emoji">${m.icon}</span><span class="cap show">${m.name}</span></button>`).join("")}</div>`);
    say(`${name}, are you ready to be a helper? Pick a cleanup mission.`, { clip: "Are you ready to be a helper? Pick a cleanup mission." });
    bindChoices(stage, (b) => {
      let id = b.dataset.m;
      if (id === "surprise") {
        const last = window.Store.meta().lastCleanup;
        const pool = MISSIONS.filter((m) => m.id !== "surprise" && m.id !== last);
        id = pool[Math.floor(Math.random() * pool.length)].id;
      }
      window.Store.setMeta({ lastCleanup: id });
      ({ timer: pickTime, color: colorHunt, count: countTen, silly: sillyMoves, freeze: freezeClean })[id]();
    });
    const finish = async (msg) => { SND.music.stop(); await say(msg || "Look at that! You are such a good helper!"); done(1, 1); };
    const doneBtn = (label) => `<button class="pbtn" data-act="next">${label}</button>`;

    function pickTime() {
      render(stage, `<div class="play-title">How long?</div>
        <div class="choices nums">${[2, 5, 10].map((m, i) => `<button class="choice num" data-m="${m}"><span class="kbd">${i + 1}</span>${m}<small>min</small></button>`).join("")}</div>`);
      say("Pick how many minutes.");
      bindChoices(stage, (b) => timer(+b.dataset.m));
    }
    function timer(min) {
      const total = min * 60;
      let left = total, half = false, stopped = false;
      render(stage, `<div class="timer-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="track"/><circle cx="60" cy="60" r="52" class="bar"/></svg>
        <div class="timer-text">${min}:00</div></div>
        <div class="play-title small">Toys away, books on the shelf, clothes in the basket!</div>
        <div class="play-row"><button class="pbtn" data-act="fin">We finished! ⭐</button></div>`);
      const bar = $(".bar", stage), txt = $(".timer-text", stage);
      const C = 2 * Math.PI * 52; bar.style.strokeDasharray = C;
      say("Ready, set, clean!");
      if (window.Store.meta().music !== false) SND.music.start();
      const t = setInterval(() => {
        if (stopped || !bar.isConnected) return clearInterval(t);
        left--;
        txt.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
        bar.style.strokeDashoffset = C * (1 - left / total);
        if (!half && left <= total / 2) { half = true; sfx.sparkle(); say("Halfway! Keep going!"); }
        if (left <= 10 && left > 0) sfx.tick();
        if (left === 10) say("Ten seconds!");
        if (left <= 0) { clearInterval(t); finish(); }
      }, 1000);
      $('[data-act="fin"]', stage).onclick = () => { stopped = true; clearInterval(t); finish(); };
    }

    function colorHunt() {
      const colors = shuffle(HUNT_COLORS).slice(0, 4);
      let i = 0;
      (function step() {
        if (i >= colors.length) return finish("Every color is put away. Rainbow helper!");
        const [c, hex] = colors[i];
        render(stage, `<div class="choice swatch" style="--sw:${hex};width:clamp(160px,26vw,260px);pointer-events:none"></div>
          <div class="play-title">Put away everything <span style="color:${hex}">${c}</span>!</div>
          <div class="play-row">${doneBtn("Done! Next color ➜")}</div>`);
        sfx.whoosh(); say(`Find everything ${c} on the floor and put it away!`);
        $('[data-act="next"]', stage).onclick = () => { sfx.right(); i++; step(); };
      })();
    }

    function countTen() {
      let n = 0;
      render(stage, `<div class="timer-text" style="position:static;font-size:clamp(6rem,20vw,11rem)">0</div>
        <div class="play-title small">Put one thing away, then press the button!</div>
        <div class="play-row"><button class="pbtn" data-act="plus" style="font-size:2rem;padding:1.2rem 2.6rem">I put one away! ➕</button></div>`);
      say("Let's count ten things. Put one thing away, then press the button.");
      const num = $(".timer-text", stage), btn = $('[data-act="plus"]', stage);
      btn.focus();
      btn.onclick = () => {
        n++; num.textContent = n; sfx.count(n); say(NUMBER_WORDS[n]);
        num.classList.remove("wobble"); void num.offsetWidth; num.classList.add("wobble");
        if (n >= 10) { btn.disabled = true; setTimeout(() => finish("Ten things! You counted and cleaned at the same time!"), 700); }
      };
    }

    function sillyMoves() {
      const moves = shuffle(SILLY_MOVES).slice(0, 6);
      let i = 0;
      (function step() {
        if (i >= moves.length) return finish("Silliest helpers ever! The room looks great!");
        const [e, t] = moves[i];
        render(stage, `<div class="feel-card"><div class="feel-face">${e}</div><div class="feel-prompt" style="font-size:clamp(1.4rem,3.5vw,2.2rem)">${t}</div></div>
          <div class="play-row">${doneBtn("Done! Next ➜")}</div>`);
        sfx.pop(); say(t);
        $('[data-act="next"]', stage).onclick = () => { sfx.right(); i++; step(); };
      })();
    }

    function freezeClean() {
      let rounds = 0, stopped = false;
      render(stage, `<div class="feel-card"><div class="feel-face">🎶</div><div class="feel-name" style="text-transform:none">Clean while the music plays!</div><div class="feel-prompt">When it stops… FREEZE!</div></div>
        <div class="play-row"><button class="pbtn" data-act="fin">We finished! ⭐</button></div>`);
      const face = $(".feel-face", stage), title = $(".feel-name", stage);
      $('[data-act="fin"]', stage).onclick = () => { stopped = true; finish(); };
      (async function loop() {
        await say("Clean up while the music plays. When it stops, freeze like a statue!");
        while (!stopped && face.isConnected && rounds < 8) {
          SND.music.start(); face.textContent = "🎶"; title.textContent = "Clean, clean, clean!";
          await wait(6000 + Math.random() * 9000); if (stopped || !face.isConnected) return;
          SND.music.stop(); sfx.whoosh(); face.textContent = "🧊"; title.textContent = "FREEZE!"; say("Freeze!");
          await wait(3500); if (stopped || !face.isConnected) return;
          sfx.sparkle(); rounds++;
        }
        if (!stopped && face.isConnected) finish("Great freezing and great cleaning!");
      })();
    }
  };

  // ---------- division and number bonds ----------
  // Young children understand division first as fair sharing, dealing out one
  // at a time (Frydman & Bryant, 1988), and can solve sharing and grouping
  // problems by acting them out long before they see "÷" (Carpenter et al.,
  // 1993, Cognitively Guided Instruction). Each game adjusts its level to the
  // child: three right first try moves up, a hard round moves back down.
  const FRIENDS = [["🐻", "Bear"], ["🐰", "Bunny"], ["🐶", "Puppy"], ["🐱", "Kitty"], ["🐼", "Panda"], ["🦊", "Fox"]];
  const TREATS = [["🍪", "cookies"], ["🍓", "strawberries"], ["🍇", "grapes"], ["🧁", "cupcakes"], ["🍎", "apples"]];
  const PACK = [["🥚", "eggs"], ["🍎", "apples"], ["⚽", "balls"], ["🧦", "socks"]];
  const SHARE_LEVELS = [null, { f: [2, 2], e: [1, 3] }, { f: [2, 3], e: [2, 4] }, { f: [2, 4], e: [2, 5] }, { f: [2, 4], e: [2, 4], left: true }];
  const GROUP_LEVELS = [null, { k: [2, 2], b: [2, 3] }, { k: [2, 3], b: [2, 4] }, { k: [2, 5], b: [2, 5] }];
  const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  function getLevel(kid, game, max) {
    const all = window.Store.meta().levels || {};
    const age = window.Store.ageYears(kid.birthdate) || 5;
    const start = age >= 6.5 ? 3 : age >= 5.5 ? 2 : 1;
    return Math.min(max, (all[kid.id] && all[kid.id][game]) || start);
  }
  function adjustLevel(kid, game, max, score, total) {
    const all = Object.assign({}, window.Store.meta().levels || {});
    const mine = Object.assign({}, all[kid.id] || {});
    let lv = getLevel(kid, game, max);
    if (score >= total - 1 && score >= 3) lv = Math.min(max, lv + 1);
    else if (score <= Math.floor(total / 3)) lv = Math.max(1, lv - 1);
    mine[game] = lv; all[kid.id] = mine;
    window.Store.setMeta({ levels: all });
  }
  const eqCard = (words, sym, showSym) => `<div class="eq-card"><div class="eq-words">${words}</div>${showSym ? `<div class="eq-sym">${sym}</div>` : ""}</div>`;

  Games.share = function (stage, kid, done) {
    const lv = getLevel(kid, "share", 4), L = SHARE_LEVELS[lv];
    const rounds = 4;
    let round = 0, score = 0, toldDividing = false;
    function next() {
      if (round >= rounds) { adjustLevel(kid, "share", 4, score, rounds); return done(score, rounds); }
      const nf = between(L.f[0], L.f[1]), each = between(L.e[0], L.e[1]);
      const left = L.left && Math.random() < 0.5 ? 1 : 0;
      const total = nf * each + left;
      const [tEmoji, tName] = pick(TREATS);
      const friends = shuffle(FRIENDS).slice(0, nf);
      play(false);
      function play(retry) {
        let pile = total, tries = retry ? 1 : 0;
        const plates = friends.map(() => 0);
        render(stage, `<div class="play-title small">Share the ${tName} fairly!</div>
          <div class="pile" aria-label="${total} ${tName}">${Array.from({ length: total }, () => `<span>${tEmoji}</span>`).join("")}</div>
          <div class="choices plates">${friends.map(([e, n], i) => `<button class="choice plate" data-p="${i}" aria-label="Give one to ${n}"><span class="kbd">${i + 1}</span><span class="friend">${e}</span><span class="plate-food"></span><span class="plate-n">0</span></button>`).join("")}</div>
          ${dots(rounds, round)}`);
        say(retry ? "Try giving one to each friend, going around." : `Let's share the ${tName} fairly!`).then(() => { if (!retry && round === 0) say("Tap a friend to give them one."); });
        let turn = 0;
        const hint = () => { if (!retry) return; $$(".plate", stage).forEach((b, i) => b.classList.toggle("next-hint", i === turn % nf)); };
        hint();
        $$(".plate", stage).forEach((b) => b.onclick = () => {
          if (stage._busy || pile <= 0 || b.classList.contains("locked")) return;
          const i = +b.dataset.p;
          pile--; plates[i]++; turn = i + 1;
          const pileEl = $(".pile", stage); if (pileEl.lastElementChild) pileEl.lastElementChild.remove();
          const food = document.createElement("span"); food.textContent = tEmoji; $(".plate-food", b).appendChild(food);
          $(".plate-n", b).textContent = plates[i];
          sfx.pop(); hint();
          const equal = plates.every((p) => p === plates[0]);
          if (pile === 0 || (pile < nf && equal)) finish(equal);
        });
        function finish(fair) {
          busy(stage, async () => {
            if (!fair) {
              $$(".plate", stage).forEach((b) => oops(b));
              await say("Uh oh, that's not fair! Some friends have more.");
              await wait(400); return play(true);
            }
            sfx.right(); react("happy");
            if (pile > 0) { await say("There aren't enough left for everyone. That one is left over!"); }
            const opts = shuffle([...new Set([each, each + 1, Math.max(1, each - 1), each + 2])].slice(0, 3).concat(each).filter((v, i, a) => a.indexOf(v) === i)).slice(0, 3);
            if (!opts.includes(each)) opts[0] = each;
            const q = document.createElement("div");
            q.className = "share-q";
            q.innerHTML = `<div class="play-title small">How many does each friend get?</div>
              <div class="choices nums">${shuffle(opts).map((o, i) => `<button class="choice num small-num" data-n="${o}"><span class="kbd">${i + 1}</span>${o}</button>`).join("")}</div>`;
            stage.insertBefore(q, $(".dots", stage));
            $$(".plate", stage).forEach((b) => b.classList.add("locked"));
            const pl = $(".pile", stage); if (pl && !pl.children.length) pl.style.display = "none";
            focusFirst();
            await say("Everyone has the same! How many does each friend get?");
            let wrong = 0;
            $$(".share-q .choice", stage).forEach((c) => c.onclick = () => busy(stage, async () => {
              if (+c.dataset.n !== each) { wrong++; oops(c); await say("Let's count again together."); return; }
              c.classList.add("right");
              if (!tries && !wrong) score++;
              $(".plates", stage).classList.add("share-done");
              await cheer(stage, c);
              q.innerHTML = eqCard(`${total} ${tName} shared by ${nf} friends is <b>${each} each</b>${pile ? `, with ${pile} left over` : ""}`, `${total} ÷ ${nf} = ${each}${pile ? ` r ${pile}` : ""}`, lv >= 2);
              await say(`${NUMBER_WORDS[each]} each!`);
              if (lv >= 2 && !toldDividing) { toldDividing = true; await say("Sharing so everyone gets the same is called dividing!"); }
              await wait(1200);
              round++; next();
            }));
          });
        }
      }
    }
    next();
  };

  Games.groups = function (stage, kid, done) {
    const lv = getLevel(kid, "groups", 3), L = GROUP_LEVELS[lv];
    const rounds = 4;
    let round = 0, score = 0;
    function next() {
      if (round >= rounds) { adjustLevel(kid, "groups", 3, score, rounds); return done(score, rounds); }
      const k = between(L.k[0], L.k[1]), nb = between(L.b[0], L.b[1]), total = k * nb;
      const [e, name] = pick(PACK);
      let packed = 0;
      render(stage, `<div class="play-title small">Each box holds ${k}. Pack the ${name}!</div>
        <div class="count-field">${Array.from({ length: total }, (_, i) => `<button class="count-item" data-i="${i}" aria-label="Pack one">${e}</button>`).join("")}</div>
        <div class="box-row"></div>${dots(rounds, round)}`);
      say(`Let's pack the ${name}! Each box holds ${NUMBER_WORDS[k]}.`);
      const row = $(".box-row", stage);
      const newBox = () => { const b = document.createElement("div"); b.className = "box"; b.style.setProperty("--k", k); b.innerHTML = Array.from({ length: k }, () => `<span class="slot"></span>`).join(""); row.appendChild(b); return b; };
      let box = newBox();
      $$(".count-item", stage).forEach((it) => it.onclick = () => {
        if (stage._busy || it.classList.contains("gone")) return;
        it.classList.add("gone"); it.disabled = true;
        const slot = $(".slot:not(.full)", box); slot.classList.add("full"); slot.textContent = e;
        packed++; sfx.count(Math.min(packed, 12));
        const nextItem = $$(".count-item:not(.gone)", stage)[0]; if (nextItem) nextItem.focus();
        if (!$(".slot:not(.full)", box)) {
          box.classList.add("done");
          if (packed < total) { sfx.sparkle(); say("That box is full!"); box = newBox(); }
          else ask();
        }
      });
      function ask() {
        busy(stage, async () => {
          sfx.right(); react("happy");
          const opts = shuffle([...new Set([nb, nb + 1, Math.max(1, nb - 1), nb + 2])]).slice(0, 3);
          if (!opts.includes(nb)) opts[0] = nb;
          const q = document.createElement("div"); q.className = "share-q";
          q.innerHTML = `<div class="play-title small">How many boxes did we fill?</div>
            <div class="choices nums">${shuffle(opts).map((o, i) => `<button class="choice num small-num" data-n="${o}"><span class="kbd">${i + 1}</span>${o}</button>`).join("")}</div>`;
          stage.insertBefore(q, $(".dots", stage));
          $(".count-field", stage).remove();
          focusFirst();
          await say("How many boxes did we fill?");
          let wrong = 0;
          $$(".share-q .choice", stage).forEach((c) => c.onclick = () => busy(stage, async () => {
            if (+c.dataset.n !== nb) { wrong++; oops(c); await say("Let's count again together."); return; }
            c.classList.add("right"); if (!wrong) score++;
            await cheer(stage, c);
            q.innerHTML = eqCard(`${total} ${name} in boxes of ${k} fill <b>${nb} boxes</b>`, `${total} ÷ ${k} = ${nb}`, lv >= 2);
            await say(`${NUMBER_WORDS[nb]} boxes!`);
            await wait(1200);
            round++; next();
          }));
        });
      }
    }
    next();
  };

  Games.maketen = function (stage, kid, done) {
    const age = window.Store.ageYears(kid.birthdate) || 5;
    const lv = getLevel(kid, "maketen", 2), target = lv === 1 && age < 5 ? 5 : 10;
    const rounds = 5;
    let round = 0, score = 0;
    const word = target === 10 ? "ten" : "five";
    function next() {
      if (round >= rounds) { adjustLevel(kid, "maketen", 2, score, rounds); return done(score, rounds); }
      const have = between(1, target - 1), need = target - have;
      const thing = pick(["🔴", "🟣", "🟢", "🔵", "🟠"]);
      const opts = shuffle([...new Set([need, Math.min(target, need + 1), Math.max(0, need - 1), Math.min(target, need + 2)])]).slice(0, 3);
      if (!opts.includes(need)) opts[0] = need;
      render(stage, `<div class="play-title small">How many more to make ${target}? <button class="hear" aria-label="Hear again">🔊</button></div>
        <div class="tenframe" style="--cols:5">${Array.from({ length: target }, (_, i) => `<span class="cell">${i < have ? thing : ""}</span>`).join("")}</div>
        <div class="choices nums">${shuffle(opts).map((o, i) => `<button class="choice num small-num" data-n="${o}"><span class="kbd">${i + 1}</span>${o}</button>`).join("")}</div>${dots(rounds, round)}`);
      const prompt = () => say(`How many more to make ${word}?`);
      prompt(); $(".hear", stage).onclick = prompt;
      let wrong = 0;
      bindChoices(stage, (c) => busy(stage, async () => {
        if (+c.dataset.n !== need) { wrong++; oops(c); await say("Count the empty boxes."); return; }
        c.classList.add("right"); if (!wrong) score++;
        const cells = $$(".tenframe .cell", stage);
        for (let i = have; i < target; i++) { cells[i].textContent = "⭐"; cells[i].classList.add("add"); sfx.count(i - have + 1); await wait(180); }
        await cheer(stage, c);
        $(".choices", stage).outerHTML = eqCard(`${have} and ${need} make ${target}`, `${have} + ${need} = ${target}`, true);
        await say(`${NUMBER_WORDS[have]} and ${NUMBER_WORDS[need]} make ${word}!`);
        await wait(900);
        round++; next();
      }));
    }
    next();
  };

  // World Words: learn and hear everyday words in another language.
  // Tonal languages (Yoruba, Igbo, Hausa) can't be faked with an English voice
  // reading a respelling: the tones carry the meaning and an English voice
  // flattens them into English stress. These languages play only Mom's
  // recording or a real device voice for that language, never a respelling.
  function speakWord(lang, conceptId) {
    const w = lang.words[conceptId]; if (!w) return Promise.resolve();
    const shown = w[0], key = "word:" + lang.id + ":" + conceptId;
    return playRecordingOr(lang.id + ":" + conceptId, () => {
      const v = SND.voiceFor(lang.voice);
      if (lang.realVoiceOnly) {
        if (v) return say(shown, { voice: v, rate: .8, bubble: shown });
        return say("Let's ask Mommy how to say this one!", { bubble: shown + " — ask Mommy to say it!" });
      }
      if (SND.clipFor(key)) return say(shown, { clip: key, bubble: shown + "  (" + w[1] + ")" });
      if (v) return say(shown.replace(/\s*\(.*\)$/, ""), { voice: v, rate: .8, bubble: shown });
      return say(w[1].toLowerCase(), { rate: .75, bubble: shown + "  (" + w[1] + ")" });
    }, shown);
  }

  // Every line the app can say, for tools/make-voice.ps1 (via Settings).
  // style is extra direction for the voice; lang marks a non-English word.
  function allLines() {
    const out = [], seen = new Set();
    const add = (text, extra) => { const key = (extra && extra.key) || text; const k = SND.norm(key); if (seen.has(k)) return; seen.add(k); out.push(Object.assign({ id: SND.lineId(key), key, text }, extra || {})); };
    ["Yes!", "You got it!", "Great job!", "Amazing!", "That's right!", "Woo hoo!", "Super!", "Try again!", "Wonderful!"].forEach((t) => add(t));
    // letters
    const allWords = [];
    Object.keys(LETTERS).forEach((L) => {
      add(`This is ${L}.`);
      add(LETTERS[L].s, { key: "lettersound:" + L, style: `This is a phonics letter sound for the letter ${L}. Say only the short, crisp sound "${LETTERS[L].s}" the way a preschool teacher models it, not the letter name.` });
      LETTERS[L].w.forEach(([w]) => { add(`${w[0].toUpperCase() + w.slice(1)} starts with ${L}!`); allWords.push(w); });
    });
    add("Which one starts with that sound?");
    Object.keys(LETTERS).forEach((L) => LETTERS[L].w.forEach(([w]) => add(`${w} starts with ${L}!`)));
    allWords.forEach((w) => add(`That's ${w}. Try again!`));
    // counting
    add("Tap each one and let's count together!");
    add("How many do you see? Count them, then pick the number.");
    add("Let's count again together.");
    NUMBER_WORDS.slice(1).forEach((n) => { add(n); add(`${n}! There are ${n}.`); });
    // colors
    COLORS.forEach(([c]) => { add(`Can you find ${c}?`); add(`That's ${c}!`); add(`That one is ${c}. Try again!`); });
    // feelings
    FEELINGS.forEach((f) => { add(`This is ${f.n}. ${f.p}`); add(`Show me your ${f.n} face!`); });
    // breathing
    ["Let's breathe together. Smell the flower, then blow out the candle.", "Smell the flower", "Blow out the candle", "You did it. How does your body feel now?"].forEach((t) => add(t, { style: "Slow, soft and soothing, like a calm bedtime voice." }));
    // cleanup missions
    ["Are you ready to be a helper? Pick a cleanup mission.", "Look at that! You are such a good helper!", "Pick how many minutes.", "Ready, set, clean!", "Halfway! Keep going!", "Ten seconds!",
      "Every color is put away. Rainbow helper!", "Let's count ten things. Put one thing away, then press the button.", "Ten things! You counted and cleaned at the same time!",
      "Silliest helpers ever! The room looks great!", "Clean up while the music plays. When it stops, freeze like a statue!", "Freeze!", "Great freezing and great cleaning!"].forEach((t) => add(t));
    HUNT_COLORS.forEach(([c]) => add(`Find everything ${c} on the floor and put it away!`));
    SILLY_MOVES.forEach(([, t]) => add(t, { style: "Extra silly and playful, with a giggle in your voice." }));
    // world words
    const W = window.SB_WORDS;
    ["Which language do you want to learn today?", "Your turn! Say it with me.", "Listen carefully!", "Let's ask Mommy how to say this one!"].forEach((t) => add(t));
    W.languages.forEach((lang) => W.concepts.forEach((c) => {
      const w = lang.words[c.id]; if (!w) return;
      add(`In ${lang.name}, ${c.en} is`);
      if (lang.realVoiceOnly) return;
      const native = { es: "Spanish", fr: "French", zh: "Mandarin Chinese", ko: "Korean" }[lang.id];
      if (native) add(w[0].replace(/\s*\(.*\)$/, ""), { key: "word:" + lang.id + ":" + c.id, lang: lang.id, style: `Say this one ${native} word slowly and clearly with a native ${native} accent, so a child can copy it.` });
      else add(w[1], { key: "word:" + lang.id + ":" + c.id, lang: lang.id, style: `This is a sound-it-out spelling of the ${lang.name} word "${w[0]}". Read it slowly and clearly, stressing the capital-letter part.` });
    }));
    // division and make ten
    TREATS.forEach(([, t]) => add(`Let's share the ${t} fairly!`));
    ["Tap a friend to give them one.", "Try giving one to each friend, going around.", "Uh oh, that's not fair! Some friends have more.",
      "There aren't enough left for everyone. That one is left over!", "Everyone has the same! How many does each friend get?",
      "Sharing so everyone gets the same is called dividing!", "That box is full!", "How many boxes did we fill?", "Count the empty boxes."].forEach((t) => add(t));
    NUMBER_WORDS.slice(1, 11).forEach((n) => { add(`${n} each!`); add(`${n} boxes!`); });
    PACK.forEach(([, p]) => [2, 3, 4, 5].forEach((k) => add(`Let's pack the ${p}! Each box holds ${NUMBER_WORDS[k]}.`)));
    [["five", 5], ["ten", 10]].forEach(([w, t]) => { add(`How many more to make ${w}?`); for (let a = 1; a < t; a++) add(`${NUMBER_WORDS[a]} and ${NUMBER_WORDS[t - a]} make ${w}!`); });
    // end of game and settings
    ["All done! You earned a sticker! How was that?", "Yay! Let's play again soon.", "Thanks for telling me!", "Hi! I'm Sprout. Let's learn together!", "This is how fast I talk.", "Hi! I'm Sprout. B says b. Which one starts with b?"].forEach((t) => add(t));
    // lines the app tried to say that have no clip yet
    try { const m = JSON.parse(localStorage.getItem("sb-voice-missing") || "{}"); Object.keys(m).forEach((k) => { if (!/^(word|lettersound):/.test(k)) add(m[k], { key: k }); }); } catch (e) {}
    return out;
  }
  Games.words = function (stage, kid, done) {
    const W = window.SB_WORDS;
    const concept = (id) => W.concepts.find((c) => c.id === id);
    function chooseLanguage() {
      render(stage, `<div class="play-title">Which language today?</div>
        <div class="choices langs">${W.languages.map((l, i) => `<button class="choice lang-btn" data-l="${l.id}" style="--lc:${l.color}"><span class="kbd">${i + 1}</span><span class="lang-hi">${l.words.hello[0].replace(/\s*\(.*\)$/, "")}</span><span class="cap">${l.name}</span></button>`).join("")}</div>`);
      say("Which language do you want to learn today?");
      bindChoices(stage, (b) => learn(W.languages.find((l) => l.id === b.dataset.l)));
    }
    function learn(lang) {
      window.Store.setMeta({ lastLang: lang.id });
      const list = shuffle(W.concepts.filter((c) => lang.words[c.id])).slice(0, 5);
      let i = 0;
      async function card() {
        if (i >= list.length) return quiz(lang, list);
        const c = list[i], w = lang.words[c.id];
        render(stage, `<div class="word-card" style="--lc:${lang.color}">
            <div class="word-lang">${lang.name}</div>
            <div class="word-icon">${c.icon}</div>
            <div class="word-en">${c.en}</div>
            <div class="word-target">${w[0]}</div>
            <div class="word-say">say it like: <b>${w[1]}</b></div>
          </div>
          <div class="play-row">
            <button class="pbtn soft" data-act="hear">🔊 Hear it</button>
            <button class="pbtn soft" data-act="turn">🗣️ Your turn</button>
            <button class="pbtn" data-act="next">Next ➜</button>
          </div>${dots(list.length, i)}`);
        busy(stage, async () => { await say(`In ${lang.name}, ${c.en} is`); await speakWord(lang, c.id); });
        $('[data-act="hear"]', stage).onclick = () => busy(stage, () => speakWord(lang, c.id));
        $('[data-act="turn"]', stage).onclick = () => busy(stage, async () => { await say("Your turn! Say it with me."); await speakWord(lang, c.id); await wait(2200); sfx.sparkle(); react("happy"); await say("Wonderful!"); });
        $('[data-act="next"]', stage).onclick = () => { sfx.whoosh(); i++; card(); };
      }
      card();
    }
    function quiz(lang, list) {
      const rounds = Math.min(3, list.length);
      let r = 0, score = 0;
      const order = shuffle(list).slice(0, rounds);
      async function q() {
        if (r >= rounds) return done(score, rounds);
        const c = order[r];
        const opts = shuffle([c].concat(shuffle(W.concepts.filter((x) => x.id !== c.id && lang.words[x.id])).slice(0, 2)));
        render(stage, `<div class="play-title">Listen! What does it mean? <button class="hear" aria-label="Hear again">🔊</button></div>
          <div class="choices">${opts.map((o, i) => `<button class="choice" data-c="${o.id}"><span class="kbd">${i + 1}</span><span class="emoji">${o.icon}</span><span class="cap show">${o.en}</span></button>`).join("")}</div>${dots(rounds, r)}`);
        const prompt = () => speakWord(lang, c.id);
        busy(stage, async () => { await say("Listen carefully!"); await prompt(); });
        $(".hear", stage).onclick = () => busy(stage, prompt);
        let tries = 0;
        bindChoices(stage, (b) => busy(stage, async () => {
          if (b.dataset.c === c.id) { if (!tries) score++; b.classList.add("right"); await cheer(stage, b); r++; q(); }
          else { tries++; oops(b); await say("Try again!"); }
        }));
      }
      q();
    }
    chooseLanguage();
  };

  // ---------- end of game: sticker + rating ----------
  async function reward(stage, kids, score, total, onRated) {
    sfx.win(); confetti(); react("happy");
    const earned = kids.map((k) => ({ kid: k, emoji: pick(STICKERS) }));
    earned.forEach((e) => window.Store.save("stickers", { kidId: e.kid.id, emoji: e.emoji, date: new Date().toISOString().slice(0, 10) }));
    render(stage, `<div class="play-title">All done! 🎉</div>
      ${total > 1 ? `<div class="score-stars">${"⭐".repeat(Math.max(1, Math.round(score / total * 5)))}</div>` : ""}
      <div class="sticker-row">${earned.map((e) => `<div class="sticker-earn"><div class="sticker big">${e.emoji}</div><span>${e.kid.name}</span></div>`).join("")}</div>
      <div class="play-title small">You earned a sticker! How was that?</div>
      <div class="choices faces">${[[3, "😀"], [2, "🙂"], [1, "😕"]].map((f, i) => `<button class="choice face-btn" data-r="${f[0]}"><span class="kbd">${i + 1}</span>${f[1]}</button>`).join("")}</div>`);
    setTimeout(() => sfx.sticker(), 300);
    say("All done! You earned a sticker! How was that?");
    bindChoices(stage, (b) => { const r = +b.dataset.r; say(r === 3 ? "Yay! Let's play again soon." : "Thanks for telling me!"); onRated(r); });
  }

  // ---------- keyboard and game controller navigation ----------
  const NAV_SEL = ".play-shell a.who, .play-shell a.tile, .play-shell .choice, .play-shell .pbtn, .play-shell .hear, .play-shell button.count-item, .play-shell .play-exit, .play-shell .tool-btn";
  function navItems() { return $$(NAV_SEL).filter((el) => el.offsetParent !== null && !el.disabled && !el.classList.contains("locked")); }
  function focusFirst() {
    if (!document.body.classList.contains("is-play")) return;
    setTimeout(() => {
      const a = document.activeElement;
      if (a && a !== document.body && a.isConnected && a.matches(NAV_SEL) && !a.matches(".play-exit")) return;
      const first = $(".play-shell .choice, .play-shell button.count-item, .play-shell a.who, .play-shell a.tile, .play-stage .pbtn");
      if (first) first.focus({ preventScroll: true });
    }, 60);
  }
  function move(dir) {
    const items = navItems(); if (!items.length) return;
    const cur = document.activeElement;
    if (!items.includes(cur)) { (items.find((i) => !i.matches(".play-exit")) || items[0]).focus(); return; }
    const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bestScore = Infinity;
    items.forEach((el) => {
      if (el === cur) return;
      const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
      const dx = x - cx, dy = y - cy;
      const along = dir === "left" ? -dx : dir === "right" ? dx : dir === "up" ? -dy : dy;
      const across = dir === "left" || dir === "right" ? Math.abs(dy) : Math.abs(dx);
      if (along <= 4) return;
      const s = along + across * 2.2;
      if (s < bestScore) { bestScore = s; best = el; }
    });
    if (best) { best.focus(); sfx.pop(); best.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  }
  function activate() { const a = document.activeElement; if (a && a !== document.body && a.matches(NAV_SEL)) a.click(); else focusFirst(); }
  function back() { const b = $(".play-shell .play-exit"); if (b) b.click(); }
  document.addEventListener("keydown", (e) => {
    if (!document.body.classList.contains("is-play")) return;
    if (e.target.matches && e.target.matches("input, textarea, select")) return;
    const k = e.key;
    if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") { e.preventDefault(); move(k.replace("Arrow", "").toLowerCase()); }
    else if (k === " " || k === "Enter") { if (k === " " || !document.activeElement.matches("a, button")) { e.preventDefault(); activate(); } }
    else if (k === "Escape" || k === "Backspace") { e.preventDefault(); back(); }
    else if (/^[1-9]$/.test(k)) { const c = $$(".play-stage .choice, .play-shell .tile-grid .tile, .play-shell .who-grid .who")[+k - 1]; if (c) { e.preventDefault(); c.focus(); c.click(); } }
  });
  // Game controllers (Xbox, PlayStation, Switch and most USB/Bluetooth pads).
  let padLoop = null, lastPad = 0, prev = {};
  function pollPads() {
    const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
    if (!pads.length) { padLoop = null; return; }
    const now = performance.now();
    pads.forEach((p) => {
      const bt = (i) => p.buttons[i] && p.buttons[i].pressed;
      const ax = p.axes || [];
      const dir = bt(12) || ax[1] < -.6 ? "up" : bt(13) || ax[1] > .6 ? "down" : bt(14) || ax[0] < -.6 ? "left" : bt(15) || ax[0] > .6 ? "right" : null;
      if (document.body.classList.contains("is-play")) {
        if (dir && now - lastPad > 230) { lastPad = now; move(dir); }
        if (bt(0) && !prev[p.index + "a"]) activate();
        if ((bt(1) || bt(8)) && !prev[p.index + "b"]) back();
      }
      prev[p.index + "a"] = bt(0); prev[p.index + "b"] = bt(1) || bt(8);
    });
    padLoop = requestAnimationFrame(pollPads);
  }
  window.addEventListener("gamepadconnected", () => { if (!padLoop) padLoop = requestAnimationFrame(pollPads); });

  window.SBPlay = { Games, say, reward, mascotHTML, focusFirst, confetti, speakWord, letterSound, allLines, LETTERS, STICKERS };
})();
