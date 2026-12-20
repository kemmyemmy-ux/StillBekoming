/*
  StillBekoming printables: ready-to-print worksheets, charts and cut-out cards.
  Each sheet is drawn as one US Letter page (816 x 1056 at 96 dpi) in SVG,
  so it prints crisply and works offline. Some sheets are generated fresh each
  time (mazes, matching), so you can print a new one whenever you like.
*/
(function () {
  const W = 816, H = 1056, M = 48;
  const TRACE = "'Andika','Century Gothic','Avenir Next Rounded','Comic Sans MS',ui-rounded,sans-serif";
  const HEAD = "'Nunito',ui-rounded,'Segoe UI',system-ui,sans-serif";
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const INK = "#2B2A33", GRAY = "#C9C6CF", LIGHT = "#E4E1E8";

  const ALPHA = {
    A: ["apple", "🍎"], B: ["bear", "🐻"], C: ["cat", "🐱"], D: ["dog", "🐶"], E: ["egg", "🥚"], F: ["fish", "🐟"], G: ["goat", "🐐"],
    H: ["hat", "🎩"], I: ["iguana", "🦎"], J: ["juice", "🧃"], K: ["kite", "🪁"], L: ["lion", "🦁"], M: ["moon", "🌙"], N: ["nest", "🪺"],
    O: ["octopus", "🐙"], P: ["pig", "🐷"], Q: ["queen", "👸🏾"], R: ["rabbit", "🐰"], S: ["sun", "☀️"], T: ["tiger", "🐯"], U: ["umbrella", "☂️"],
    V: ["violin", "🎻"], W: ["whale", "🐳"], X: ["fox", "🦊"], Y: ["yo-yo", "🪀"], Z: ["zebra", "🦓"]
  };

  // ---------- drawing helpers ----------
  function wrap(text, max) {
    const out = []; let line = "";
    String(text).split(" ").forEach((w) => { if ((line + " " + w).trim().length > max) { out.push(line.trim()); line = w; } else line += " " + w; });
    if (line.trim()) out.push(line.trim());
    return out.slice(0, 2);
  }
  function page(title, color, body, sub) {
    return `<svg class="sheet-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="${HEAD}">
      <rect width="${W}" height="${H}" fill="#fff"/>
      <rect width="${W}" height="14" fill="${color}"/>
      <text x="${M}" y="66" font-size="${Math.min(34, Math.floor(450 / (title.length * 0.56)))}" font-weight="900" fill="${INK}">${esc(title)}</text>
      ${sub ? wrap(sub, 54).map((ln, i) => `<text x="${M}" y="${92 + i * 18}" font-size="15" fill="#6B6875">${esc(ln)}</text>`).join("") : ""}
      <text x="${W - M - 250}" y="66" font-size="16" fill="#6B6875">Name</text><line x1="${W - M - 200}" y1="68" x2="${W - M}" y2="68" stroke="${GRAY}" stroke-width="2"/>
      <text x="${W - M - 250}" y="100" font-size="16" fill="#6B6875">Date</text><line x1="${W - M - 200}" y1="102" x2="${W - M}" y2="102" stroke="${GRAY}" stroke-width="2"/>
      ${body}
      <text x="${W - M}" y="${H - 22}" font-size="12" fill="#AAA" text-anchor="end">StillBekoming</text>
    </svg>`;
  }
  const emoji = (ch, x, y, size) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" font-family="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif">${ch}</text>`;
  const label = (t, x, y, size, opts) => `<text x="${x}" y="${y}" font-size="${size || 20}" text-anchor="${(opts && opts.anchor) || "middle"}" font-weight="${(opts && opts.weight) || 700}" fill="${(opts && opts.fill) || INK}" ${opts && opts.font ? `font-family="${opts.font}"` : ""}>${esc(t)}</text>`;
  const box = (x, y, w, h, opts) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${(opts && opts.r) != null ? opts.r : 16}" fill="${(opts && opts.fill) || "none"}" stroke="${(opts && opts.stroke) || GRAY}" stroke-width="${(opts && opts.sw) || 2}" ${opts && opts.dash ? `stroke-dasharray="${opts.dash}"` : ""}/>`;
  const checkbox = (x, y, s) => `<rect x="${x}" y="${y}" width="${s || 26}" height="${s || 26}" rx="6" fill="none" stroke="${GRAY}" stroke-width="2"/>`;
  const writeLine = (x1, y, x2) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${GRAY}" stroke-width="2"/>`;

  function guide(x1, x2, base, size) {
    const top = base - size * 0.72, mid = base - size * 0.36;
    return `<line x1="${x1}" y1="${top}" x2="${x2}" y2="${top}" stroke="#9FB8E0" stroke-width="2"/>
      <line x1="${x1}" y1="${mid}" x2="${x2}" y2="${mid}" stroke="#E7A9A9" stroke-width="2" stroke-dasharray="10 8"/>
      <line x1="${x1}" y1="${base}" x2="${x2}" y2="${base}" stroke="#9FB8E0" stroke-width="2.5"/>`;
  }
  // Gray letters to trace over with a pencil.
  function traceText(text, x, base, size, opts) {
    return `<text x="${x}" y="${base}" font-size="${size}" font-family="${TRACE}" fill="${(opts && opts.fill) || LIGHT}" stroke="${(opts && opts.stroke) || "#B9B5C2"}" stroke-width="1.5" stroke-dasharray="4 4" letter-spacing="${(opts && opts.spacing) || 18}">${esc(text)}</text>`;
  }
  // A row of evenly spaced copies that always fits inside the margins.
  function traceRow(t, base, size) {
    const step = size * (0.62 * t.length + 0.42), x0 = M + 14;
    let s = "";
    for (let x = x0; x + size * 0.62 * t.length <= W - M; x += step) s += `<text x="${x.toFixed(1)}" y="${base}" font-size="${size}" font-family="${TRACE}" fill="${LIGHT}" stroke="#B9B5C2" stroke-width="1.5" stroke-dasharray="4 4">${esc(t)}</text>`;
    return s;
  }
  // Hollow letters to color in.
  function outlineText(text, x, y, size, opts) {
    return `<text x="${x}" y="${y}" font-size="${size}" font-family="${(opts && opts.font) || TRACE}" font-weight="${(opts && opts.weight) || 900}" text-anchor="${(opts && opts.anchor) || "middle"}" fill="#fff" stroke="${INK}" stroke-width="${(opts && opts.sw) || 4}" stroke-linejoin="round">${esc(text)}</text>`;
  }
  function starPath(cx, cy, R, r) {
    r = r || R * 0.45;
    return range(10).map((i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; return (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1); }).join(" ") + " Z";
  }
  function heartPath(cx, cy, s) {
    return `M${cx} ${cy + s * 0.9} C ${cx - s * 1.6} ${cy - s * 0.1}, ${cx - s * 0.7} ${cy - s * 1.2}, ${cx} ${cy - s * 0.45} C ${cx + s * 0.7} ${cy - s * 1.2}, ${cx + s * 1.6} ${cy - s * 0.1}, ${cx} ${cy + s * 0.9} Z`;
  }
  function shape(kind, cx, cy, s, style) {
    const st = style || `fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
    switch (kind) {
      case "circle": return `<circle cx="${cx}" cy="${cy}" r="${s}" ${st}/>`;
      case "square": return `<rect x="${cx - s}" y="${cy - s}" width="${s * 2}" height="${s * 2}" rx="4" ${st}/>`;
      case "rectangle": return `<rect x="${cx - s * 1.4}" y="${cy - s * 0.8}" width="${s * 2.8}" height="${s * 1.6}" rx="4" ${st}/>`;
      case "triangle": return `<path d="M${cx} ${cy - s} L${cx + s * 1.1} ${cy + s * 0.85} L${cx - s * 1.1} ${cy + s * 0.85} Z" ${st}/>`;
      case "star": return `<path d="${starPath(cx, cy, s * 1.15)}" ${st}/>`;
      case "heart": return `<path d="${heartPath(cx, cy, s)}" ${st}/>`;
      case "diamond": return `<path d="M${cx} ${cy - s * 1.1} L${cx + s * 0.85} ${cy} L${cx} ${cy + s * 1.1} L${cx - s * 0.85} ${cy} Z" ${st}/>`;
      case "oval": return `<ellipse cx="${cx}" cy="${cy}" rx="${s * 1.3}" ry="${s * 0.85}" ${st}/>`;
    }
    return "";
  }
  // Simple drawn faces for coloring and check-ins.
  function face(kind, cx, cy, r) {
    const s = r / 100, P = (x, y) => `${(cx + x * s).toFixed(1)} ${(cy + y * s).toFixed(1)}`;
    const line = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${(w || 5) * s * 1.2}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const dot = (x, y, rr) => `<circle cx="${cx + x * s}" cy="${cy + y * s}" r="${(rr || 8) * s}" fill="${INK}"/>`;
    let f = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="${5 * s * 1.2}"/>`;
    const eyes = () => dot(-34, -18) + dot(34, -18);
    switch (kind) {
      case "happy": f += eyes() + line(`M${P(-45, 18)} Q${P(0, 65)} ${P(45, 18)}`); break;
      case "sad": f += eyes() + line(`M${P(-48, -48)} L${P(-20, -40)}`) + line(`M${P(48, -48)} L${P(20, -40)}`) + line(`M${P(-38, 45)} Q${P(0, 15)} ${P(38, 45)}`) + `<path d="M${P(36, 0)} q${-8 * s} ${18 * s} 0 ${26 * s} q${8 * s} ${-8 * s} 0 ${-26 * s}" fill="none" stroke="${INK}" stroke-width="${3 * s}"/>`; break;
      case "mad": f += eyes() + line(`M${P(-52, -50)} L${P(-18, -32)}`) + line(`M${P(52, -50)} L${P(18, -32)}`) + line(`M${P(-30, 40)} Q${P(0, 25)} ${P(30, 40)}`); break;
      case "scared": f += `<circle cx="${cx - 34 * s}" cy="${cy - 18 * s}" r="${15 * s}" fill="none" stroke="${INK}" stroke-width="${4 * s}"/><circle cx="${cx + 34 * s}" cy="${cy - 18 * s}" r="${15 * s}" fill="none" stroke="${INK}" stroke-width="${4 * s}"/>` + dot(-34, -18, 5) + dot(34, -18, 5) + line(`M${P(-30, 40)} q${7.5 * s} ${-10 * s} ${15 * s} 0 t${15 * s} 0 t${15 * s} 0 t${15 * s} 0`); break;
      case "surprised": f += dot(-34, -18, 10) + dot(34, -18, 10) + line(`M${P(-52, -52)} Q${P(-34, -66)} ${P(-16, -52)}`) + line(`M${P(16, -52)} Q${P(34, -66)} ${P(52, -52)}`) + `<ellipse cx="${cx}" cy="${cy + 38 * s}" rx="${16 * s}" ry="${20 * s}" fill="none" stroke="${INK}" stroke-width="${5 * s}"/>`; break;
      case "calm": f += line(`M${P(-48, -18)} Q${P(-34, -6)} ${P(-20, -18)}`) + line(`M${P(20, -18)} Q${P(34, -6)} ${P(48, -18)}`) + line(`M${P(-25, 30)} Q${P(0, 46)} ${P(25, 30)}`); break;
      case "silly": f += dot(-34, -18) + line(`M${P(20, -18)} L${P(48, -18)}`) + line(`M${P(-40, 22)} Q${P(0, 50)} ${P(40, 22)}`) + `<path d="M${P(-6, 36)} q${0 * s} ${30 * s} ${16 * s} ${30 * s} q${16 * s} 0 ${16 * s} ${-26 * s}" fill="#fff" stroke="${INK}" stroke-width="${4 * s}"/>`; break;
      case "tired": f += line(`M${P(-48, -14)} L${P(-20, -14)}`) + line(`M${P(20, -14)} L${P(48, -14)}`) + `<ellipse cx="${cx}" cy="${cy + 38 * s}" rx="${14 * s}" ry="${11 * s}" fill="none" stroke="${INK}" stroke-width="${4 * s}"/>` + `<text x="${cx + 62 * s}" y="${cy - 50 * s}" font-size="${34 * s}" font-weight="900" fill="${INK}">z</text>`; break;
      case "worried": f += eyes() + line(`M${P(-50, -42)} L${P(-20, -50)}`) + line(`M${P(50, -42)} L${P(20, -50)}`) + line(`M${P(-30, 40)} Q${P(-15, 30)} ${P(0, 40)} Q${P(15, 50)} ${P(30, 40)}`); break;
      case "proud": f += line(`M${P(-48, -14)} Q${P(-34, -28)} ${P(-20, -14)}`) + line(`M${P(20, -14)} Q${P(34, -28)} ${P(48, -14)}`) + line(`M${P(-45, 18)} Q${P(0, 60)} ${P(45, 18)}`) + `<path d="${starPath(cx + 70 * s, cy - 70 * s, 18 * s)}" fill="none" stroke="${INK}" stroke-width="${3 * s}"/>`; break;
    }
    return f;
  }
  function cutCards(cards, cols, rows, color) {
    const gx = M, gy = 130, gw = W - 2 * M, gh = H - gy - 60;
    const cw = gw / cols, ch = gh / rows;
    let s = "";
    cards.slice(0, cols * rows).forEach((c, i) => {
      const x = gx + (i % cols) * cw, y = gy + Math.floor(i / cols) * ch;
      s += `<rect x="${x + 6}" y="${y + 6}" width="${cw - 12}" height="${ch - 12}" rx="18" fill="#fff" stroke="${color}" stroke-width="3"/>`;
      s += c(x + cw / 2, y + ch / 2, cw - 12, ch - 12);
    });
    // dashed cut lines
    for (let i = 1; i < cols; i++) s += `<line x1="${gx + i * cw}" y1="${gy}" x2="${gx + i * cw}" y2="${gy + gh}" stroke="#DDD" stroke-dasharray="6 6"/>`;
    for (let j = 1; j < rows; j++) s += `<line x1="${gx}" y1="${gy + j * ch}" x2="${gx + gw}" y2="${gy + j * ch}" stroke="#DDD" stroke-dasharray="6 6"/>`;
    s += label("✂ cut along the dashed lines", W / 2, H - 34, 13, { fill: "#AAA", weight: 600 });
    return s;
  }
  function weekGrid(rows, x0, y0, rowH, color, firstColW) {
    const days = ["M", "T", "W", "T", "F", "S", "S"];
    const fc = firstColW || 330, colW = (W - 2 * M - fc) / 7;
    let s = days.map((d, i) => label(d, x0 + fc + colW * i + colW / 2, y0 - 12, 20, { fill: color, weight: 900 })).join("");
    rows.forEach((r, j) => {
      const y = y0 + j * rowH;
      s += `<rect x="${x0}" y="${y}" width="${W - 2 * M}" height="${rowH - 8}" rx="14" fill="${j % 2 ? "#FBFAF7" : "#fff"}" stroke="${LIGHT}" stroke-width="2"/>`;
      s += emoji(r[0], x0 + 38, y + (rowH - 8) / 2, Math.min(40, rowH * 0.5));
      s += `<text x="${x0 + 72}" y="${y + (rowH - 8) / 2 + 8}" font-size="${Math.min(24, rowH * 0.32)}" font-weight="800" fill="${INK}">${esc(r[1])}</text>`;
      days.forEach((_, i) => { const cs = Math.min(40, rowH * 0.5); s += `<rect x="${x0 + fc + colW * i + (colW - cs) / 2}" y="${y + (rowH - 8 - cs) / 2}" width="${cs}" height="${cs}" rx="10" fill="none" stroke="${GRAY}" stroke-width="2.5"/>`; });
    });
    return s;
  }

  // ---------- maze ----------
  function maze(cols, rows) {
    const cells = range(cols * rows).map(() => ({ v: false, w: [true, true, true, true] })); // top right bottom left
    const at = (x, y) => cells[y * cols + x];
    const stack = [[0, 0]]; at(0, 0).v = true;
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const n = [[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]].map(([dx, dy, a, b]) => [x + dx, y + dy, a, b]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < cols && ny < rows && !at(nx, ny).v);
      if (!n.length) { stack.pop(); continue; }
      const [nx, ny, a, b] = n[Math.floor(Math.random() * n.length)];
      at(x, y).w[a] = false; at(nx, ny).w[b] = false; at(nx, ny).v = true; stack.push([nx, ny]);
    }
    return { cols, rows, at };
  }

  // ---------- connect the dots shapes (0-100 space) ----------
  const DOTS = {
    star: range(10).map((i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 19 : 46; return [50 + r * Math.cos(a), 52 + r * Math.sin(a)]; }),
    heart: range(18).map((i) => { const t = Math.PI - (i / 18) * Math.PI * 2; return [50 + 2.6 * 16 * Math.pow(Math.sin(t), 3), 48 - 2.6 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }),
    house: [[22, 92], [22, 52], [12, 52], [50, 14], [88, 52], [78, 52], [78, 92], [60, 92], [60, 70], [40, 70], [40, 92]],
    fish: [[12, 50], [24, 36], [40, 28], [58, 28], [72, 36], [80, 44], [94, 30], [92, 50], [94, 70], [80, 56], [72, 64], [58, 72], [40, 72], [24, 64]],
    rocket: [[50, 6], [62, 22], [64, 62], [76, 78], [76, 92], [62, 82], [38, 82], [24, 92], [24, 78], [36, 62], [38, 22]]
  };

  // ---------- the catalog ----------
  const P = [];
  const add = (def) => P.push(def);

  // ===== Word Garden =====
  add({ id: "trace-letter", title: "Trace the letter", topicId: "literacy", ages: [3.5, 6], icon: "✏️",
    options: [{ k: "letter", type: "letter", def: "A" }],
    render(o, ctx) {
      const L = (o.letter || "A").toUpperCase(), l = L.toLowerCase(), w = ALPHA[L] || ["", ""];
      let s = outlineText(L + l, 300, 330, 230) + emoji(w[1], 620, 250, 140) + label(`${L} is for ${w[0]}`, 620, 370, 30, { weight: 900 });
      const rows = [[L, 470], [L, 590], [l, 710], [l, 830], [L + l, 950]];
      rows.forEach(([t, y]) => { s += guide(M, W - M, y, 100) + traceRow(t, y, 100); });
      return page(`Letter ${L}`, ctx.color, s, "Color the big letters, then trace the gray ones.");
    } });
  add({ id: "trace-name", title: "Trace my name", topicId: "literacy", ages: [3.5, 6.5], icon: "📛",
    options: [{ k: "name", type: "kidname" }],
    render(o, ctx) {
      const name = (o.name || "Name").trim() || "Name";
      const size = Math.min(110, Math.floor((W - 2 * M - 40) / (name.length * 0.68)));
      let s = outlineText(name, W / 2, 260, Math.min(160, size * 1.4));
      [430, 570, 710, 850].forEach((y, i) => { s += guide(M, W - M, y, size) + (i < 3 ? traceText(name, M + 20, y, size, { spacing: 6 }) : ""); });
      s += label("Now write it yourself on the last line!", W / 2, 960, 20, { fill: "#6B6875", weight: 700 });
      return page(`${name}'s name`, ctx.color, s, "Color your name, trace it, then write it on your own.");
    } });
  add({ id: "letter-color", title: "Letter coloring page", topicId: "literacy", ages: [2.5, 6], icon: "🖍️",
    options: [{ k: "letter", type: "letter", def: "B" }],
    render(o, ctx) {
      const L = (o.letter || "B").toUpperCase(), w = ALPHA[L] || ["", ""];
      let s = outlineText(L, 270, 560, 470, { sw: 6 }) + outlineText(L.toLowerCase(), 600, 560, 330, { sw: 6 });
      s += emoji(w[1], 220, 720, 120) + outlineText(w[0], 520, 750, 90, { sw: 3 });
      s += box(M, 820, W - 2 * M, 190, { dash: "10 8" }) + label(`Draw something else that starts with ${L}`, W / 2, 855, 20, { fill: "#8A8794", weight: 700 });
      return page(`${L} is for ${w[0]}`, ctx.color, s);
    } });
  add({ id: "first-sounds", title: "Match the first sound", topicId: "literacy", ages: [4, 6.5], icon: "🔗", fresh: true,
    render(o, ctx) {
      const letters = shuffle(Object.keys(ALPHA).filter((k) => !"XQ".includes(k))).slice(0, 5);
      const right = shuffle(letters);
      let s = "";
      letters.forEach((L, i) => {
        const y = 200 + i * 165;
        s += `<circle cx="150" cy="${y}" r="62" fill="#fff" stroke="${LIGHT}" stroke-width="3"/>` + emoji(ALPHA[L][1], 150, y, 80) + `<circle cx="240" cy="${y}" r="9" fill="${INK}"/>`;
        s += `<circle cx="${W - 240}" cy="${200 + i * 165}" r="9" fill="${INK}"/>` + outlineText(right[i] + right[i].toLowerCase(), W - 150, 200 + i * 165 + 32, 90, { sw: 3 });
      });
      return page("Match the first sound", ctx.color, s, "Say each picture's name. Draw a line to the letter it starts with.");
    } });
  add({ id: "rhyme-cards", title: "Rhyming match cards", topicId: "literacy", ages: [3.5, 6.5], icon: "🎵",
    render(o, ctx) {
      const pairs = [["cat", "🐱", "hat", "🎩"], ["bee", "🐝", "tree", "🌳"], ["star", "⭐", "car", "🚗"], ["mouse", "🐭", "house", "🏠"], ["goat", "🐐", "boat", "⛵"], ["snake", "🐍", "cake", "🎂"]];
      const cards = [];
      pairs.forEach((p) => { cards.push([p[0], p[1]], [p[2], p[3]]); });
      return page("Rhyme time", ctx.color, cutCards(cards.map((c) => (x, y, w, h) => emoji(c[1], x, y - 18, h * 0.42) + label(c[0], x, y + h * 0.34, 26, { weight: 900 })), 3, 4, ctx.color), "Cut out the cards. Find the pairs that rhyme, or play memory.");
    } });
  add({ id: "story-map", title: "Story retell map", topicId: "literacy", ages: [4, 8], icon: "📖",
    render(o, ctx) {
      const parts = [["🧑🏾", "Who was in the story?"], ["🏡", "Where did it happen?"], ["1️⃣", "First…"], ["2️⃣", "Then…"], ["3️⃣", "At the end…"], ["❤️", "My favorite part"]];
      let s = "";
      parts.forEach((p, i) => { const x = M + (i % 2) * ((W - 2 * M) / 2 + 8), y = 140 + Math.floor(i / 2) * 290, w = (W - 2 * M) / 2 - 8; s += box(x, y, w, 270) + emoji(p[0], x + 36, y + 36, 34) + label(p[1], x + 66, y + 44, 20, { anchor: "start", weight: 800 }); });
      return page("Tell the story", ctx.color, s, "After reading a book together, draw or write each part.");
    } });

  // ===== Number Lab =====
  add({ id: "number-trace", title: "Trace the number", topicId: "math", ages: [3, 6], icon: "🔢",
    options: [{ k: "num", type: "number", min: 0, max: 20, def: 3 }],
    render(o, ctx) {
      const n = Math.max(0, Math.min(20, +o.num || 0)), words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
      let s = outlineText(String(n), 230, 360, 260, { sw: 6 }) + label(words[n], 230, 420, 36, { weight: 900 });
      s += label(`Color ${n} star${n === 1 ? "" : "s"}`, 590, 170, 22, { weight: 800 });
      range(Math.max(10, n > 10 ? 20 : 10)).forEach((i) => { s += shape("star", 470 + (i % 5) * 60, 220 + Math.floor(i / 5) * 62, 22); });
      [560, 690].forEach((y) => { s += guide(M, W - M, y, 110) + traceRow(String(n), y, 110); });
      s += label("Ten frame: color one box for each", W / 2, 770, 20, { fill: "#6B6875" });
      const frames = n > 10 ? 2 : 1, cs = n > 10 ? 66 : 100, fw = cs * 5, gap = 40, fx = (W - frames * fw - (frames - 1) * gap) / 2;
      range(frames).forEach((f) => range(10).forEach((i) => { s += `<rect x="${fx + f * (fw + gap) + (i % 5) * cs}" y="${795 + Math.floor(i / 5) * cs}" width="${cs}" height="${cs}" fill="none" stroke="${INK}" stroke-width="3"/>`; }));
      return page(`Number ${n}`, ctx.color, s);
    } });
  add({ id: "count-circle", title: "Count and circle", topicId: "math", ages: [3, 6], icon: "🧮", fresh: true,
    options: [{ k: "max", type: "select", choices: [["5", "Up to 5"], ["10", "Up to 10"]], def: "10" }],
    render(o, ctx) {
      const max = +o.max || 10, things = shuffle(["🍎", "🐞", "⭐", "🐟", "🚗", "🌸", "🦆", "🍓", "🎈", "🐶"]);
      let s = "";
      range(6).forEach((i) => {
        const x = M + (i % 2) * ((W - 2 * M) / 2 + 8), y = 140 + Math.floor(i / 2) * 295, w = (W - 2 * M) / 2 - 8;
        const n = 1 + Math.floor(Math.random() * max);
        s += box(x, y, w, 280);
        range(n).forEach((k) => { s += emoji(things[i], x + 45 + (k % 5) * 63, y + 50 + Math.floor(k / 5) * 66, 46); });
        let choices = new Set([n]); while (choices.size < 3) { const d = 1 + Math.floor(Math.random() * max); choices.add(d); }
        [...choices].sort((a, b) => a - b).forEach((c, k) => { s += `<circle cx="${x + w / 2 - 90 + k * 90}" cy="${y + 225}" r="34" fill="none" stroke="${LIGHT}" stroke-width="2"/>` + label(c, x + w / 2 - 90 + k * 90, y + 238, 38, { weight: 900 }); });
      });
      return page("Count and circle", ctx.color, s, "Count the pictures in each box. Circle the right number.");
    } });
  add({ id: "patterns", title: "What comes next? Patterns", topicId: "math", ages: [3.5, 6.5], icon: "🔁", fresh: true,
    render(o, ctx) {
      const kinds = ["circle", "square", "triangle", "star", "heart", "diamond"];
      const types = [[0, 1], [0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2], [0, 0, 1, 1]];
      let s = "";
      types.forEach((t, r) => {
        const ks = shuffle(kinds), y = 190 + r * 140;
        range(8).forEach((i) => { const x = M + 50 + i * 90; s += i < 5 ? shape(ks[t[i % t.length]], x, y, 30) : box(x - 38, y - 38, 76, 76, { dash: "8 6", r: 12 }); });
        s += label(t.map((v) => "ABC"[v]).join(""), W - M - 10, y + 8, 20, { anchor: "end", fill: "#AAA" });
      });
      return page("What comes next?", ctx.color, s, "Say each pattern out loud, then draw the shapes that come next.");
    } });
  add({ id: "shapes-trace", title: "Trace the shapes", topicId: "math", ages: [2.5, 5], icon: "🔺",
    render(o, ctx) {
      const ks = ["circle", "square", "triangle", "rectangle", "star", "heart"];
      let s = "";
      ks.forEach((k, i) => { const x = M + 175 + (i % 2) * 360, y = 260 + Math.floor(i / 2) * 290; s += shape(k, x, y, 85, `fill="none" stroke="#9A97A3" stroke-width="5" stroke-dasharray="6 9" stroke-linecap="round" stroke-linejoin="round"`) + label(k, x, y + 135, 28, { weight: 900 }); });
      return page("Trace the shapes", ctx.color, s, "Trace each shape, say its name, then color it in.");
    } });
  add({ id: "ten-frames", title: "Ten frames (snack math)", topicId: "math", ages: [3, 6], icon: "🔟",
    render(o, ctx) {
      let s = "";
      range(4).forEach((f) => { const y = 160 + f * 215; s += label(`How many? ____`, W - M - 10, y + 30, 22, { anchor: "end" }); range(10).forEach((i) => { s += `<rect x="${M + (i % 5) * 95}" y="${y + Math.floor(i / 5) * 95}" width="95" height="95" fill="none" stroke="${INK}" stroke-width="3"/>`; }); });
      return page("Ten frames", ctx.color, s, "Put one snack (or a counter) in each box. How many? How many more to make 10?");
    } });

  add({ id: "share-mat", title: "Fair share mat", topicId: "math", ages: [3.5, 8], icon: "🍽️",
    options: [{ k: "n", type: "select", choices: [["2", "2 friends"], ["3", "3 friends"], ["4", "4 friends"]], def: "2" }],
    render(o, ctx) {
      const n = +o.n || 2, friends = ["🐻", "🐰", "🐶", "🐱"].slice(0, n);
      const cols = n <= 2 ? 1 : 2, rows = Math.ceil(n / cols), cw = (W - 2 * M) / cols, ch = (H - 260) / rows;
      let s = "";
      friends.forEach((f, i) => {
        const cx = M + cw * (i % cols) + cw / 2, cy = 170 + ch * Math.floor(i / cols) + ch / 2, r = Math.min(cw, ch) / 2 - 30;
        s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${GRAY}" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${r - 26}" fill="none" stroke="${LIGHT}" stroke-width="2"/>`;
        s += emoji(f, cx, cy - r - 6, 54);
      });
      s += label("Each friend gets ____", W / 2, H - 70, 26, { weight: 800 });
      return page("Fair share mat", ctx.color, s, "Lay this flat. Deal snacks or counters one at a time to each plate. Is it fair?");
    } });
  add({ id: "share-sheet", title: "Share it fairly", topicId: "math", ages: [4.5, 8], icon: "🍪", fresh: true,
    options: [{ k: "max", type: "select", choices: [["easy", "Easy (no leftovers)"], ["left", "With leftovers"]], def: "easy" }],
    render(o, ctx) {
      const treats = shuffle(["🍪", "🍓", "🍇", "🧁", "🍎", "🥕"]);
      let s = "";
      range(4).forEach((i) => {
        const y = 135 + i * 225, nf = 2 + Math.floor(Math.random() * 2), each = 2 + Math.floor(Math.random() * (nf === 2 ? 4 : 3));
        const left = o.max === "left" && Math.random() < 0.6 ? 1 : 0, total = nf * each + left;
        s += box(M, y, W - 2 * M, 210);
        range(total).forEach((k) => { s += emoji(treats[i], M + 40 + (k % 9) * 44, y + 40 + Math.floor(k / 9) * 46, 36); });
        range(nf).forEach((k) => { const cx = M + 120 + k * 150, cy = y + 150; s += `<circle cx="${cx}" cy="${cy}" r="48" fill="none" stroke="${GRAY}" stroke-width="3"/>`; });
        s += label(`${total} shared by ${nf} =`, W - M - 30, y + 120, 22, { anchor: "end", weight: 800 });
        s += label(`____ each${left ? ", ___ left" : ""}`, W - M - 30, y + 165, 22, { anchor: "end", weight: 700 });
      });
      return page("Share it fairly", ctx.color, s, "Draw the snacks on the plates, one at a time, until they're shared fairly. How many each?");
    } });
  add({ id: "groups-sheet", title: "Circle the groups", topicId: "math", ages: [4.5, 8], icon: "⭕", fresh: true,
    render(o, ctx) {
      const things = shuffle(["🐟", "⭐", "🐞", "🌸", "🍓", "🦆"]);
      let s = "";
      range(4).forEach((i) => {
        const y = 135 + i * 225, k = 2 + Math.floor(Math.random() * 3), g = 2 + Math.floor(Math.random() * 3), total = k * g;
        s += box(M, y, W - 2 * M, 210);
        s += label(`Circle groups of ${k}.`, M + 24, y + 38, 22, { anchor: "start", weight: 800 });
        const pos = shuffle(range(18)).slice(0, total);
        pos.forEach((p) => { s += emoji(things[i], M + 50 + (p % 6) * 64, y + 80 + Math.floor(p / 6) * 45 + ((p * 7) % 3) * 4, 36); });
        s += label("How many groups? ____", W - M - 24, y + 120, 22, { anchor: "end", weight: 700 });
      });
      return page("Circle the groups", ctx.color, s, "Draw a circle around each group. Then count the circles.");
    } });

  // ===== World Words =====
  add({ id: "word-cards", title: "Word cards with pronunciation", topicId: "languages", ages: [2, 12], icon: "🌍",
    options: [{ k: "lang", type: "lang", def: "yo" }],
    render(o, ctx) {
      const WD = window.SB_WORDS, lang = WD.languages.find((l) => l.id === o.lang) || WD.languages[0];
      const cards = WD.concepts.filter((c) => lang.words[c.id]).map((c) => (x, y, w, h) => {
        const t = lang.words[c.id];
        return emoji(c.icon, x, y - h * 0.24, h * 0.26) + label(t[0], x, y + h * 0.08, t[0].length > 14 ? 20 : 28, { weight: 900 }) +
          label(`say: ${t[1]}`, x, y + h * 0.25, 15, { fill: "#6B6875", weight: 700 }) + label(c.en, x, y + h * 0.38, 15, { fill: lang.color, weight: 800 });
      });
      return page(`${lang.name} words`, lang.color, cutCards(cards, 3, 4, lang.color), `${lang.native} · cut out, stick on things around the house, or play memory`);
    } });
  add({ id: "hello-chart", title: "Hello & thank you around the world", topicId: "languages", ages: [3, 12], icon: "👋",
    render(o, ctx) {
      const WD = window.SB_WORDS;
      let s = label("Language", M + 20, 160, 18, { anchor: "start", fill: "#6B6875" }) + label("👋 Hello", 380, 160, 18, { fill: "#6B6875" }) + label("🙏 Thank you", 640, 160, 18, { fill: "#6B6875" });
      WD.languages.forEach((l, i) => {
        const y = 180 + i * 118;
        s += `<rect x="${M}" y="${y}" width="${W - 2 * M}" height="106" rx="16" fill="${l.color}" fill-opacity=".08" stroke="${l.color}" stroke-width="2"/>`;
        s += label(l.name, M + 24, y + 50, 26, { anchor: "start", weight: 900, fill: l.color }) + label(l.native, M + 24, y + 80, 15, { anchor: "start", fill: "#6B6875", weight: 600 });
        [["hello", 380], ["thanks", 640]].forEach(([k, x]) => { s += label(l.words[k][0], x, y + 50, l.words[k][0].length > 12 ? 20 : 26, { weight: 900 }) + label("say: " + l.words[k][1], x, y + 80, 15, { fill: "#6B6875", weight: 700 }); });
      });
      return page("Hello around the world", ctx.color, s);
    } });

  // ===== Tinker & Wonder =====
  add({ id: "sink-float", title: "Sink or float chart", topicId: "science", ages: [3, 7], icon: "🛁",
    render(o, ctx) {
      let s = label("Thing we tested", 200, 160, 20) + label("I think…", 470, 160, 20) + label("It did…", 660, 160, 20);
      range(8).forEach((i) => { const y = 180 + i * 105; s += box(M, y, W - 2 * M, 92, { r: 14 }); [[420, "⬇️"], [520, "🛟"], [610, "⬇️"], [710, "🛟"]].forEach(([x, e]) => { s += `<circle cx="${x}" cy="${y + 46}" r="32" fill="none" stroke="${LIGHT}" stroke-width="2"/>` + emoji(e, x, y + 46, 34); }); });
      s += label("⬇️ = sinks   🛟 = floats   Circle one in each column", W / 2, 1035, 15, { fill: "#6B6875" });
      return page("Sink or float?", ctx.color, s, "Draw or write each thing. Guess first, then test it in water.");
    } });
  add({ id: "scavenger", title: "Nature scavenger hunt", topicId: "science", ages: [2, 8], icon: "🍃",
    render(o, ctx) {
      const items = [["🍃", "a leaf"], ["🌸", "a flower"], ["🐞", "a bug"], ["🪨", "something smooth"], ["🌳", "something rough"], ["🪵", "a stick"], ["🐦", "a bird"], ["☁️", "a cloud shape"], ["🔴", "something red"], ["🟡", "something yellow"], ["🐌", "a snail or worm"], ["🌲", "a pinecone or seed"]];
      let s = "";
      items.forEach((it, i) => { const x = M + (i % 2) * ((W - 2 * M) / 2 + 8), y = 150 + Math.floor(i / 2) * 140, w = (W - 2 * M) / 2 - 8; s += box(x, y, w, 124) + emoji(it[0], x + 62, y + 62, 60) + label(it[1], x + 118, y + 70, 24, { anchor: "start", weight: 800 }) + checkbox(x + w - 60, y + 42, 40); });
      return page("Nature scavenger hunt", ctx.color, s, "Check off each one you find on your walk.");
    } });
  add({ id: "build-plan", title: "Engineer's plan", topicId: "science", ages: [4, 9], icon: "📐",
    render(o, ctx) {
      let s = box(M, 140, W - 2 * M, 330) + label("1. My plan: draw what you will build", M + 20, 180, 22, { anchor: "start", weight: 800 });
      s += box(M, 490, W - 2 * M, 330) + label("2. What I built: draw it after", M + 20, 530, 22, { anchor: "start", weight: 800 });
      s += label("3. How tall?  ______ blocks", M + 20, 880, 22, { anchor: "start" }) + label("4. What would make it stronger?", M + 20, 940, 22, { anchor: "start" }) + writeLine(M + 20, 990, W - M);
      return page("Engineer's plan", ctx.color, s, "Plan it, build it, test it, make it better.");
    } });

  // ===== Code Club =====
  add({ id: "robot-cards", title: "Robot code cards", topicId: "tech", ages: [3.5, 7], icon: "🤖",
    render(o, ctx) {
      const c = [["⬆️", "forward"], ["⬆️", "forward"], ["⬆️", "forward"], ["⬆️", "forward"], ["↩️", "turn left"], ["↪️", "turn right"], ["↩️", "turn left"], ["↪️", "turn right"], ["🦘", "jump"], ["✋", "pick up"], ["🔁", "repeat"], ["🎉", "dance!"]];
      return page("Robot code cards", ctx.color, cutCards(c.map((k) => (x, y, w, h) => emoji(k[0], x, y - 20, h * 0.42) + label(k[1], x, y + h * 0.34, 26, { weight: 900 })), 3, 4, ctx.color), "Lay cards in a line to make a program. A grown-up is the robot!");
    } });
  add({ id: "robot-board", title: "Robot path board", topicId: "tech", ages: [4, 7], icon: "🗺️", fresh: true,
    render(o, ctx) {
      const n = 6, size = 112, x0 = (W - n * size) / 2, y0 = 170;
      const rocks = new Set(); while (rocks.size < 6) { const r = 1 + Math.floor(Math.random() * (n * n - 2)); rocks.add(r); }
      let s = "";
      range(n * n).forEach((i) => { const x = x0 + (i % n) * size, y = y0 + Math.floor(i / n) * size; s += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${(i + Math.floor(i / n)) % 2 ? "#F6F4EF" : "#fff"}" stroke="${LIGHT}" stroke-width="2"/>`; if (i === 0) s += emoji("🤖", x + size / 2, y + size / 2, 64); else if (i === n * n - 1) s += emoji("⭐", x + size / 2, y + size / 2, 64); else if (rocks.has(i)) s += emoji("🪨", x + size / 2, y + size / 2, 56); });
      s += label("Write your program here:", M, 900, 20, { anchor: "start", weight: 800 }) + range(10).map((i) => box(M + i * 72, 920, 62, 62, { r: 10, dash: "6 5" })).join("");
      return page("Help the robot reach the star", ctx.color, s, "Use the code cards to guide the robot around the rocks.");
    } });
  add({ id: "sequence-cards", title: "Put it in order cards", topicId: "tech", ages: [2.5, 6], icon: "🔢",
    options: [{ k: "seq", type: "select", choices: [["hands", "Washing hands"], ["teeth", "Brushing teeth"], ["seed", "Planting a seed"]], def: "hands" }],
    render(o, ctx) {
      const seqs = {
        hands: ["Washing hands", [["🚰", "Wet hands"], ["🧼", "Add soap"], ["👐", "Scrub, sing ABC"], ["💦", "Rinse"], ["🧻", "Dry"], ["😃", "All clean!"]]],
        teeth: ["Brushing teeth", [["🪥", "Get brush"], ["🧴", "Pea of paste"], ["😁", "Brush top"], ["😬", "Brush bottom"], ["💦", "Spit"], ["✨", "Sparkly!"]]],
        seed: ["Planting a seed", [["🪴", "Get a pot"], ["🟫", "Add soil"], ["🌰", "Push in seed"], ["💧", "Water"], ["☀️", "Sunny spot"], ["🌱", "It grows!"]]]
      };
      const [name, steps] = seqs[o.seq] || seqs.hands;
      return page(`${name}: what comes first?`, ctx.color, cutCards(steps.map((st, i) => (x, y, w, h) => emoji(st[0], x, y - 16, h * 0.36) + label(st[1], x, y + h * 0.3, 24, { weight: 900 }) + `<circle cx="${x - w / 2 + 30}" cy="${y - h / 2 + 30}" r="18" fill="none" stroke="${GRAY}" stroke-width="2"/>`), 3, 2, ctx.color), "Cut out the cards, mix them up, then put them in order. That's a program!");
    } });

  // ===== Our People & Places =====
  add({ id: "family-tree", title: "Family tree", topicId: "social", ages: [3, 10], icon: "🌳",
    render(o, ctx) {
      let s = `<path d="M380 1000 C 390 820, 360 700, 330 620 M436 1000 C 426 820, 456 700, 486 620" stroke="#B08968" stroke-width="18" fill="none" stroke-linecap="round"/>`;
      s += `<circle cx="408" cy="430" r="330" fill="#EEF7EC"/>`;
      const b = (x, y, w, t) => box(x - w / 2, y - 50, w, 100, { fill: "#fff", stroke: ctx.color, sw: 3 }) + label(t, x, y + 38, 14, { fill: "#AAA", weight: 700 });
      [[150, "Grandparent"], [320, "Grandparent"], [496, "Grandparent"], [666, "Grandparent"]].forEach(([x, t]) => { s += b(x, 250, 160, t); });
      [[260, "Parent"], [556, "Parent"]].forEach(([x, t]) => { s += b(x, 450, 220, t); });
      s += b(408, 650, 220, "Me") + b(165, 650, 200, "Sibling") + b(651, 650, 200, "Sibling");
      return page("Our family tree", ctx.color, s, "Write names or stick photos. Ask: where were they born? What do they love?");
    } });
  add({ id: "about-me", title: "All about me", topicId: "social", ages: [3, 8], icon: "🧒🏾",
    render(o, ctx) {
      let s = box(M, 140, 360, 420, { dash: "10 8" }) + label("This is me!", M + 180, 600, 22, { weight: 900 });
      const f = [["🎂", "I am ____ years old"], ["🎨", "Favorite color"], ["🍕", "Favorite food"], ["🐾", "Favorite animal"], ["⚽", "I love to"], ["👪", "My family"]];
      f.forEach((it, i) => { const y = 180 + i * 72; s += emoji(it[0], 470, y, 34) + label(it[1], 500, y + 8, 19, { anchor: "start", weight: 800 }) + writeLine(500, y + 40, W - M); });
      s += box(M, 650, W - 2 * M, 360) + label("When I grow up I want to…", M + 20, 690, 22, { anchor: "start", weight: 800 });
      return page("All about me", ctx.color, s);
    } });
  add({ id: "traditions", title: "Our traditions calendar", topicId: "social", ages: [3, 12], icon: "📅",
    render(o, ctx) {
      const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      let s = "";
      months.forEach((m, i) => { const x = M + (i % 3) * ((W - 2 * M) / 3), y = 140 + Math.floor(i / 3) * 225, w = (W - 2 * M) / 3 - 10; s += box(x, y, w, 212) + label(m, x + w / 2, y + 34, 20, { weight: 900, fill: ctx.color }) + [80, 120, 160].map((ly) => writeLine(x + 16, y + ly, x + w - 16)).join(""); });
      return page("Our family traditions", ctx.color, s, "Holidays, birthdays, foods and celebrations from our culture and others.");
    } });

  // ===== Money Tree =====
  add({ id: "coin-sort", title: "Coin sorting mat", topicId: "money", ages: [3.5, 7], icon: "🪙",
    render(o, ctx) {
      const coins = [["penny", "1¢", 64, "#C8835A"], ["nickel", "5¢", 72, "#A9A9A9"], ["dime", "10¢", 58, "#BDBDBD"], ["quarter", "25¢", 82, "#B0B0B0"]];
      let s = "";
      coins.forEach((c, i) => { const x = M + (i % 2) * ((W - 2 * M) / 2 + 8), y = 140 + Math.floor(i / 2) * 430, w = (W - 2 * M) / 2 - 8; s += box(x, y, w, 410) + `<circle cx="${x + w / 2}" cy="${y + 160}" r="${c[2] * 1.4}" fill="none" stroke="${c[3]}" stroke-width="5"/>` + label(c[1], x + w / 2, y + 175, 40, { weight: 900, fill: c[3] }) + label(c[0], x + w / 2, y + 340, 34, { weight: 900 }); });
      return page("Sort the coins", ctx.color, s, "Put each coin on its circle. Which is biggest? Which is worth the most?");
    } });
  add({ id: "jar-labels", title: "Save, spend, share jar labels", topicId: "money", ages: [4, 10], icon: "🫙",
    render(o, ctx) {
      const j = [["🐷", "SAVE", "for something big", "#3F8F5F"], ["🛍️", "SPEND", "for now", "#E8913A"], ["💝", "SHARE", "to help others", "#E0607E"]];
      let s = "";
      j.forEach((k, i) => { const y = 140 + i * 300; s += `<rect x="${M}" y="${y}" width="${W - 2 * M}" height="280" rx="40" fill="#fff" stroke="${k[3]}" stroke-width="6" stroke-dasharray="14 8"/>` + emoji(k[0], M + 140, y + 140, 120) + outlineText(k[1], 470, y + 160, 110, { font: HEAD, sw: 4 }) + label(k[2], 470, y + 225, 28, { fill: k[3], weight: 800 }); });
      return page("Our money jars", ctx.color, s, "Cut out and tape onto three clear jars.");
    } });
  add({ id: "price-tags", title: "Play store price tags", topicId: "money", ages: [3, 7], icon: "🏷️", fresh: true,
    render(o, ctx) {
      const prices = range(12).map(() => 1 + Math.floor(Math.random() * 10));
      return page("Play store price tags", ctx.color, cutCards(prices.map((p) => (x, y, w, h) => `<circle cx="${x - w / 2 + 30}" cy="${y - h / 2 + 30}" r="10" fill="none" stroke="${GRAY}" stroke-width="2"/>` + outlineText(p + "¢", x, y + 30, 90, { font: HEAD, sw: 3 })), 3, 4, ctx.color), "Cut out and stick on toys or pantry items. Pay with real or play coins.");
    } });

  // ===== Big Feelings =====
  add({ id: "feelings-color", title: "Feelings faces coloring", topicId: "feelings", ages: [2, 7], icon: "😊",
    render(o, ctx) {
      const f = ["happy", "sad", "mad", "scared", "surprised", "calm"];
      let s = "";
      f.forEach((k, i) => { const x = M + 175 + (i % 2) * 370, y = 290 + Math.floor(i / 2) * 270; s += face(k, x, y, 105) + label(k, x, y + 145, 30, { weight: 900 }); });
      return page("How do they feel?", ctx.color, s, "Color each face. Make the face too! When do you feel this way?");
    } });
  add({ id: "feelings-checkin", title: "Feelings check-in", topicId: "feelings", ages: [3, 9], icon: "🌡️",
    render(o, ctx) {
      const f = ["happy", "sad", "mad", "scared", "worried", "tired", "silly", "calm"];
      let s = label("Today I feel… (circle one or two)", M, 160, 22, { anchor: "start", weight: 900 });
      f.forEach((k, i) => { const x = M + 85 + (i % 4) * 180, y = 270 + Math.floor(i / 4) * 210; s += face(k, x, y, 70) + label(k, x, y + 100, 22, { weight: 800 }); });
      s += label("My body feels…", M, 690, 22, { anchor: "start", weight: 900 });
      [["🔥", "hot"], ["🫨", "shaky"], ["🪨", "heavy"], ["🎈", "light"], ["😮‍💨", "tight"]].forEach((b, i) => { s += emoji(b[0], M + 70 + i * 150, 750, 44) + label(b[1], M + 70 + i * 150, 800, 18); });
      s += label("What can help?", M, 870, 22, { anchor: "start", weight: 900 });
      [["🌸", "breathe"], ["🤗", "hug"], ["🖍️", "draw"], ["🏃🏾", "move"], ["🗣️", "talk"], ["🛋️", "rest"]].forEach((b, i) => { s += emoji(b[0], M + 60 + i * 125, 930, 44) + label(b[1], M + 60 + i * 125, 980, 18); });
      return page("Feelings check-in", ctx.color, s);
    } });
  add({ id: "calm-cards", title: "Calm-down cards", topicId: "feelings", ages: [2.5, 9], icon: "🧘🏾",
    render(o, ctx) {
      const c = [["🌸🕯️", "Smell the flower, blow the candle"], ["⭐", "Star breathing"], ["✊", "Squeeze tight, let go"], ["🖐️", "Count to five slowly"], ["🧸", "Hug a stuffy"], ["💧", "Drink some water"], ["🦘", "Jump 10 times"], ["🤫", "Quiet corner"], ["🗣️", "Tell a grown-up"]];
      return page("Calm-down cards", ctx.color, cutCards(c.map((k) => (x, y, w, h) => emoji(k[0], x, y - 26, h * 0.34) + label(k[1].length > 18 ? k[1].slice(0, k[1].lastIndexOf(" ", 18)) : k[1], x, y + h * 0.24, 18, { weight: 900 }) + (k[1].length > 18 ? label(k[1].slice(k[1].lastIndexOf(" ", 18) + 1), x, y + h * 0.24 + 24, 18, { weight: 900 }) : "")), 3, 3, ctx.color), "Cut out. Keep them on a ring or in the calm corner. Pick one when feelings get big.");
    } });
  add({ id: "star-breathing", title: "Star breathing", topicId: "feelings", ages: [3, 10], icon: "⭐",
    render(o, ctx) {
      const pts = range(10).map((i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 150 : 360; return [W / 2 + r * Math.cos(a), 600 + r * Math.sin(a)]; });
      let s = `<path d="${pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ")} Z" fill="none" stroke="${ctx.color}" stroke-width="10" stroke-linejoin="round"/>`;
      pts.forEach((p, i) => { const q = pts[(i + 9) % 10], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = mx - W / 2, dy = my - 600, d = Math.hypot(dx, dy) || 1; s += label(i % 2 === 0 ? "breathe in" : "breathe out", mx + dx / d * 34, my + dy / d * 34 + 6, 17, { fill: i % 2 === 0 ? ctx.color : "#6B6875", weight: 900 }); });
      s += `<circle cx="${pts[9][0]}" cy="${pts[9][1]}" r="14" fill="${INK}"/>` + label("start", pts[9][0] + 20, pts[9][1] + 44, 18, { weight: 900 });
      return page("Star breathing", ctx.color, s, "Trace the star with your finger. Breathe in going up, breathe out going down.");
    } });
  add({ id: "worry-clouds", title: "Thoughts are like clouds", topicId: "feelings", ages: [5, 10], icon: "☁️",
    render(o, ctx) {
      const cloud = (x, y, s) => `<path d="M${x - 140 * s} ${y + 40 * s} C ${x - 200 * s} ${y + 40 * s}, ${x - 200 * s} ${y - 50 * s}, ${x - 130 * s} ${y - 40 * s} C ${x - 120 * s} ${y - 110 * s}, ${x - 20 * s} ${y - 120 * s}, ${x} ${y - 60 * s} C ${x + 40 * s} ${y - 120 * s}, ${x + 150 * s} ${y - 100 * s}, ${x + 140 * s} ${y - 30 * s} C ${x + 210 * s} ${y - 30 * s}, ${x + 210 * s} ${y + 40 * s}, ${x + 140 * s} ${y + 40 * s} Z" fill="#fff" stroke="${INK}" stroke-width="4"/>`;
      let s = cloud(250, 280, 1) + cloud(560, 470, 0.95) + cloud(270, 660, 0.9);
      s += `<circle cx="640" cy="200" r="70" fill="none" stroke="#E5A823" stroke-width="5"/>` + range(8).map((i) => { const a = i * Math.PI / 4; return `<line x1="${640 + 85 * Math.cos(a)}" y1="${200 + 85 * Math.sin(a)}" x2="${640 + 115 * Math.cos(a)}" y2="${200 + 115 * Math.sin(a)}" stroke="#E5A823" stroke-width="5" stroke-linecap="round"/>`; }).join("");
      s += box(M, 820, W - 2 * M, 190) + label("Even with these clouds, something kind or brave I can do today is…", M + 20, 860, 20, { anchor: "start", weight: 800 });
      return page("Thoughts are like clouds", ctx.color, s, "Draw or write worries in the clouds. Clouds float by. You are the sky.");
    } });

  // ===== Strong Bodies =====
  add({ id: "rainbow-plate", title: "Rainbow plate tracker", topicId: "body", ages: [2, 10], icon: "🌈",
    render(o, ctx) {
      const rows = [["🍓", "Red"], ["🥕", "Orange"], ["🍌", "Yellow"], ["🥦", "Green"], ["🫐", "Blue & purple"], ["🍄", "White & brown"]];
      return page("Eat the rainbow", ctx.color, weekGrid(rows, M, 180, 140, ctx.color, 300), "Color a box each day you eat that color. Try something new!");
    } });
  add({ id: "move-dice", title: "Animal moves cards", topicId: "body", ages: [2, 7], icon: "🐸",
    render(o, ctx) {
      const c = [["🐸", "Hop like a frog"], ["🐻", "Crawl like a bear"], ["🦩", "Stand like a flamingo"], ["🐍", "Wiggle like a snake"], ["🦀", "Walk like a crab"], ["🐆", "Run like a cheetah"], ["🐧", "Waddle like a penguin"], ["🦘", "Jump like a kangaroo"], ["🐢", "Slow like a turtle"]];
      return page("Animal moves", ctx.color, cutCards(c.map((k) => (x, y, w, h) => emoji(k[0], x, y - 22, h * 0.42) + label(k[1], x, y + h * 0.33, 19, { weight: 900 })), 3, 3, ctx.color), "Pick a card and move! Take turns choosing.");
    } });

  // ===== My Body =====
  add({ id: "body-rules", title: "My body rules poster", topicId: "mybody", ages: [3, 8], icon: "🛡️",
    render(o, ctx) {
      const r = [["🙋🏾", "My body belongs to me."], ["✋", "I can say NO to touch I don't want."], ["🩱", "Private parts are the parts a swimsuit covers."], ["🎁", "No secrets, only surprises."], ["🗣️", "I tell a safe grown-up if something feels wrong."], ["❤️", "It is never my fault."]];
      let s = "";
      r.forEach((k, i) => { const y = 150 + i * 145; s += `<rect x="${M}" y="${y}" width="${W - 2 * M}" height="128" rx="24" fill="${ctx.color}" fill-opacity=".07" stroke="${ctx.color}" stroke-width="3"/>` + emoji(k[0], M + 70, y + 64, 64) + label(k[1], M + 130, y + 74, k[1].length > 36 ? 22 : 26, { anchor: "start", weight: 900 }); });
      return page("My body rules", ctx.color, s, "Read together often. Hang it somewhere the kids can see.");
    } });
  add({ id: "safe-grownups", title: "My safe grown-ups", topicId: "mybody", ages: [3, 8], icon: "🫶🏾",
    render(o, ctx) {
      let s = `<circle cx="${W / 2}" cy="560" r="110" fill="none" stroke="${INK}" stroke-width="4"/>` + label("ME", W / 2, 575, 40, { weight: 900 });
      range(5).forEach((i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5, x = W / 2 + 290 * Math.cos(a), y = 560 + 290 * Math.sin(a); s += `<line x1="${W / 2 + 110 * Math.cos(a)}" y1="${560 + 110 * Math.sin(a)}" x2="${x - 95 * Math.cos(a)}" y2="${y - 95 * Math.sin(a)}" stroke="${GRAY}" stroke-width="3" stroke-dasharray="8 6"/><circle cx="${x}" cy="${y}" r="95" fill="#fff" stroke="${ctx.color}" stroke-width="4"/>`; });
      s += label("If something feels wrong, I can tell any of them.", W / 2, 1000, 20, { weight: 800 });
      return page("My safe grown-ups", ctx.color, s, "Draw or write five grown-ups you can always tell.");
    } });
  add({ id: "ask-first", title: "Ask first cards", topicId: "mybody", ages: [2.5, 6], icon: "🤗",
    render(o, ctx) {
      const c = [["🤗", "Hug?"], ["✋", "High five?"], ["👊", "Fist bump?"], ["👋", "Wave?"], ["🙅🏾", "No, thank you!"], ["👍", "Yes, please!"]];
      return page("Ask first", ctx.color, cutCards(c.map((k) => (x, y, w, h) => emoji(k[0], x, y - 26, h * 0.44) + label(k[1], x, y + h * 0.33, 30, { weight: 900 })), 3, 2, ctx.color), "Hold up a card to ask. Both yes and no are OK answers.");
    } });

  // ===== Home Crew =====
  const ROUTINES = {
    morning: ["Morning routine", [["🌞", "Wake up"], ["🚽", "Potty"], ["🪥", "Brush teeth"], ["👕", "Get dressed"], ["🥣", "Breakfast"], ["👟", "Shoes on"]]],
    bedtime: ["Bedtime routine", [["🛁", "Bath"], ["🌙", "Pajamas"], ["🪥", "Brush teeth"], ["🚽", "Potty"], ["📖", "Book"], ["🎵", "Song & hugs"], ["😴", "Sleep"]]],
    afternoon: ["After school", [["🧼", "Wash hands"], ["🍎", "Snack"], ["🌳", "Play outside"], ["🧸", "Tidy up"], ["📚", "Read together"]]]
  };
  add({ id: "routine-chart", title: "Routine chart", topicId: "home", ages: [2, 8], icon: "🗓️",
    options: [{ k: "routine", type: "select", choices: [["morning", "Morning"], ["bedtime", "Bedtime"], ["afternoon", "After school"]], def: "bedtime" }],
    render(o, ctx) { const [t, rows] = ROUTINES[o.routine] || ROUTINES.bedtime; return page(t, ctx.color, weekGrid(rows, M, 180, Math.min(140, 830 / rows.length), ctx.color), "Check each step as you do it. Same order every day."); } });
  add({ id: "chore-chart", title: "Chore chart by age", topicId: "home", ages: [2, 8], icon: "🧹",
    options: [{ k: "age", type: "select", choices: [["2", "Ages 2–3"], ["4", "Ages 4–5"], ["6", "Ages 6–8"]], def: "4" }],
    render(o, ctx) {
      const lists = { 2: [["🧸", "Toys in the bin"], ["🧺", "Clothes in hamper"], ["🧽", "Wipe a spill"], ["🍽️", "Napkins to table"], ["🐾", "Help feed a pet"]], 4: [["🛏️", "Make my bed"], ["🍽️", "Set the table"], ["🧦", "Match socks"], ["🪴", "Water plants"], ["🛒", "Unpack groceries"], ["🧹", "Sweep with a small broom"]], 6: [["🍽️", "Clear my dishes"], ["👕", "Fold my clothes"], ["🗑️", "Take out recycling"], ["🥪", "Help pack lunch"], ["🧹", "Sweep the floor"], ["🐶", "Pet water & food"]] };
      return page("My helper chart", ctx.color, weekGrid(lists[o.age] || lists[4], M, 180, 135, ctx.color), "Helping is how we take care of our home together.");
    } });
  add({ id: "sticker-chart", title: "Sticker reward chart", topicId: "home", ages: [2, 8], icon: "⭐",
    render(o, ctx) {
      let s = label("My goal:", M, 170, 24, { anchor: "start", weight: 900 }) + writeLine(M + 120, 172, W - M);
      range(20).forEach((i) => { s += `<circle cx="${M + 72 + (i % 5) * 150}" cy="${300 + Math.floor(i / 5) * 150}" r="56" fill="none" stroke="${ctx.color}" stroke-width="4" stroke-dasharray="${i % 5 === 4 ? "0" : "10 7"}"/>` + label(i + 1, M + 72 + (i % 5) * 150, 300 + Math.floor(i / 5) * 150 + 10, 22, { fill: "#CCC" }); });
      s += emoji("🎉", M + 40, 930, 50) + label("When I fill it, we will:", M + 85, 940, 24, { anchor: "start", weight: 900 }) + writeLine(M + 85, 990, W - M);
      return page("My sticker chart", ctx.color, s);
    } });

  // ===== Us =====
  add({ id: "rose-thorn-bud", title: "Rose, thorn, bud journal", topicId: "us", ages: [3, 18], icon: "🌹",
    render(o, ctx) {
      const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
      let s = [["🌹", "Rose: a good part"], ["🌵", "Thorn: a hard part"], ["🌱", "Bud: looking forward to"]].map((h, i) => emoji(h[0], 230 + i * 190, 150, 34) + label(h[1], 230 + i * 190, 190, 14, { fill: "#6B6875" })).join("");
      days.forEach((d, j) => { const y = 210 + j * 118; s += label(d, M, y + 64, 18, { anchor: "start", weight: 800 }); range(3).forEach((i) => { s += box(140 + i * 190, y, 178, 106, { r: 12 }); }); });
      return page("Rose, thorn, bud", ctx.color, s, "At dinner, everyone shares. Write or draw a few words.");
    } });
  add({ id: "kindness-bingo", title: "Kindness bingo", topicId: "us", ages: [3, 10], icon: "💛",
    render(o, ctx) {
      const acts = shuffle([["🧸", "Shared a toy"], ["🙏", "Said thank you"], ["🧹", "Helped clean up"], ["🤗", "Asked for a hug"], ["💌", "Made a card"], ["👩🏾‍🍳", "Helped cook"], ["🌟", "Said something nice"], ["🤝", "Included someone"], ["🐾", "Cared for an animal"], ["🎁", "Gave a surprise"], ["🙋🏾", "Helped a sibling"], ["😊", "Smiled at someone"], ["🧃", "Got someone a drink"], ["📖", "Read to someone"], ["🪴", "Watered a plant"]]);
      acts.splice(12, 0, ["❤️", "FREE"]);
      const size = 172, x0 = (W - 4 * size) / 2;
      let s = "";
      acts.slice(0, 16).forEach((a, i) => { const x = x0 + (i % 4) * size, y = 150 + Math.floor(i / 4) * size; s += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#fff" stroke="${ctx.color}" stroke-width="3"/>` + emoji(a[0], x + size / 2, y + 62, 54) + label(a[1], x + size / 2, y + 135, 17, { weight: 800 }); });
      s += label("Color a square for each kindness. Four in a row wins a family treat!", W / 2, 900, 18, { fill: "#6B6875" });
      return page("Kindness bingo", ctx.color, s);
    } });

  // ===== Make Studio =====
  add({ id: "mandala", title: "Mandala coloring page", topicId: "make", ages: [4, 18], icon: "🌀", fresh: true,
    render(o, ctx) {
      const cx = W / 2, cy = 590;
      let s = "";
      const rings = 5 + Math.floor(Math.random() * 2);
      for (let r = rings; r >= 1; r--) {
        const R = r * 68, n = 6 + r * 2 + (Math.random() < .5 ? 0 : 2), kind = Math.floor(Math.random() * 3);
        s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
        range(n).forEach((i) => {
          const a = i * 2 * Math.PI / n, x = cx + (R - 34) * Math.cos(a), y = cy + (R - 34) * Math.sin(a);
          if (kind === 0) s += `<circle cx="${x}" cy="${y}" r="${Math.min(28, R * Math.PI / n * 0.7)}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
          else if (kind === 1) s += `<ellipse cx="${x}" cy="${y}" rx="30" ry="${Math.min(14, R * Math.PI / n * 0.5)}" transform="rotate(${a * 180 / Math.PI} ${x} ${y})" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
          else s += `<path d="${heartPath(x, y, Math.min(16, R * Math.PI / n * 0.45))}" transform="rotate(${a * 180 / Math.PI + 90} ${x} ${y})" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
        });
      }
      s += `<path d="${starPath(cx, cy, 40)}" fill="none" stroke="${INK}" stroke-width="3"/>`;
      return page("Color the mandala", ctx.color, s, "Color slowly and notice how calm your body feels.");
    } });
  add({ id: "maze", title: "Maze", topicId: "make", ages: [3, 10], icon: "🌀", fresh: true,
    options: [{ k: "level", type: "select", choices: [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]], def: "easy" }],
    render(o, ctx) {
      const dims = { easy: [6, 7], medium: [10, 12], hard: [15, 18] }[o.level] || [6, 7];
      const m = maze(dims[0], dims[1]);
      const cs = Math.min((W - 2 * M - 40) / m.cols, (H - 280) / m.rows), x0 = (W - cs * m.cols) / 2, y0 = 170;
      let p = "";
      for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) {
        const c = m.at(x, y), X = x0 + x * cs, Y = y0 + y * cs;
        if (c.w[0] && !(x === 0 && y === 0)) p += `M${X} ${Y}h${cs}`;
        if (c.w[3]) p += `M${X} ${Y}v${cs}`;
        if (y === m.rows - 1 && c.w[2] && !(x === m.cols - 1)) p += `M${X} ${Y + cs}h${cs}`;
        if (x === m.cols - 1 && c.w[1]) p += `M${X + cs} ${Y}v${cs}`;
      }
      if (m.at(m.cols - 1, m.rows - 1).w[2]) { /* exit gap at bottom-right */ }
      const pair = [["🐰", "🥕"], ["🐶", "🦴"], ["🐝", "🌸"], ["🚀", "🌙"], ["🐟", "🪸"]][Math.floor(Math.random() * 5)];
      let s = `<path d="${p}" stroke="${INK}" stroke-width="${o.level === "hard" ? 4 : 6}" stroke-linecap="round" fill="none"/>`;
      s += emoji(pair[0], x0 + cs / 2, y0 - 34, 50) + emoji(pair[1], x0 + cs * (m.cols - 0.5), y0 + cs * m.rows + 36, 50);
      return page("Find the way!", ctx.color, s, `Help the ${pair[0]} get to the ${pair[1]}.`);
    } });
  add({ id: "dot-to-dot", title: "Connect the dots", topicId: "make", ages: [3.5, 7], icon: "✍️",
    options: [{ k: "shape", type: "select", choices: [["star", "Star"], ["heart", "Heart"], ["house", "House"], ["fish", "Fish"], ["rocket", "Rocket"]], def: "star" }],
    render(o, ctx) {
      const pts = DOTS[o.shape] || DOTS.star, x0 = 108, y0 = 150, sc = 6;
      let s = "";
      pts.forEach((p, i) => { const x = x0 + p[0] * sc, y = y0 + p[1] * sc; s += `<circle cx="${x}" cy="${y}" r="${i ? 7 : 11}" fill="${i ? INK : ctx.color}"/>` + label(i + 1, x + 22, y - 12, 22, { weight: 900 }); });
      s += label("Start at 1. When you reach the last dot, go back to 1!", W / 2, 1000, 18, { fill: "#6B6875" });
      return page("Connect the dots", ctx.color, s, "Count as you go, then color your picture.");
    } });
  add({ id: "comic", title: "Make your own comic / TV show plan", topicId: "make", ages: [4, 12], icon: "🎬",
    render(o, ctx) {
      let s = label("Our show is called:", M, 165, 22, { anchor: "start", weight: 900 }) + writeLine(M + 230, 167, W - M);
      range(6).forEach((i) => { const x = M + (i % 2) * ((W - 2 * M) / 2 + 8), y = 200 + Math.floor(i / 2) * 270, w = (W - 2 * M) / 2 - 8; s += box(x, y, w, 200, { r: 8, stroke: INK, sw: 3 }) + label(`Scene ${i + 1}`, x + 14, y + 26, 14, { anchor: "start", fill: "#AAA" }) + writeLine(x, y + 235, x + w); });
      return page("Our show / comic", ctx.color, s, "Draw each scene, then film it on the phone and add the link in the app.");
    } });

  // ===== Who We Are =====
  add({ id: "values-poster", title: "Our family values poster", topicId: "values", ages: [4, 18], icon: "🏡",
    render(o, ctx) {
      let s = outlineText("Our family is…", W / 2, 230, 80, { font: HEAD, sw: 3 });
      range(5).forEach((i) => { const y = 300 + i * 145; s += `<path d="M${M + 40} ${y} h${W - 2 * M - 80} l30 50 l-30 50 h-${W - 2 * M - 80} l-30 -50 Z" fill="#fff" stroke="${ctx.color}" stroke-width="4"/>` + emoji(["💛", "🦁", "🔍", "🤝", "🌱"][i], M + 90, y + 50, 46); });
      return page("Our family values", ctx.color, s, "Pick 3 to 5 words together (kind, brave, curious…). Write them in the banners and decorate.");
    } });
  add({ id: "proud-of", title: "I'm proud of… certificate", topicId: "values", ages: [2, 12], icon: "🏅",
    render(o, ctx) {
      let s = `<rect x="${M + 10}" y="150" width="${W - 2 * M - 20}" height="${H - 260}" rx="30" fill="none" stroke="${ctx.color}" stroke-width="10"/><rect x="${M + 30}" y="170" width="${W - 2 * M - 60}" height="${H - 300}" rx="20" fill="none" stroke="${ctx.color}" stroke-width="2"/>`;
      s += emoji("🏅", W / 2, 300, 110) + outlineText("Super Effort!", W / 2, 470, 90, { font: HEAD, sw: 3 }) + label("This is for", W / 2, 560, 26) + writeLine(180, 630, W - 180) + label("for working hard at", W / 2, 700, 26) + writeLine(180, 770, W - 180) + label("We are so proud of you!", W / 2, 860, 30, { weight: 900, fill: ctx.color });
      return page("Certificate", ctx.color, s);
    } });

  // Which printables go with which starter activity.
  const FOR_ACTIVITY = {
    "a-lit-1": ["trace-letter", "letter-color", "first-sounds"], "a-lit-2": ["story-map"], "a-lit-3": ["rhyme-cards"], "a-lit-4": ["trace-name", "letter-color"],
    "a-math-1": ["count-circle", "number-trace"], "a-math-2": ["ten-frames", "share-mat"], "a-math-4": ["share-mat", "share-sheet"], "a-math-5": ["groups-sheet"], "a-math-6": ["ten-frames"], "a-math-7": ["share-mat", "share-sheet"], "a-math-3": ["patterns"], "a-color-1": ["shapes-trace"],
    "a-lang-1": ["hello-chart", "word-cards"], "a-lang-2": ["word-cards"], "a-lang-3": ["word-cards", "hello-chart"],
    "a-sci-1": ["sink-float"], "a-sci-2": ["build-plan"], "a-sci-3": ["scavenger"],
    "a-tech-1": ["robot-cards", "robot-board"], "a-tech-3": ["sequence-cards"],
    "a-soc-1": ["family-tree"], "a-soc-2": ["traditions"], "a-soc-4": ["about-me"],
    "a-money-1": ["price-tags", "coin-sort"], "a-money-2": ["jar-labels"],
    "a-feel-1": ["feelings-color", "feelings-checkin"], "a-feel-2": ["star-breathing", "calm-cards"], "a-feel-3": ["feelings-checkin", "calm-cards"], "a-feel-4": ["worry-clouds"],
    "a-body-1": ["move-dice"], "a-body-2": ["rainbow-plate"], "a-body-3": ["routine-chart"],
    "a-mybody-1": ["body-rules"], "a-mybody-2": ["body-rules", "safe-grownups"], "a-mybody-3": ["ask-first"],
    "a-home-1": ["chore-chart", "sticker-chart"], "a-home-2": ["sequence-cards"], "a-home-3": ["chore-chart"],
    "a-us-1": ["sticker-chart"], "a-us-2": ["kindness-bingo"], "a-us-3": ["rose-thorn-bud"],
    "a-make-1": ["comic"], "a-make-2": ["mandala", "letter-color", "feelings-color"], "a-make-3": ["dot-to-dot"],
    "a-val-1": ["values-poster"], "a-val-2": ["kindness-bingo", "proud-of"],
    "a-make-4": ["maze", "dot-to-dot", "mandala"], "a-feel-5": ["feelings-checkin"]
  };

  window.SBPrint = {
    all: P,
    get: (id) => P.find((p) => p.id === id),
    forActivity: (aid) => (FOR_ACTIVITY[aid] || []).map((id) => P.find((p) => p.id === id)).filter(Boolean),
    render(id, opts, ctx) { const p = P.find((x) => x.id === id); return p ? p.render(opts || {}, ctx || { color: "#3F8F5F" }) : ""; },
    defaults(p, kidName) {
      const o = {};
      (p.options || []).forEach((op) => { o[op.k] = op.type === "kidname" ? (kidName || "") : op.def; });
      return o;
    },
    ALPHA
  };
})();
