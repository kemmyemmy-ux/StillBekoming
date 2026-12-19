/*
  StillBekoming play mode: big, simple, TV-friendly games.
  No internet or sound files needed; the voice uses the device's built-in speech.
*/
(function () {
  const $ = (s, el) => (el || document).querySelector(s);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- voice ----------
  let voice = null;
  function chooseVoice() {
    if (!("speechSynthesis" in window)) return;
    const vs = speechSynthesis.getVoices();
    voice = vs.find((v) => /en[-_]US/i.test(v.lang) && /female|samantha|aria|jenny|zira|google us/i.test(v.name)) ||
            vs.find((v) => /^en/i.test(v.lang)) || null;
  }
  if ("speechSynthesis" in window) { chooseVoice(); speechSynthesis.onvoiceschanged = chooseVoice; }
  function say(text, opts) {
    if (!Store.meta().voice || !("speechSynthesis" in window)) return Promise.resolve();
    return new Promise((resolve) => {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.rate = (opts && opts.rate) || 0.9;
      u.pitch = 1.1;
      u.onend = resolve; u.onerror = resolve;
      speechSynthesis.speak(u);
      setTimeout(resolve, 6000);
    });
  }

  function cheer(stage) {
    const words = ["Yes!", "You got it!", "Great job!", "Amazing!", "That's right!", "Woo hoo!"];
    stage.classList.remove("pop"); void stage.offsetWidth; stage.classList.add("pop");
    burst(stage);
    return say(pick(words));
  }
  function burst(el) {
    const host = el.closest(".play-stage") || el;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      s.className = "spark";
      s.textContent = pick(["⭐", "✨", "🌟", "💛", "🎉"]);
      s.style.left = 50 + (Math.random() * 60 - 30) + "%";
      s.style.top = 45 + (Math.random() * 30 - 15) + "%";
      s.style.setProperty("--dx", (Math.random() * 400 - 200) + "px");
      s.style.setProperty("--dy", (Math.random() * -300 - 50) + "px");
      host.appendChild(s);
      setTimeout(() => s.remove(), 1200);
    }
  }
  function wobble(btn) { btn.classList.remove("wobble"); void btn.offsetWidth; btn.classList.add("wobble"); }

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
    P: { s: "puh", w: [["pig", "🐷"], ["pizza", "🍕"], ["penguin", "🐧"]] },
    R: { s: "rrr", w: [["rabbit", "🐰"], ["rainbow", "🌈"], ["rocket", "🚀"]] },
    S: { s: "sss", w: [["sun", "☀️"], ["snake", "🐍"], ["star", "⭐"]] },
    T: { s: "tuh", w: [["tiger", "🐯"], ["train", "🚂"], ["tree", "🌳"]] },
    W: { s: "wuh", w: [["whale", "🐳"], ["watermelon", "🍉"], ["worm", "🪱"]] },
    Z: { s: "zzz", w: [["zebra", "🦓"], ["zipper", "🤐"], ["zero", "0️⃣"]] }
  };
  const COUNT_THINGS = ["🍎", "🐶", "⭐", "🚗", "🦆", "🍓", "🐟", "🎈", "🌸", "🐞", "🍪", "🦋"];
  const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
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

  // ---------- games ----------
  const Games = {};

  Games.letters = function (stage, kid, done) {
    const keys = shuffle(Object.keys(LETTERS)).slice(0, 6);
    let round = 0, score = 0;
    function next() {
      if (round >= keys.length) return done(score, keys.length);
      const L = keys[round];
      const target = pick(LETTERS[L].w);
      const others = shuffle(Object.keys(LETTERS).filter((k) => k !== L && LETTERS[k].s !== LETTERS[L].s)).slice(0, 2).map((k) => pick(LETTERS[k].w));
      const options = shuffle([target].concat(others));
      stage.innerHTML = `
        <div class="play-q"><div class="big-letter">${L}<small>${L.toLowerCase()}</small></div>
        <button class="hear" aria-label="Hear again">🔊</button></div>
        <div class="choices">${options.map((o) => `<button class="choice" data-w="${o[0]}"><span class="emoji">${o[1]}</span><span class="cap">${o[0]}</span></button>`).join("")}</div>
        <div class="dots">${keys.map((_, i) => `<i class="${i < round ? "on" : ""}"></i>`).join("")}</div>`;
      const prompt = () => say(`${L} says ${LETTERS[L].s}. Which one starts with ${LETTERS[L].s}?`);
      prompt();
      $(".hear", stage).onclick = prompt;
      let tries = 0;
      stage.querySelectorAll(".choice").forEach((b) => b.onclick = async () => {
        if (b.dataset.w === target[0]) {
          if (tries === 0) score++;
          b.classList.add("right");
          await cheer(stage);
          await say(`${target[0]} starts with ${L}!`);
          round++; next();
        } else { tries++; wobble(b); say(`That's ${b.dataset.w}. Try again!`); }
      });
    }
    next();
  };

  Games.count = function (stage, kid, done) {
    const age = Store.ageYears(kid.birthdate) || 4;
    const little = age < 3.5;
    const rounds = 6;
    let round = 0, score = 0;
    function next() {
      if (round >= rounds) return done(score, rounds);
      const n = little ? 1 + Math.floor(Math.random() * 5) : 2 + Math.floor(Math.random() * (age >= 5 ? 9 : 6));
      const thing = pick(COUNT_THINGS);
      const dots = `<div class="dots">${Array.from({ length: rounds }, (_, i) => `<i class="${i < round ? "on" : ""}"></i>`).join("")}</div>`;
      if (little) {
        stage.innerHTML = `<div class="play-title">Tap each one to count!</div>
          <div class="count-field">${Array.from({ length: n }, (_, i) => `<button class="count-item" data-i="${i}">${thing}</button>`).join("")}</div>${dots}`;
        say("Tap each one and let's count together!");
        let c = 0;
        stage.querySelectorAll(".count-item").forEach((b) => b.onclick = async () => {
          if (b.classList.contains("counted")) return;
          c++; b.classList.add("counted"); b.dataset.num = c;
          say(NUMBER_WORDS[c]);
          if (c === n) {
            score++;
            await new Promise((r) => setTimeout(r, 700));
            await cheer(stage);
            await say(`${NUMBER_WORDS[n]}! There are ${NUMBER_WORDS[n]}.`);
            round++; next();
          }
        });
      } else {
        let opts = new Set([n]);
        while (opts.size < 3) { const d = n + pick([-2, -1, 1, 2, 3]); if (d > 0 && d <= 12) opts.add(d); }
        opts = shuffle([...opts]);
        stage.innerHTML = `<div class="play-title">How many? <button class="hear" aria-label="Hear again">🔊</button></div>
          <div class="count-field static">${Array.from({ length: n }, () => `<span class="count-item">${thing}</span>`).join("")}</div>
          <div class="choices nums">${opts.map((o) => `<button class="choice num" data-n="${o}">${o}</button>`).join("")}</div>${dots}`;
        const prompt = () => say("How many do you see? Count them, then tap the number.");
        prompt(); $(".hear", stage).onclick = prompt;
        let tries = 0;
        stage.querySelectorAll(".choice").forEach((b) => b.onclick = async () => {
          if (+b.dataset.n === n) {
            if (!tries) score++;
            b.classList.add("right");
            await cheer(stage);
            round++; next();
          } else { tries++; wobble(b); say("Let's count again together."); }
        });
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
      const set = shuffle(Store.ageYears(kid.birthdate) < 3 ? basic : COLORS).slice(0, 3);
      const target = pick(set);
      stage.innerHTML = `<div class="play-title">Find <b style="color:${target[1] === "#FFFFFF" ? "#888" : target[1]}">${target[0]}</b> <button class="hear" aria-label="Hear again">🔊</button></div>
        <div class="choices">${set.map((c) => `<button class="choice swatch" data-c="${c[0]}" style="background:${c[1]}" aria-label="${c[0]}"></button>`).join("")}</div>
        <div class="dots">${Array.from({ length: rounds }, (_, i) => `<i class="${i < round ? "on" : ""}"></i>`).join("")}</div>`;
      const prompt = () => say(`Can you find ${target[0]}?`);
      prompt(); $(".hear", stage).onclick = prompt;
      let tries = 0;
      stage.querySelectorAll(".choice").forEach((b) => b.onclick = async () => {
        if (b.dataset.c === target[0]) {
          if (!tries) score++;
          b.classList.add("right");
          await cheer(stage);
          await say(`That's ${target[0]}!`);
          round++; next();
        } else { tries++; wobble(b); say(`That one is ${b.dataset.c}. Try again!`); }
      });
    }
    next();
  };

  Games.feelings = function (stage, kid, done) {
    const age = Store.ageYears(kid.birthdate) || 4;
    const deck = shuffle(FEELINGS.filter((f) => age >= 3.5 || f.little)).slice(0, 6);
    let i = 0;
    function show() {
      if (i >= deck.length) return done(deck.length, deck.length);
      const f = deck[i];
      stage.innerHTML = `<div class="feel-card"><div class="feel-face">${f.f}</div><div class="feel-name">${f.n}</div>
        <div class="feel-prompt">${f.p}</div></div>
        <div class="play-row"><button class="pbtn soft" data-act="face">Make the face! 🪞</button><button class="pbtn" data-act="next">Next ➜</button></div>
        <div class="dots">${deck.map((_, k) => `<i class="${k < i ? "on" : ""}"></i>`).join("")}</div>`;
      say(`This is ${f.n}. ${f.p}`);
      $('[data-act="face"]', stage).onclick = () => { say(`Show me your ${f.n} face!`); burst(stage); };
      $('[data-act="next"]', stage).onclick = () => { i++; show(); };
    }
    show();
  };

  Games.breathe = function (stage, kid, done) {
    const cycles = 5;
    let c = 0, stopped = false;
    stage.innerHTML = `<div class="breathe-wrap"><div class="breathe-circle"><span class="breathe-icon">🌸</span></div>
      <div class="breathe-word">Get ready…</div></div>
      <div class="play-row"><button class="pbtn soft" data-act="stop">All done</button></div>`;
    const circle = $(".breathe-circle", stage), word = $(".breathe-word", stage), icon = $(".breathe-icon", stage);
    $('[data-act="stop"]', stage).onclick = () => { stopped = true; done(c, cycles); };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    (async function loop() {
      await say("Let's breathe together. Smell the flower, then blow out the candle.");
      while (c < cycles && !stopped && circle.isConnected) {
        icon.textContent = "🌸"; word.textContent = "Smell the flower…"; circle.className = "breathe-circle in";
        say("Smell the flower", { rate: 0.75 });
        await wait(4000); if (stopped) return;
        icon.textContent = "🕯️"; word.textContent = "Blow out the candle…"; circle.className = "breathe-circle out";
        say("Blow out the candle", { rate: 0.75 });
        await wait(4500); c++;
      }
      if (!stopped && circle.isConnected) { word.textContent = "So calm!"; await say("You did it. How does your body feel now?"); done(c, cycles); }
    })();
  };

  Games.cleanup = function (stage, kid, done) {
    stage.innerHTML = `<div class="play-title">Cleanup race! How long?</div>
      <div class="choices nums">${[2, 5, 10].map((m) => `<button class="choice num" data-m="${m}">${m}<small>min</small></button>`).join("")}</div>`;
    say("Cleanup race! Pick how many minutes.");
    stage.querySelectorAll(".choice").forEach((b) => b.onclick = () => run(+b.dataset.m));
    function run(min) {
      const total = min * 60;
      let left = total, half = false, stopped = false;
      stage.innerHTML = `<div class="timer-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="track"/><circle cx="60" cy="60" r="52" class="bar"/></svg>
        <div class="timer-text">${min}:00</div></div>
        <div class="play-title small">Toys away, books on the shelf, clothes in the basket!</div>
        <div class="play-row"><button class="pbtn" data-act="fin">We finished! ⭐</button></div>`;
      const bar = $(".bar", stage), txt = $(".timer-text", stage);
      const C = 2 * Math.PI * 52; bar.style.strokeDasharray = C;
      say("Ready, set, clean!");
      const t = setInterval(() => {
        if (stopped || !bar.isConnected) return clearInterval(t);
        left--;
        txt.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
        bar.style.strokeDashoffset = C * (1 - left / total);
        if (!half && left <= total / 2) { half = true; say("Halfway! Keep going!"); }
        if (left === 10) say("Ten seconds!");
        if (left <= 0) { clearInterval(t); finish(); }
      }, 1000);
      $('[data-act="fin"]', stage).onclick = () => { stopped = true; clearInterval(t); finish(); };
      async function finish() { burst(stage); burst(stage); await say("You did it! Look how tidy!"); done(1, 1); }
    }
  };

  window.SBPlay = { Games, say, burst };
})();
