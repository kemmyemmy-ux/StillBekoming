/*
  StillBekoming app: screens and navigation.
  Plain JavaScript, no frameworks, so it keeps working for years.
*/
(function () {
  const S = window.Store;
  const SEED = window.SB_SEED;
  const app = document.getElementById("app");
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = () => new Date().toISOString().slice(0, 10);
  const fmtDate = (d) => d ? new Date(d + "T12:00:00").toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) : "";
  const avg = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const stars = (n) => n == null ? '<span class="muted">not rated</span>' : `<span class="stars" title="${n.toFixed(1)} of 5">${"★".repeat(Math.round(n))}${"☆".repeat(5 - Math.round(n))}</span>`;

  // ---------- data helpers ----------
  const kids = () => S.all("kids").sort((a, b) => (a.birthdate || "").localeCompare(b.birthdate || ""));
  const topics = () => S.all("topics").filter((t) => !t.archived);
  const topic = (id) => S.get("topics", id) || { name: "Unsorted", icon: "📁", color: "#888", label: "" };
  const kidAge = (k) => S.ageYears(k.birthdate);
  const logsFor = (activityId) => S.all("logs").filter((l) => l.activityId === activityId);
  function scoreFor(activityId, kidId) {
    const ls = logsFor(activityId).filter((l) => !kidId || (l.kidIds || []).includes(kidId));
    return avg(ls.map(S.scoreOf).filter((x) => x != null));
  }
  function activitiesForKid(k) {
    const age = kidAge(k);
    return S.all("activities").filter((a) => S.fits(a, age) && !topic(a.topicId).archived);
  }
  function statusOf(kidId, milestoneId) {
    return S.all("mstatus").find((m) => m.kidId === kidId && m.milestoneId === milestoneId);
  }
  function weekStart(d) {
    const x = d ? new Date(d + "T12:00:00") : new Date();
    const day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day);
    return x.toISOString().slice(0, 10);
  }
  function addDays(iso, n) { const x = new Date(iso + "T12:00:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }

  // Suggest activities for a kid: age-fit, not done in the last 5 days, higher ratings first, with variety.
  function suggestions(k, n) {
    const recent = new Set(S.all("logs").filter((l) => (l.kidIds || []).includes(k.id) && l.date >= addDays(today(), -5)).map((l) => l.activityId));
    const pool = activitiesForKid(k).filter((a) => !recent.has(a.id)).map((a) => {
      const s = scoreFor(a.id, k.id);
      return { a, w: (s == null ? 3.5 : s) + Math.random() * 2.2 };
    }).sort((x, y) => y.w - x.w);
    const out = [], usedTopics = new Set();
    for (const p of pool) { if (out.length >= n) break; if (!usedTopics.has(p.a.topicId)) { out.push(p.a); usedTopics.add(p.a.topicId); } }
    return out;
  }

  // ---------- layout ----------
  const NAV = [
    ["#/", "🏡", "Home"], ["#/topics", "🧭", "Topics"], ["#/kids", "👧🏾", "Kids"], ["#/printables", "🖨️", "Printables"],
    ["#/library", "📚", "Library"], ["#/review", "📈", "Review", "desk"], ["#/settings", "⚙️", "Settings"]
  ];
  function shell(active, body, opts) {
    opts = opts || {};
    const sync = S.syncStatus;
    return `
      <header class="topbar">
        <a href="#/" class="brand"><span class="brand-mark">🌱</span><span>Still<b>Bekoming</b></span></a>
        <nav class="topnav">${NAV.map((n) => `<a href="${n[0]}" class="${active === n[0] ? "on" : ""}">${n[2]}</a>`).join("")}</nav>
        <div class="top-actions">
          <span class="sync-dot ${esc(sync.state)}" title="${esc(sync.message || "Saved on this device")}"></span>
          <a class="btn play-btn" href="#/play">▶ Play mode</a>
        </div>
      </header>
      <main class="page ${opts.wide ? "wide" : ""}">${body}</main>
      <nav class="bottomnav">${NAV.filter((n) => !n[3]).map((n) => `<a href="${n[0]}" class="${active === n[0] ? "on" : ""}"><span>${n[1]}</span>${n[2]}</a>`).join("")}</nav>`;
  }

  function kidChip(k, extra) {
    return `<span class="kid-chip" style="--kc:${esc(k.color || "#6C63FF")}"><span class="kid-emoji">${esc(k.emoji || "🙂")}</span>${esc(k.name)}${extra ? `<small>${extra}</small>` : ""}</span>`;
  }
  function activityCard(a, k) {
    const t = topic(a.topicId);
    const sc = scoreFor(a.id, k && k.id);
    return `<a class="act-card" href="#/activity/${esc(a.id)}" style="--tc:${esc(t.color)}">
      <div class="act-top"><span class="act-topic">${t.icon} ${esc(t.name)}</span>${a.play ? '<span class="tag play">Play</span>' : ""}${a.binder ? '<span class="tag">Binder</span>' : ""}</div>
      <div class="act-title">${esc(a.title)}</div>
      <div class="act-meta">${esc(a.format || "")} · ages ${a.ages ? a.ages[0] + "–" + a.ages[1] : "any"}</div>
      ${sc != null ? `<div class="act-score">${stars(sc)}</div>` : ""}</a>`;
  }

  // ---------- screens ----------
  const R = {};

  R.home = function () {
    const ks = kids();
    if (!ks.length) return shell("#/", welcome());
    const ws = weekStart();
    const plans = S.all("plans").filter((p) => p.date >= ws && p.date < addDays(ws, 7)).sort((a, b) => a.date.localeCompare(b.date));
    const recentLogs = S.all("logs").sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.updatedAt - a.updatedAt).slice(0, 5);
    const weekLogs = S.all("logs").filter((l) => l.date >= ws).length;
    const hour = new Date().getHours();
    const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    return shell("#/", `
      <section class="hero">
        <div><h1>${hello}</h1><p class="muted">${new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })} · ${weekLogs} thing${weekLogs === 1 ? "" : "s"} done together this week</p></div>
        <div class="hero-kids">${ks.map((k) => `<a href="#/kid/${k.id}">${kidChip(k, esc(S.ageLabel(k.birthdate)))}</a>`).join("")}</div>
      </section>

      <section class="card">
        <div class="card-head"><h2>This week</h2><a class="btn ghost small" href="#/plan">+ Plan something</a></div>
        ${plans.length ? `<ul class="plan-list">${plans.map((p) => {
          const a = S.get("activities", p.activityId); if (!a) return "";
          const pk = ks.filter((k) => (p.kidIds || []).includes(k.id));
          return `<li class="${p.done ? "done" : ""}"><span class="plan-day">${new Date(p.date + "T12:00:00").toLocaleDateString([], { weekday: "short" })}</span>
            <a href="#/activity/${a.id}" class="plan-title">${topic(a.topicId).icon} ${esc(a.title)}</a>
            <span class="plan-kids">${pk.map((k) => esc(k.emoji || k.name[0])).join(" ")}</span>
            ${p.done ? '<span class="tag ok">Done</span>' : `<a class="btn small" href="#/log?activity=${a.id}&plan=${p.id}">Done? Rate it</a>`}</li>`;
        }).join("")}</ul>` : `<p class="muted">Nothing planned yet. Pick a couple of ideas below, or tap "Plan something."</p>`}
      </section>

      <section class="grid-2">
        ${ks.map((k) => `<div class="card">
          <div class="card-head"><h2>Ideas for ${esc(k.name)}</h2><span class="muted small">${esc(S.bandFor(kidAge(k)).label)}</span></div>
          <div class="act-list">${suggestions(k, 4).map((a) => activityCard(a, k)).join("") || '<p class="muted">No activities fit this age yet. Add some in the Library.</p>'}</div>
        </div>`).join("")}
      </section>

      <section class="quick-row">
        <a class="quick" href="#/printables"><span>🖨️</span>Printables</a>
        <a class="quick" href="#/voice"><span>🎙️</span>Record my voice</a>
        <a class="quick" href="#/words"><span>🌍</span>World Words</a>
        <a class="quick" href="#/review"><span>📈</span>Year review</a>
      </section>

      <section class="card">
        <div class="card-head"><h2>Recently</h2><a class="btn ghost small" href="#/log">+ Log an activity</a></div>
        ${recentLogs.length ? `<ul class="log-list">${recentLogs.map(logRow).join("")}</ul>` : '<p class="muted">When you do something together, log it with a rating so you can see what works.</p>'}
      </section>`);
  };

  function logRow(l) {
    const a = S.get("activities", l.activityId);
    const ks = kids().filter((k) => (l.kidIds || []).includes(k.id));
    return `<li><span class="log-date">${fmtDate(l.date)}</span>
      <span class="log-title">${a ? `<a href="#/activity/${a.id}">${topic(a.topicId).icon} ${esc(a.title)}</a>` : "(removed activity)"}</span>
      <span class="plan-kids">${ks.map((k) => esc(k.emoji || "")).join(" ")}</span>
      ${l.kidRating ? `<span class="face">${["", "😕", "🙂", "😀"][l.kidRating]}</span>` : ""}${l.rating ? stars(l.rating) : ""}
      ${l.note ? `<div class="log-note">${esc(l.note)}</div>` : ""}</li>`;
  }

  function welcome() {
    return `<section class="welcome card">
      <div class="welcome-mark">🌱</div>
      <h1>Welcome to StillBekoming</h1>
      <p>A living guide for growing up, for the kids and for you. Start by adding your children. Their ages decide which milestones and activities you see, and everything moves forward as they grow.</p>
      <a class="btn big" href="#/kid-edit/new">Add your first child</a>
      <p class="muted small">Using another device already? Go to <a href="#/settings">Settings → Sync</a> to connect it to your Google Sheet first.</p>
    </section>`;
  }

  R.topics = function () {
    const ks = kids();
    return shell("#/topics", `
      <div class="page-head"><h1>Topics</h1><a class="btn ghost small" href="#/settings#topics">Rename or add topics</a></div>
      <div class="topic-grid">${topics().map((t) => {
        const acts = S.all("activities").filter((a) => a.topicId === t.id);
        const fitting = ks.length ? acts.filter((a) => ks.some((k) => S.fits(a, kidAge(k)))) : acts;
        const ids = new Set(acts.map((a) => a.id));
        const ls = S.all("logs").filter((l) => ids.has(l.activityId));
        const sc = avg(ls.map(S.scoreOf).filter((x) => x != null));
        const last = ls.map((l) => l.date).sort().pop();
        return `<a class="topic-card" href="#/topic/${t.id}" style="--tc:${esc(t.color)}">
          <span class="topic-icon">${t.icon}</span>
          <span class="topic-name">${esc(t.name)}</span>
          <span class="topic-label">${esc(t.label)}</span>
          <span class="topic-stats">${fitting.length} ideas · ${ls.length} done${last ? " · last " + fmtDate(last) : ""}</span>
          ${sc != null ? `<span class="topic-score">${stars(sc)}</span>` : ""}</a>`;
      }).join("")}</div>`, { wide: true });
  };

  R.topic = function (id) {
    const t = S.get("topics", id);
    if (!t) return shell("#/topics", "<p>Topic not found.</p>");
    const ks = kids();
    const acts = S.all("activities").filter((a) => a.topicId === id).sort((a, b) => (a.ages || [0])[0] - (b.ages || [0])[0]);
    const ms = S.all("milestones").filter((m) => m.topicId === id);
    const bandsInUse = ks.length ? [...new Set(ks.map((k) => S.bandFor(kidAge(k)).id))] : SEED.ageBands.slice(0, 2).map((b) => b.id);
    return shell("#/topics", `
      <section class="topic-hero" style="--tc:${esc(t.color)}">
        <span class="topic-icon big">${t.icon}</span>
        <div><h1>${esc(t.name)}</h1><p>${esc(t.label)}</p></div>
      </section>

      <section class="card">
        <div class="card-head"><h2>Milestones</h2><a class="btn ghost small" href="#/milestone-edit/new?topic=${id}">+ Add milestone</a></div>
        ${bandsInUse.map((bid) => {
          const band = SEED.ageBands.find((b) => b.id === bid);
          const list = ms.filter((m) => m.band === bid);
          const bandKids = ks.filter((k) => S.bandFor(kidAge(k)).id === bid);
          return `<h3 class="band-h">${esc(band.label)} ${bandKids.map((k) => kidChip(k)).join(" ")}</h3>
            ${list.length ? `<ul class="ms-list">${list.map((m) => milestoneRow(m, bandKids)).join("")}</ul>` : '<p class="muted small">No milestones for this age yet.</p>'}`;
        }).join("")}
        <details class="more"><summary>Other ages</summary>
          ${SEED.ageBands.filter((b) => !bandsInUse.includes(b.id)).map((b) => {
            const list = ms.filter((m) => m.band === b.id);
            return `<h3 class="band-h">${esc(b.label)}</h3>${list.length ? `<ul class="ms-list">${list.map((m) => milestoneRow(m, [])).join("")}</ul>` : '<p class="muted small">Nothing here yet. These fill in as the kids get closer.</p>'}`;
          }).join("")}
        </details>
      </section>

      <section class="card">
        <div class="card-head"><h2>Activities</h2><a class="btn ghost small" href="#/edit/new?topic=${id}">+ Add activity</a></div>
        <div class="act-list">${acts.map((a) => activityCard(a)).join("") || '<p class="muted">No activities yet.</p>'}</div>
      </section>`);
  };

  function milestoneRow(m, bandKids) {
    return `<li><div class="ms-text">${esc(m.text)}<span class="src">${esc(m.source || "")}</span></div>
      <div class="ms-kids">${bandKids.map((k) => {
        const st = statusOf(k.id, m.id);
        const v = st ? st.status : "not-yet";
        return `<button class="ms-btn ${v}" data-ms="${m.id}" data-kid="${k.id}" title="${esc(k.name)}: tap to change">${esc(k.emoji || k.name[0])} ${{ "not-yet": "Not yet", emerging: "Getting there", yes: "Got it!" }[v]}</button>`;
      }).join("")}<a class="ms-edit" href="#/milestone-edit/${m.id}" title="Edit">✎</a></div></li>`;
  }

  R.activity = function (id) {
    const a = S.get("activities", id);
    if (!a) return shell("#/library", "<p>Activity not found.</p>");
    const t = topic(a.topicId);
    const ls = logsFor(id).sort((x, y) => (y.date || "").localeCompare(x.date || ""));
    const ks = kids();
    return shell("#/library", `
      <section class="act-hero" style="--tc:${esc(t.color)}">
        <a class="act-topic" href="#/topic/${t.id}">${t.icon} ${esc(t.name)}</a>
        <h1>${esc(a.title)}</h1>
        <div class="act-meta">${esc(a.format || "")} · ages ${a.ages ? a.ages[0] + "–" + a.ages[1] : "any"}${(a.waysIn || []).length ? " · " + a.waysIn.map(esc).join(", ") : ""}</div>
        <div class="act-actions">
          ${a.play ? `<a class="btn big" href="#/play?go=${a.id}">▶ Play now</a>` : ""}
          ${a.link ? `<a class="btn big" href="${esc(a.link)}" target="_blank" rel="noopener">Open ↗</a>` : ""}
          <a class="btn" href="#/log?activity=${a.id}">✓ We did this</a>
          <a class="btn ghost" href="#/plan?activity=${a.id}">📅 Plan it</a>
          <a class="btn ghost" href="#/print/${a.id}">🖨 Binder page</a>
          <a class="btn ghost" href="#/edit/${a.id}">✎ Edit</a>
        </div>
      </section>
      ${(() => { const ps = window.SBPrint.forActivity(a.id); return ps.length ? `<section class="card"><div class="card-head"><h2>Ready to print</h2><a class="btn ghost small" href="#/printables">All printables</a></div>
        <div class="print-grid small">${ps.map(printCard).join("")}</div></section>` : ""; })()}
      <section class="grid-2">
        <div class="card"><h2>How</h2><p class="lead">${esc(a.description || "")}</p>
          ${a.why ? `<h3>Why it works</h3><p>${esc(a.why)}</p>` : ""}
          ${a.source ? `<p class="src">Source: ${esc(a.source)}</p>` : ""}</div>
        <div class="card"><h2>How it's going</h2>
          ${ks.map((k) => `<div class="kid-score">${kidChip(k)} ${stars(scoreFor(id, k.id))}</div>`).join("")}
          ${ls.length ? `<ul class="log-list">${ls.map(logRow).join("")}</ul>` : '<p class="muted">Not done yet.</p>'}</div>
      </section>`);
  };

  R.library = function (q) {
    const params = new URLSearchParams(q || "");
    const text = (params.get("q") || "").toLowerCase();
    const tf = params.get("topic") || "", ff = params.get("format") || "", kf = params.get("kid") || "";
    let list = S.all("activities");
    if (text) list = list.filter((a) => (a.title + " " + a.description + " " + (a.why || "")).toLowerCase().includes(text));
    if (tf) list = list.filter((a) => a.topicId === tf);
    if (ff) list = list.filter((a) => a.format === ff);
    if (kf) { const k = S.get("kids", kf); if (k) list = list.filter((a) => S.fits(a, kidAge(k))); }
    list.sort((a, b) => topic(a.topicId).name.localeCompare(topic(b.topicId).name) || a.title.localeCompare(b.title));
    return shell("#/library", `
      <div class="page-head"><h1>Library</h1><a class="btn" href="#/edit/new">+ New activity</a></div>
      <form class="filters" id="libfilter">
        <input name="q" placeholder="Search…" value="${esc(params.get("q") || "")}">
        <select name="topic"><option value="">All topics</option>${topics().map((t) => `<option value="${t.id}" ${tf === t.id ? "selected" : ""}>${t.icon} ${esc(t.name)}</option>`).join("")}</select>
        <select name="format"><option value="">All formats</option>${formats().map((f) => `<option ${ff === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select>
        <select name="kid"><option value="">Any age</option>${kids().map((k) => `<option value="${k.id}" ${kf === k.id ? "selected" : ""}>Fits ${esc(k.name)}</option>`).join("")}</select>
      </form>
      <p class="muted small">${list.length} activities</p>
      <div class="act-list">${list.map((a) => activityCard(a)).join("")}</div>`, { wide: true });
  };
  const formats = () => [...new Set(SEED.formats.concat(S.all("activities").map((a) => a.format).filter(Boolean)))];

  R.edit = function (id, q) {
    const params = new URLSearchParams(q || "");
    const isNew = id === "new";
    const a = isNew ? { topicId: params.get("topic") || "literacy", ages: [2, 6], waysIn: [], format: "Hands-on" } : S.get("activities", id);
    if (!a) return shell("#/library", "<p>Not found.</p>");
    return shell("#/library", `
      <h1>${isNew ? "New activity" : "Edit activity"}</h1>
      <form class="card form" id="actform">
        <label>Title<input name="title" required value="${esc(a.title || "")}"></label>
        <div class="row">
          <label>Topic<select name="topicId">${S.all("topics").map((t) => `<option value="${t.id}" ${a.topicId === t.id ? "selected" : ""}>${t.icon} ${esc(t.name)}</option>`).join("")}</select></label>
          <label>Format<input name="format" list="fmts" value="${esc(a.format || "")}"><datalist id="fmts">${formats().map((f) => `<option>${esc(f)}</option>`).join("")}</datalist></label>
        </div>
        <div class="row">
          <label>From age<input name="age0" type="number" step="0.5" min="0" max="18" value="${a.ages ? a.ages[0] : 2}"></label>
          <label>To age<input name="age1" type="number" step="0.5" min="0" max="18" value="${a.ages ? a.ages[1] : 6}"></label>
        </div>
        <label>What to do<textarea name="description" rows="3">${esc(a.description || "")}</textarea></label>
        <label>Why it works<textarea name="why" rows="2">${esc(a.why || "")}</textarea></label>
        <label>Source (research, book or organization)<input name="source" value="${esc(a.source || "")}"></label>
        <label>Link (a video, show, Drive folder, song…)<input name="link" type="url" placeholder="https://" value="${esc(a.link || "")}"></label>
        <fieldset><legend>Ways in</legend><div class="checks">${SEED.waysIn.map((w) => `<label class="check"><input type="checkbox" name="waysIn" value="${w}" ${(a.waysIn || []).includes(w) ? "checked" : ""}> ${w}</label>`).join("")}</div></fieldset>
        <label class="check"><input type="checkbox" name="binder" ${a.binder ? "checked" : ""}> Make a binder page for this</label>
        <label class="check"><input type="checkbox" name="kidsee" ${a.kidsee || a.play ? "checked" : ""} ${a.play ? "disabled" : ""}> Show in play mode${a.play ? " (built-in game)" : " (needs a link)"}</label>
        <div class="form-actions"><button class="btn big" type="submit">Save</button>
          ${isNew ? "" : '<button class="btn danger ghost" type="button" id="delact">Delete</button>'}</div>
      </form>`);
  };

  R.log = function (q) {
    const params = new URLSearchParams(q || "");
    const ks = kids();
    const pre = params.get("activity");
    const plan = params.get("plan") ? S.get("plans", params.get("plan")) : null;
    const acts = S.all("activities").sort((a, b) => a.title.localeCompare(b.title));
    return shell("#/", `
      <h1>We did something!</h1>
      <form class="card form" id="logform">
        <input type="hidden" name="plan" value="${esc(plan ? plan.id : "")}">
        <label>Activity<select name="activityId" required><option value="">Choose…</option>${topics().map((t) => `<optgroup label="${t.icon} ${esc(t.name)}">${acts.filter((a) => a.topicId === t.id).map((a) => `<option value="${a.id}" ${pre === a.id ? "selected" : ""}>${esc(a.title)}</option>`).join("")}</optgroup>`).join("")}</select></label>
        <fieldset><legend>Who joined</legend><div class="checks">${ks.map((k) => `<label class="check"><input type="checkbox" name="kidIds" value="${k.id}" ${!plan || (plan.kidIds || []).includes(k.id) ? "checked" : ""}> ${esc(k.emoji || "")} ${esc(k.name)}</label>`).join("")}</div></fieldset>
        <label>Date<input type="date" name="date" value="${today()}"></label>
        <fieldset><legend>How did it go? (your rating)</legend><div class="star-input">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="rating" value="${n}"><span>★</span></label>`).join("")}</div></fieldset>
        <fieldset><legend>What did the kids think?</legend><div class="face-input">${[[3, "😀", "Loved it"], [2, "🙂", "It was OK"], [1, "😕", "Not really"]].map((f) => `<label><input type="radio" name="kidRating" value="${f[0]}"><span>${f[1]}<small>${f[2]}</small></span></label>`).join("")}</div></fieldset>
        <label>Notes (what worked, what to change)<textarea name="note" rows="3"></textarea></label>
        <div class="form-actions"><button class="btn big" type="submit">Save</button></div>
      </form>`);
  };

  R.plan = function (q) {
    const params = new URLSearchParams(q || "");
    const ks = kids();
    const pre = params.get("activity");
    const acts = S.all("activities").sort((a, b) => a.title.localeCompare(b.title));
    const ws = weekStart();
    return shell("#/", `
      <h1>Plan something</h1>
      <form class="card form" id="planform">
        <label>Activity<select name="activityId" required><option value="">Choose…</option>${topics().map((t) => `<optgroup label="${t.icon} ${esc(t.name)}">${acts.filter((a) => a.topicId === t.id).map((a) => `<option value="${a.id}" ${pre === a.id ? "selected" : ""}>${esc(a.title)}</option>`).join("")}</optgroup>`).join("")}</select></label>
        <fieldset><legend>For</legend><div class="checks">${ks.map((k) => `<label class="check"><input type="checkbox" name="kidIds" value="${k.id}" checked> ${esc(k.emoji || "")} ${esc(k.name)}</label>`).join("")}</div></fieldset>
        <fieldset><legend>Day</legend><div class="day-pick">${Array.from({ length: 14 }, (_, i) => addDays(ws, i)).filter((d) => d >= today()).slice(0, 8).map((d, i) => `<label><input type="radio" name="date" value="${d}" ${i === 0 ? "checked" : ""}><span>${new Date(d + "T12:00:00").toLocaleDateString([], { weekday: "short" })}<small>${new Date(d + "T12:00:00").getDate()}</small></span></label>`).join("")}</div></fieldset>
        <div class="form-actions"><button class="btn big" type="submit">Add to the week</button></div>
      </form>`);
  };

  R.kids = function () {
    const ks = kids();
    return shell("#/kids", `
      <div class="page-head"><h1>Kids</h1><a class="btn" href="#/kid-edit/new">+ Add child</a></div>
      <div class="grid-2">${ks.map((k) => {
        const ms = S.all("milestones").filter((m) => m.band === S.bandFor(kidAge(k)).id);
        const got = ms.filter((m) => { const s = statusOf(k.id, m.id); return s && s.status === "yes"; }).length;
        const n = S.all("logs").filter((l) => (l.kidIds || []).includes(k.id)).length;
        return `<a class="card kid-card" href="#/kid/${k.id}" style="--kc:${esc(k.color || "#6C63FF")}">
          <span class="kid-big">${esc(k.emoji || "🙂")}</span><div><h2>${esc(k.name)}</h2><p class="muted">${esc(S.ageLabel(k.birthdate))}</p>
          <div class="meter"><i style="width:${ms.length ? Math.round(got / ms.length * 100) : 0}%"></i></div>
          <p class="small muted">${got} of ${ms.length} milestones for ${esc(S.bandFor(kidAge(k)).label.toLowerCase())} · ${n} ${n === 1 ? "activity" : "activities"} logged</p></div></a>`;
      }).join("") || '<p class="muted">No kids added yet.</p>'}</div>`);
  };

  R.kid = function (id) {
    const k = S.get("kids", id);
    if (!k) return shell("#/kids", "<p>Not found.</p>");
    const band = S.bandFor(kidAge(k));
    const ls = S.all("logs").filter((l) => (l.kidIds || []).includes(id));
    const byFormat = {}, byWay = {}, byTopic = {};
    ls.forEach((l) => {
      const a = S.get("activities", l.activityId); const s = S.scoreOf(l); if (!a || s == null) return;
      (byFormat[a.format] = byFormat[a.format] || []).push(s);
      (a.waysIn || []).forEach((w) => (byWay[w] = byWay[w] || []).push(s));
      (byTopic[a.topicId] = byTopic[a.topicId] || []).push(s);
    });
    const bars = (obj, label) => {
      const rows = Object.entries(obj).map(([key, v]) => [label(key), avg(v), v.length]).sort((a, b) => b[1] - a[1]);
      return rows.length ? `<ul class="bars">${rows.map((r) => `<li><span>${r[0]}</span><div class="bar"><i style="width:${r[1] / 5 * 100}%"></i></div><b>${r[1].toFixed(1)}</b><small>${r[2]}×</small></li>`).join("")}</ul>` : '<p class="muted small">Rate a few activities and patterns will show up here.</p>';
    };
    const ms = S.all("milestones").filter((m) => m.band === band.id);
    return shell("#/kids", `
      <section class="kid-hero" style="--kc:${esc(k.color || "#6C63FF")}">
        <span class="kid-big">${esc(k.emoji || "🙂")}</span>
        <div><h1>${esc(k.name)}</h1><p>${esc(S.ageLabel(k.birthdate))} · ${esc(band.label)}</p></div>
        <a class="btn ghost small" href="#/kid-edit/${k.id}">Edit</a>
      </section>
      <section class="grid-2">
        <div class="card"><h2>What lights ${esc(k.name)} up</h2>
          <h3>By format</h3>${bars(byFormat, esc)}
          <h3>By way in</h3>${bars(byWay, esc)}
          <p class="small muted">Research doesn't support teaching to a single "learning style," so use this to see what engages ${esc(k.name)}, and keep mixing seeing, hearing and doing.</p></div>
        <div class="card"><h2>Topics</h2>${bars(byTopic, (tid) => topic(tid).icon + " " + esc(topic(tid).name))}</div>
      </section>
      <section class="card"><h2>Milestones for ${esc(band.label.toLowerCase())}</h2>
        ${topics().map((t) => { const list = ms.filter((m) => m.topicId === t.id); return list.length ? `<h3 class="band-h">${t.icon} ${esc(t.name)}</h3><ul class="ms-list">${list.map((m) => milestoneRow(m, [k])).join("")}</ul>` : ""; }).join("")}
        <p class="small muted">Milestones are guides, not tests. Children develop at different paces. If something worries you, your pediatrician can help.</p>
      </section>`);
  };

  const KID_EMOJI = ["🦁", "🐻", "🦊", "🐼", "🐯", "🐰", "🦄", "🐳", "🦋", "🌻", "⭐", "🚀", "🐢", "🐙"];
  const KID_COLORS = ["#6C63FF", "#E0607E", "#2A9D8F", "#E8913A", "#3D7DB8", "#9D4EDD", "#C9971C"];
  R["kid-edit"] = function (id) {
    const isNew = id === "new";
    const k = isNew ? { emoji: KID_EMOJI[kids().length % KID_EMOJI.length], color: KID_COLORS[kids().length % KID_COLORS.length] } : S.get("kids", id);
    if (!k) return shell("#/kids", "<p>Not found.</p>");
    return shell("#/kids", `
      <h1>${isNew ? "Add a child" : "Edit " + esc(k.name)}</h1>
      <form class="card form" id="kidform">
        <label>Name or nickname<input name="name" required value="${esc(k.name || "")}"></label>
        <label>Birthday<input name="birthdate" type="date" required value="${esc(k.birthdate || "")}"></label>
        <fieldset><legend>Their picture in play mode</legend><div class="emoji-pick">${KID_EMOJI.map((e) => `<label><input type="radio" name="emoji" value="${e}" ${k.emoji === e ? "checked" : ""}><span>${e}</span></label>`).join("")}</div></fieldset>
        <fieldset><legend>Color</legend><div class="color-pick">${KID_COLORS.map((c) => `<label><input type="radio" name="color" value="${c}" ${k.color === c ? "checked" : ""}><span style="background:${c}"></span></label>`).join("")}</div></fieldset>
        <div class="form-actions"><button class="btn big" type="submit">Save</button>${isNew ? "" : '<button class="btn danger ghost" type="button" id="delkid">Remove</button>'}</div>
      </form>`);
  };

  R["milestone-edit"] = function (id, q) {
    const params = new URLSearchParams(q || "");
    const isNew = id === "new";
    const m = isNew ? { topicId: params.get("topic") || "literacy", band: "4-5" } : S.get("milestones", id);
    if (!m) return shell("#/topics", "<p>Not found.</p>");
    return shell("#/topics", `<h1>${isNew ? "New milestone" : "Edit milestone"}</h1>
      <form class="card form" id="msform">
        <label>Milestone<input name="text" required value="${esc(m.text || "")}"></label>
        <div class="row">
          <label>Topic<select name="topicId">${S.all("topics").map((t) => `<option value="${t.id}" ${m.topicId === t.id ? "selected" : ""}>${t.icon} ${esc(t.name)}</option>`).join("")}</select></label>
          <label>Age band<select name="band">${SEED.ageBands.map((b) => `<option value="${b.id}" ${m.band === b.id ? "selected" : ""}>${b.label}</option>`).join("")}</select></label>
        </div>
        <label>Source<input name="source" value="${esc(m.source || "")}"></label>
        <div class="form-actions"><button class="btn big" type="submit">Save</button>${isNew ? "" : '<button class="btn danger ghost" type="button" id="delms">Delete</button>'}</div>
      </form>`);
  };

  R.review = function () {
    const ks = kids();
    const from = addDays(today(), -365);
    const ls = S.all("logs").filter((l) => l.date >= from);
    const per = {};
    ls.forEach((l) => { const s = S.scoreOf(l); (per[l.activityId] = per[l.activityId] || []).push(s); });
    const ranked = Object.entries(per).map(([id, v]) => [S.get("activities", id), avg(v.filter((x) => x != null)), v.length]).filter((r) => r[0] && r[1] != null).sort((a, b) => b[1] - a[1]);
    const topicCount = {};
    topics().forEach((t) => (topicCount[t.id] = 0));
    ls.forEach((l) => { const a = S.get("activities", l.activityId); if (a && topicCount[a.topicId] != null) topicCount[a.topicId]++; });
    const quiet = Object.entries(topicCount).sort((a, b) => a[1] - b[1]).slice(0, 4);
    const gotIt = S.all("mstatus").filter((m) => m.status === "yes" && m.date >= from);
    const year = new Date().getFullYear();
    return shell("#/review", `
      <div class="page-head"><h1>Year in review</h1><span class="muted">Last 12 months</span></div>
      <section class="stat-row">
        <div class="stat"><b>${ls.length}</b><span>activities together</span></div>
        <div class="stat"><b>${new Set(ls.map((l) => l.date)).size}</b><span>days with something logged</span></div>
        <div class="stat"><b>${gotIt.length}</b><span>milestones reached</span></div>
      </section>
      <section class="grid-2">
        <div class="card"><h2>Keep doing</h2>${ranked.slice(0, 5).map((r) => `<div class="kid-score"><a href="#/activity/${r[0].id}">${topic(r[0].topicId).icon} ${esc(r[0].title)}</a> ${stars(r[1])} <small class="muted">${r[2]}×</small></div>`).join("") || '<p class="muted">Rate activities and the favorites show up here.</p>'}</div>
        <div class="card"><h2>Rethink</h2>${ranked.slice(-5).reverse().filter((r) => r[1] < 3.5).map((r) => `<div class="kid-score"><a href="#/activity/${r[0].id}">${topic(r[0].topicId).icon} ${esc(r[0].title)}</a> ${stars(r[1])}</div>`).join("") || '<p class="muted">Nothing rated low. Nice.</p>'}</div>
      </section>
      <section class="card"><h2>Topics that have been quiet</h2><p>${quiet.map(([id, n]) => `<a class="pill" href="#/topic/${id}">${topic(id).icon} ${esc(topic(id).name)} <small>${n}</small></a>`).join(" ")}</p></section>
      <section class="card"><h2>Notes for the year ahead</h2>
        ${ks.map((k) => { const r = S.all("reviews").find((x) => x.kidId === k.id && x.year === year) || {}; return `
          <form class="form review-form" data-kid="${k.id}" data-id="${esc(r.id || "")}">
            <h3>${kidChip(k)}</h3>
            <div class="row3">
              <label>Keep<textarea name="keep" rows="3">${esc(r.keep || "")}</textarea></label>
              <label>Drop<textarea name="drop" rows="3">${esc(r.drop || "")}</textarea></label>
              <label>Try next<textarea name="tryNext" rows="3">${esc(r.tryNext || "")}</textarea></label>
            </div><button class="btn small" type="submit">Save notes</button></form>`; }).join("")}
      </section>`);
  };

  // ---------- connect another device ----------
  function connectLink(syncUrl) { return location.origin + location.pathname + "#/connect?u=" + encodeURIComponent(syncUrl); }
  R.connect = function (q) {
    const u = new URLSearchParams(q || "").get("u") || "";
    const m = S.meta();
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(u)) return shell("#/settings", `<section class="card"><h1>That link didn't work</h1><p>Scan the code in Settings → Sync on the device that's already connected and try again.</p></section>`);
    const already = m.syncUrl === u && m.lastSync;
    const nKids = kids().length;
    return shell("#/settings", `
      <section class="card connect-card">
        <h1>📱 Connect this device</h1>
        ${already ? `<p>This device is already connected. <a href="#/">Go home</a></p>` : `
        <p>The sync link came through from the QR code. Type your passphrase to finish.</p>
        ${nKids ? `<p class="warn">This device already has ${nKids} ${nKids === 1 ? "child" : "children"} added. If you added the same kids on the other device, delete them here first (Kids → edit → delete), or they'll show up twice.</p>` : ""}
        <form class="form" id="connectform">
          <label>Passphrase<input name="syncToken" type="password" autocomplete="off" required autofocus></label>
          <div class="form-actions"><button class="btn" type="submit">Connect</button><span class="sync-msg muted"></span></div>
        </form>
        <details class="muted small"><summary>Using StillBekoming from a home screen icon on iPhone or iPad?</summary>
          <p>The camera opens the link in Safari, which keeps its own copy of the app. Tap the button below, open StillBekoming from your home screen, go to Settings → Sync, paste the link into the sync link box, type the passphrase and tap Save & sync now.</p>
          <button class="btn ghost small" type="button" id="copysync">📋 Copy the sync link</button>
        </details>`}
      </section>`);
  };

  R.settings = function () {
    const m = S.meta();
    return shell("#/settings", `
      <h1>Settings</h1>
      <section class="card" id="sync">
        <h2>Sync across devices</h2>
        <p>Connect a Google Sheet so your phone, tablet, laptop and TV share the same data. The steps are in the README that came with the app (about five minutes, once).</p>
        <form class="form" id="syncform">
          <label>Sync link (Apps Script web app URL)<input name="syncUrl" type="url" value="${esc(m.syncUrl || "")}" placeholder="https://script.google.com/macros/s/…/exec"></label>
          <label>Passphrase<input name="syncToken" type="password" value="${esc(m.syncToken || "")}" autocomplete="off"></label>
          <div class="form-actions"><button class="btn" type="submit">Save & sync now</button><span class="sync-msg muted">${esc(S.syncStatus.message || (m.lastSync ? "Last synced " + new Date(m.lastSync).toLocaleString() : "Not synced yet"))}</span></div>
        </form>
        ${m.syncUrl ? `<div class="form-actions"><button class="btn ghost" type="button" id="showqr">📱 Connect another device</button><a class="btn ghost" href="mailto:?subject=${encodeURIComponent("Connect StillBekoming")}&body=${encodeURIComponent("Open this on the device you want to connect, then type your passphrase:\n\n" + connectLink(m.syncUrl))}">✉️ Email the link instead</a></div>
        <div id="qrpanel" class="qr-panel" hidden>
          <div class="qr-box">${window.SBQR.svg(connectLink(m.syncUrl), 240)}</div>
          <div><p><b>On the tablet or phone:</b> open the camera, point it at this code and tap the link that pops up. It opens StillBekoming with the sync link already filled in. Type the passphrase, tap Connect, and that's it.</p>
          <p class="muted small">No camera scanner (like on Fire tablets)? Use ✉️ Email the link instead, then open the email on that device and tap the link. The code and the email hold the sync link but not the passphrase, so neither alone can't open your data.</p></div>
        </div>` : ""}
      </section>
      <section class="card" id="topics">
        <h2>Topics</h2>
        <p class="muted small">Rename, recolor, retire or add topics. Retired topics keep their history.</p>
        <div class="topic-edit-list">${S.all("topics").map((t) => `
          <form class="topic-edit" data-id="${t.id}">
            <input name="icon" value="${esc(t.icon)}" class="icon-in" aria-label="Icon">
            <input name="name" value="${esc(t.name)}" aria-label="Name">
            <input name="label" value="${esc(t.label)}" aria-label="Description">
            <input name="color" type="color" value="${esc(t.color)}" aria-label="Color">
            <label class="check small"><input type="checkbox" name="archived" ${t.archived ? "checked" : ""}> Retired</label>
            <button class="btn small" type="submit">Save</button></form>`).join("")}
          <form class="topic-edit" data-id="new">
            <input name="icon" value="✨" class="icon-in" aria-label="Icon"><input name="name" placeholder="New topic name" required><input name="label" placeholder="What it covers">
            <input name="color" type="color" value="#5b8def"><span></span><button class="btn small" type="submit">Add</button></form>
        </div>
      </section>
      <section class="card" id="sound">
        <h2>Voice & sound</h2>
        <div class="form">
          <div class="row">
            <label>Talking voice<select id="voicepick"><option value="">Best available (automatic)</option>${window.SBSound.voices().map((v) => `<option value="${esc(v.name)}" ${m.voiceName === v.name ? "selected" : ""}>${esc(v.name)}${window.SBSound.rank(v) >= 40 ? " ★" : ""}</option>`).join("")}</select></label>
            <label>Speed<input type="range" id="voicerate" min="0.6" max="1.2" step="0.05" value="${m.voiceRate || 0.92}"></label>
          </div>
          <div class="form-actions"><button class="btn ghost" type="button" id="testvoice">🔊 Test voice</button><a class="btn ghost" href="#/voice">🎙️ Record my own voice</a></div>
          <p class="muted small">★ marks the most natural-sounding voices. For the best voice: on Windows, open the app in Microsoft Edge (try "Ana" or "Jenny … Natural"). On iPhone or iPad, go to Settings → Accessibility → Spoken Content → Voices → English and download "Ava (Premium)" or "Samantha (Enhanced)". On Android, install Google's speech voices in Settings → Text-to-speech.</p>
          <label class="check"><input type="checkbox" id="voice" ${m.voice !== false ? "checked" : ""}> Read things out loud in games</label>
          <label class="check"><input type="checkbox" id="sounds" ${m.sounds !== false ? "checked" : ""}> Sound effects (chimes, pops, fanfares)</label>
          <label class="check"><input type="checkbox" id="music" ${m.music !== false ? "checked" : ""}> Soft background music in play mode</label>
          <label class="check"><input type="checkbox" id="naturalvoice" ${m.naturalVoice !== false ? "checked" : ""}> Use Sprout's natural recorded voice ${window.SBSound.hasClips() ? "" : "(not made yet)"}</label>
          <details class="muted small"><summary>How Sprout's natural voice is made</summary>
            <p>Sprout's bright, natural voice is a set of audio clips made once with OpenAI's voices and saved inside the app, so it plays offline with no AI running. When we add new games, tap the button below to save the list of lines, put that file in the app's <code>voice</code> folder, and run <code>tools\make-voice.ps1</code> again. It only makes clips for new lines.</p>
            <button class="btn ghost small" type="button" id="voicelines">⬇ Save the voice line list</button>
          </details>
        </div>
      </section>
      <section class="card">
        <h2>Backup & your data</h2>
        <p>Your data belongs to you. Download a full backup any time. It's a plain text file that any future tool can read.</p>
        <div class="form-actions">
          <button class="btn" id="exportjson">⬇ Download backup (.json)</button>
          <button class="btn ghost" id="exportcsv">⬇ Activity log (.csv for Excel)</button>
          <label class="btn ghost">⬆ Restore from backup<input type="file" id="importjson" accept=".json,application/json" hidden></label>
          <a class="btn ghost" href="#/print-all">🖨 Print all binder pages</a>
        </div>
        <details class="more"><summary>More</summary>
          <div class="form-actions"><button class="btn ghost" id="addseed">Re-add any missing starter activities</button>
          <button class="btn danger ghost" id="resetall">Erase this device and start over</button></div>
        </details>
      </section>
      <p class="muted small center">StillBekoming · version 2 · works offline · no AI needed</p>`);
  };

  // ---------- printables ----------
  function printCard(p) {
    const t = topic(p.topicId);
    const firstKid = kids().find((k) => S.fits({ ages: p.ages }, kidAge(k)));
    const svg = window.SBPrint.render(p.id, window.SBPrint.defaults(p, firstKid && firstKid.name), { color: t.color });
    return `<a class="print-card" href="#/printable/${p.id}" style="--tc:${esc(t.color)}">
      <div class="thumb">${svg}</div>
      <div class="print-info"><span class="act-topic">${t.icon} ${esc(t.name)}</span><b>${esc(p.title)}</b><small>ages ${p.ages[0]}–${p.ages[1]}${p.fresh ? " · new every print" : ""}</small></div></a>`;
  }
  R.printables = function (q) {
    const params = new URLSearchParams(q || "");
    const tf = params.get("topic") || "", kf = params.get("kid") || "";
    let list = window.SBPrint.all.slice();
    if (tf) list = list.filter((p) => p.topicId === tf);
    if (kf) { const k = S.get("kids", kf); if (k) list = list.filter((p) => S.fits({ ages: p.ages }, kidAge(k))); }
    const chips = [`<a class="pill ${!tf ? "on" : ""}" href="#/printables${kf ? "?kid=" + kf : ""}">All</a>`].concat(topics().filter((t) => window.SBPrint.all.some((p) => p.topicId === t.id)).map((t) => `<a class="pill ${tf === t.id ? "on" : ""}" href="#/printables?topic=${t.id}${kf ? "&kid=" + kf : ""}">${t.icon} ${esc(t.name)}</a>`));
    return shell("#/printables", `
      <div class="page-head"><h1>Printables</h1><div class="kid-filter">${kids().map((k) => `<a class="pill ${kf === k.id ? "on" : ""}" href="#/printables?kid=${kf === k.id ? "" : k.id}${tf ? "&topic=" + tf : ""}">${esc(k.emoji)} For ${esc(k.name)}</a>`).join("")}</div></div>
      <p class="muted">${window.SBPrint.all.length} ready-made worksheets, charts and cut-out cards. Tap one to pick options and print. Sheets marked "new every print" come out different each time.</p>
      <div class="chips">${chips.join("")}</div>
      <div class="print-grid">${list.map(printCard).join("")}</div>`, { wide: true });
  };
  R.printable = function (id, q) {
    const p = window.SBPrint.get(id);
    if (!p) return shell("#/printables", "<p>Not found.</p>");
    const t = topic(p.topicId);
    const params = new URLSearchParams(q || "");
    const ks = kids();
    const o = window.SBPrint.defaults(p, (ks.find((k) => S.fits({ ages: p.ages }, kidAge(k))) || ks[0] || {}).name);
    (p.options || []).forEach((op) => { if (params.has(op.k)) o[op.k] = params.get(op.k); });
    const all = params.get("all") === "1";
    const control = (op) => {
      const v = esc(o[op.k] || "");
      if (op.type === "letter") return `<label>Letter<select name="${op.k}">${Object.keys(window.SBPrint.ALPHA).map((L) => `<option ${o[op.k] === L ? "selected" : ""}>${L}</option>`).join("")}</select></label>`;
      if (op.type === "number") return `<label>Number<input name="${op.k}" type="number" min="${op.min}" max="${op.max}" value="${v}"></label>`;
      if (op.type === "kidname") return `<label>Name<input name="${op.k}" value="${v}" list="kidnames"><datalist id="kidnames">${ks.map((k) => `<option>${esc(k.name)}</option>`).join("")}</datalist></label>`;
      if (op.type === "lang") return `<label>Language<select name="${op.k}">${window.SB_WORDS.languages.map((l) => `<option value="${l.id}" ${o[op.k] === l.id ? "selected" : ""}>${esc(l.name)}</option>`).join("")}</select></label>`;
      if (op.type === "select") return `<label>Choose<select name="${op.k}">${op.choices.map((c) => `<option value="${c[0]}" ${o[op.k] === c[0] ? "selected" : ""}>${esc(c[1])}</option>`).join("")}</select></label>`;
      return "";
    };
    const sheets = all && (p.options || []).some((op) => op.type === "letter")
      ? Object.keys(window.SBPrint.ALPHA).map((L) => window.SBPrint.render(p.id, Object.assign({}, o, { letter: L }), { color: t.color }))
      : [window.SBPrint.render(p.id, o, { color: t.color })];
    const related = S.all("activities").find((a) => window.SBPrint.forActivity(a.id).some((x) => x.id === p.id));
    return `<div class="print-bar no-print">
        <a class="btn ghost" href="#/printables?topic=${p.topicId}">← Printables</a>
        <form id="printopts" class="print-opts">${(p.options || []).map(control).join("")}</form>
        ${p.fresh ? '<button class="btn ghost" id="regen">🔄 Make a new one</button>' : ""}
        ${(p.options || []).some((op) => op.type === "letter") ? `<a class="btn ghost" href="#/printable/${p.id}?${all ? "" : "all=1"}">${all ? "Just one letter" : "All 26 letters"}</a>` : ""}
        ${related ? `<a class="btn ghost" href="#/log?activity=${related.id}">✓ We did this</a>` : ""}
        <button class="btn" onclick="window.print()">🖨 Print${sheets.length > 1 ? " " + sheets.length + " pages" : ""}</button>
      </div>
      <div class="sheets">${sheets.map((s) => `<div class="sheet-page">${s}</div>`).join("")}</div>`;
  };

  // Yoruba tone marks spell out the tones: á is high, à is low, plain is mid.
  function yorubaTones(word) {
    const out = [], s = word.normalize("NFD");
    for (let i = 0; i < s.length; i++) {
      const ch = s[i].toLowerCase();
      if (!/[aeiou]/.test(ch) && !(/[nm]/.test(ch) && /[\u0300\u0301]/.test(s[i + 1] || ""))) continue;
      let j = i + 1, t = "mid";
      while (j < s.length && /[\u0300-\u036f]/.test(s[j])) { if (s[j] === "\u0301") t = "high"; if (s[j] === "\u0300") t = "low"; j++; }
      out.push(t);
    }
    return out.map((t) => `<span class="tone ${t}">${t}</span>`).join("");
  }
  // ---------- World Words (grown-up view) ----------
  R.words = function (lang) {
    const WD = window.SB_WORDS;
    const l = WD.languages.find((x) => x.id === lang) || WD.languages.find((x) => x.id === S.meta().lastLang) || WD.languages[0];
    const hasVoice = !!window.SBSound.voiceFor(l.voice);
    return shell("#/topics", `
      <div class="page-head"><h1>🌍 World Words</h1><a class="btn" href="#/play?go=a-lang-3">▶ Play with the kids</a></div>
      <div class="chips">${WD.languages.map((x) => `<a class="pill ${x.id === l.id ? "on" : ""}" href="#/words/${x.id}" style="--lc:${x.color}">${esc(x.name)}</a>`).join("")}</div>
      <section class="card">
        <div class="card-head"><h2 style="color:${l.color}">${esc(l.name)} · ${esc(l.native)}</h2>
          <a class="btn ghost small" href="#/printable/word-cards?lang=${l.id}">🖨 Print word cards</a></div>
        <p class="muted small">${hasVoice ? "This device has a voice for " + esc(l.name) + ", so words are spoken in " + esc(l.name) + "." : l.realVoiceOnly ? esc(l.name) + " is a tonal language, and the pitch of each syllable changes the meaning. A computer voice reading English letters gets it wrong, so the app plays only your own recordings for " + esc(l.name) + ". Until a word is recorded, Sprout tells the kids to ask you." : "This device has no " + esc(l.name) + " voice, so the app reads the sound-it-out spelling. Record yourself for the real thing."} Your recordings always play first.</p>
        <table class="word-table"><thead><tr><th></th><th>English</th><th>${esc(l.name)}</th><th>${l.realVoiceOnly ? (l.id === "yo" ? "Tones" : "Say it like") : "Say it like"}</th><th>Hear</th><th>Your voice</th></tr></thead>
        <tbody>${WD.concepts.filter((c) => l.words[c.id]).map((c) => { const w = l.words[c.id], key = l.id + ":" + c.id, rec = S.get("recordings", key); return `<tr>
          <td class="word-icon-sm">${c.icon}</td><td>${esc(c.en)}</td><td><b>${esc(w[0])}</b></td><td class="muted">${l.realVoiceOnly ? (l.id === "yo" ? `<span class="tones">${yorubaTones(w[0])}</span>` : "Ask a speaker") : esc(w[1])}</td>
          <td><button class="icon-btn" data-hear="${l.id}|${c.id}" title="Hear it">🔊</button></td>
          <td>${recorderButtons(key, `${l.name}: ${w[0]} (${c.en})`, rec)}</td></tr>`; }).join("")}</tbody></table>
      </section>`);
  };
  function recorderButtons(key, labelText, rec) {
    return `<span class="rec-wrap" data-key="${esc(key)}" data-label="${esc(labelText)}">
      <button class="icon-btn rec" data-rec title="${rec ? "Record again" : "Record"}">${rec ? "🔁" : "🎙️"}</button>
      <label class="icon-btn up" title="Use a voice memo instead">📁<input type="file" accept="audio/*,.m4a,.mp3,.wav,.aac,.ogg,.webm" data-uprec hidden></label>
      ${rec ? `<button class="icon-btn" data-playrec title="Play my recording">▶</button><button class="icon-btn" data-delrec title="Delete recording">🗑</button><span class="tag ok">Mom's voice</span>` : ""}</span>`;
  }

  R.voice = function () {
    const WD = window.SB_WORDS;
    const L = window.SBPlay.LETTERS;
    const nRec = S.all("recordings").length;
    return shell("#/settings", `
      <div class="page-head"><h1>🎙️ Record my voice</h1></div>
      <section class="card">
        <p>Kids learn sounds best from a familiar voice, and your recordings are more accurate than any computer voice, especially for letter sounds and for tones in Yoruba, Igbo and Hausa. Tap 🎙️, say the sound or word clearly, and it saves by itself after a few seconds (or tap ⏹ to stop). The games use your voice wherever there's a recording.</p>
        <p>Prefer your phone's voice memo app? Record one word per memo, then tap 📁 next to that word and pick the memo. On iPhone, share the memo to Files first so it shows up. Either way, the app trims the quiet bits, turns the volume up and keeps the first 4 seconds.</p>
        <p class="muted small">${nRec} recording${nRec === 1 ? "" : "s"} saved. They sync to your other devices along with everything else.</p>
      </section>
      <section class="card"><h2>Letter sounds (Letter Sound Safari)</h2>
        <p class="muted small">Say just the sound, short and crisp: "b" not "buh", "mmm" for M.</p>
        <div class="letter-rec-grid">${Object.keys(L).map((k) => `<div class="letter-rec"><b>${k}${k.toLowerCase()}</b><small>${esc(L[k].s)}</small>${recorderButtons("letter:" + k, "Letter " + k, S.get("recordings", "letter:" + k))}</div>`).join("")}</div>
      </section>
      <section class="card"><h2>World Words</h2>
        <p>Pick a language to record its words:</p>
        <div class="chips">${WD.languages.map((l) => { const n = WD.concepts.filter((c) => S.get("recordings", l.id + ":" + c.id)).length; return `<a class="pill" href="#/words/${l.id}">${esc(l.name)} <small>${n}/${WD.concepts.length}</small></a>`; }).join("")}</div>
      </section>`);
  };

  // ---------- print ----------
  function binderPage(a) {
    const t = topic(a.topicId);
    return `<article class="binder-page" style="--tc:${esc(t.color)}">
      <header><span>${t.icon} ${esc(t.name)}</span><span>Ages ${a.ages ? a.ages[0] + "–" + a.ages[1] : "any"} · ${esc(a.format || "")}</span></header>
      <h1>${esc(a.title)}</h1>
      <h2>What we do</h2><p>${esc(a.description || "")}</p>
      ${a.why ? `<h2>Why it works</h2><p>${esc(a.why)}</p>` : ""}
      ${a.source ? `<p class="src">Source: ${esc(a.source)}</p>` : ""}
      <h2>Our notes</h2>
      <table class="binder-log"><thead><tr><th>Date</th><th>Who</th><th>How it went</th><th>Notes</th></tr></thead>
      <tbody>${Array.from({ length: 6 }, () => "<tr><td></td><td></td><td>☆☆☆☆☆</td><td></td></tr>").join("")}</tbody></table>
      <div class="draw-box">Draw or stick something here</div>
      <footer>StillBekoming</footer></article>`;
  }
  R.print = function (id) {
    const a = S.get("activities", id);
    if (!a) return "<p>Not found</p>";
    return `<div class="print-bar no-print"><a class="btn ghost" href="#/activity/${id}">← Back</a><button class="btn" onclick="window.print()">🖨 Print</button></div>${binderPage(a)}`;
  };
  R["print-all"] = function () {
    const list = S.all("activities").filter((a) => a.binder);
    return `<div class="print-bar no-print"><a class="btn ghost" href="#/settings">← Back</a><button class="btn" onclick="window.print()">🖨 Print ${list.length} pages</button></div>${list.map(binderPage).join("")}`;
  };

  // ---------- play mode ----------
  const BG = `<div class="play-bg" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`;
  function playTop(backHref, backText, title) {
    const musicOn = S.meta().music !== false;
    return `<div class="play-top"><a href="${backHref}" class="play-exit">${backText}</a><span class="play-brand">${title}</span>
      <span class="play-tools"><button class="tool-btn" id="musicbtn" aria-label="Music">${musicOn ? "🎵" : "🔇"}</button><button class="tool-btn" id="fs" aria-label="Full screen">⛶</button></span></div>`;
  }
  const keysHint = `<div class="keys-hint">⬅️➡️ move · <b>Enter</b> pick · <b>Esc</b> back · works with a game controller too</div>`;

  R.play = function (q) {
    const params = new URLSearchParams(q || "");
    const go = params.get("go");
    const ks = kids();
    if (go && ks.length === 1) { setTimeout(() => (location.hash = `#/game/${ks[0].id}/${go}`), 0); return ""; }
    return `<div class="play-shell">${BG}
      ${playTop("#/", "✕ Grown-ups", "🌱 StillBekoming")}
      <h1 class="play-h">Who's playing?</h1>
      <div class="who-grid">${ks.map((k) => `<a class="who" href="#/playkid/${k.id}${go ? "?go=" + go : ""}" style="--kc:${esc(k.color)}"><span>${esc(k.emoji || "🙂")}</span>${esc(k.name)}</a>`).join("")}
        ${ks.length > 1 ? `<a class="who" href="#/playkid/together${go ? "?go=" + go : ""}" style="--kc:#F4A259"><span class="duo">${ks.map((k) => esc(k.emoji)).join("")}</span>Together</a>` : ""}</div>
      ${ks.length ? keysHint : '<p class="play-h small">Add the kids in grown-up mode first.</p>'}
    </div>`;
  };

  function playKids(id) { return id === "together" ? kids() : [S.get("kids", id)].filter(Boolean); }

  R.playkid = function (id, q) {
    const params = new URLSearchParams(q || "");
    const pk = playKids(id);
    if (!pk.length) { setTimeout(() => (location.hash = "#/play"), 0); return ""; }
    if (params.get("go")) { setTimeout(() => (location.hash = `#/game/${id}/${params.get("go")}`), 0); return ""; }
    const list = S.all("activities").filter((a) => (a.play || (a.kidsee && a.link)) && pk.some((k) => S.fits(a, kidAge(k))) && !topic(a.topicId).archived);
    const nStickers = S.all("stickers").filter((s) => pk.some((k) => k.id === s.kidId)).length;
    return `<div class="play-shell" style="--kc:${esc(pk[0].color)}">${BG}
      ${playTop("#/play", "← Back", pk.map((k) => esc(k.emoji)).join("") + " " + pk.map((k) => esc(k.name)).join(" & "))}
      <h1 class="play-h">What do you want to do?</h1>
      <div class="tile-grid">${list.map((a) => { const t = topic(a.topicId); return a.play
        ? `<a class="tile" href="#/game/${id}/${a.id}" style="--tc:${esc(t.color)}"><span class="tile-icon">${playIcon(a)}</span><span>${esc(a.title)}</span></a>`
        : `<a class="tile" href="${esc(a.link)}" target="_blank" rel="noopener" data-media="${a.id}" data-kid="${id}" style="--tc:${esc(t.color)}"><span class="tile-icon">${mediaIcon(a)}</span><span>${esc(a.title)}</span></a>`; }).join("")}
        <a class="tile" href="#/stickers/${id}" style="--tc:#E5A823"><span class="tile-icon">📒</span><span>My stickers${nStickers ? " (" + nStickers + ")" : ""}</span></a>
      </div>${keysHint}</div>`;
  };
  function playIcon(a) { return { letters: "🔤", count: "🔢", colors: "🎨", feelings: "😊", breathe: "🌸", cleanup: "🧹", words: "🌍", share: "🍪", groups: "📦", maketen: "🔟" }[a.play] || "⭐"; }
  function mediaIcon(a) { return /show|video/i.test(a.format || "") ? "📺" : /book/i.test(a.format || "") ? "📖" : /song|music/i.test(a.format || "") ? "🎵" : "⭐"; }

  R.stickers = function (id) {
    const pk = playKids(id);
    if (!pk.length) { setTimeout(() => (location.hash = "#/play"), 0); return ""; }
    return `<div class="play-shell" style="--kc:${esc(pk[0].color)}">${BG}
      ${playTop("#/playkid/" + id, "← Back", "📒 Sticker book")}
      ${pk.map((k) => { const st = S.all("stickers").filter((s) => s.kidId === k.id).sort((a, b) => (a.date || "").localeCompare(b.date || "")); return `
        <h1 class="play-h small-h">${esc(k.emoji)} ${esc(k.name)}'s stickers <small>${st.length}</small></h1>
        <div class="sticker-book">${st.map((s) => `<button class="sticker choice-lite" title="${esc(s.date)}">${esc(s.emoji)}</button>`).join("") || '<p class="play-h small">Play a game to earn your first sticker!</p>'}</div>`; }).join("")}
    </div>`;
  };

  R.game = function (kidId, actId) {
    const a = S.get("activities", actId);
    const pk = playKids(kidId);
    if (!a || !a.play || !pk.length || !window.SBPlay.Games[a.play]) { setTimeout(() => (location.hash = "#/play"), 0); return ""; }
    const youngest = pk.reduce((x, y) => (kidAge(x) < kidAge(y) ? x : y));
    setTimeout(() => {
      const stage = $(".play-stage");
      if (!stage) return;
      if (S.meta().music !== false && a.play !== "breathe") window.SBSound.music.start();
      window.SBPlay.Games[a.play](stage, youngest, (score, total) => {
        window.SBPlay.reward(stage, pk, score, total, (r) => {
          S.save("logs", { activityId: a.id, kidIds: pk.map((k) => k.id), date: today(), kidRating: r, note: total > 1 ? `Play mode: ${score}/${total} right first try` : "Play mode" });
          setTimeout(() => (location.hash = `#/playkid/${kidId}`), 900);
        });
      });
    }, 30);
    return `<div class="play-shell game" style="--tc:${esc(topic(a.topicId).color)}">${BG}
      ${playTop("#/playkid/" + kidId, "← Back", esc(a.title))}
      <div class="play-stage"></div>${window.SBPlay.mascotHTML()}</div>`;
  };

  // ---------- router ----------
  function route() {
    window.SBSound.stopTalking();
    const raw = location.hash.replace(/^#\/?/, "");
    const [pathPart, query] = raw.split("?");
    const parts = pathPart.split("/").filter(Boolean);
    const name = parts[0] || "home";
    const fn = R[name] || R.home;
    const isPlay = ["play", "playkid", "game", "stickers"].includes(name);
    if (!isPlay || name !== "game") window.SBSound.music.stop();
    document.body.classList.toggle("is-play", isPlay);
    document.body.classList.toggle("is-print", ["print", "print-all", "printable"].includes(name));
    const args = parts.slice(1);
    app.innerHTML = fn.apply(null, args.length ? args.concat([query]) : [query]);
    window.scrollTo(0, 0);
    bind(name);
    if (isPlay) { window.SBPlay.focusFirst(); if (name !== "game") window.SBSound.sfx.whoosh(); }
  }

  function formData(form) {
    const fd = new FormData(form), o = {};
    for (const [k, v] of fd.entries()) { if (o[k] !== undefined) { o[k] = [].concat(o[k], v); } else o[k] = v; }
    return o;
  }
  const arr = (v) => v == null ? [] : [].concat(v);

  function bind(name) {
    const fs = $("#fs");
    if (fs) fs.onclick = () => { const d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen(); };
    const mb = $("#musicbtn");
    if (mb) mb.onclick = () => {
      const nowOn = window.SBSound.music.toggle();
      mb.textContent = nowOn ? "🎵" : "🔇";
      if (nowOn && name !== "game") setTimeout(() => window.SBSound.music.stop(), 2500); // only plays during games
    };
    $$(".sticker.choice-lite").forEach((b) => b.onclick = () => { window.SBSound.sfx.sparkle(); b.classList.remove("spin"); void b.offsetWidth; b.classList.add("spin"); });

    $$(".ms-btn").forEach((b) => b.onclick = (e) => {
      e.preventDefault();
      const order = ["not-yet", "emerging", "yes"];
      const cur = statusOf(b.dataset.kid, b.dataset.ms);
      const nextS = order[(order.indexOf(cur ? cur.status : "not-yet") + 1) % 3];
      S.save("mstatus", Object.assign({}, cur || {}, { kidId: b.dataset.kid, milestoneId: b.dataset.ms, status: nextS, date: today() }));
      b.className = "ms-btn " + nextS;
      b.lastChild.textContent = "";
      const k = S.get("kids", b.dataset.kid);
      b.textContent = (k.emoji || k.name[0]) + " " + { "not-yet": "Not yet", emerging: "Getting there", yes: "Got it!" }[nextS];
    });

    const lf = $("#libfilter");
    if (lf) {
      const go = () => { const p = new URLSearchParams(); Object.entries(formData(lf)).forEach(([k, v]) => v && p.set(k, v)); history.replaceState(null, "", "#/library?" + p); route(); const q = $('#libfilter [name="q"]'); if (q && document.activeElement !== q && p.get("q")) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } };
      lf.onchange = go;
      let t; lf.q.oninput = () => { clearTimeout(t); t = setTimeout(go, 400); };
      lf.onsubmit = (e) => { e.preventDefault(); go(); };
    }

    const af = $("#actform");
    if (af) {
      af.onsubmit = (e) => {
        e.preventDefault();
        const o = formData(af);
        const id = location.hash.split("/")[2].split("?")[0];
        const existing = id === "new" ? {} : S.get("activities", id);
        const rec = Object.assign({}, existing, {
          title: o.title.trim(), topicId: o.topicId, format: o.format.trim(),
          ages: [parseFloat(o.age0) || 0, parseFloat(o.age1) || 18].sort((a, b) => a - b),
          description: o.description, why: o.why, source: o.source, link: o.link,
          waysIn: arr(o.waysIn), binder: !!o.binder, kidsee: !!o.kidsee
        });
        const saved = S.save("activities", rec);
        location.hash = "#/activity/" + saved.id;
      };
      const del = $("#delact");
      if (del) del.onclick = () => { if (confirm("Delete this activity? Its past logs stay in your history.")) { S.remove("activities", location.hash.split("/")[2]); location.hash = "#/library"; } };
    }

    const lgf = $("#logform");
    if (lgf) lgf.onsubmit = (e) => {
      e.preventDefault();
      const o = formData(lgf);
      S.save("logs", { activityId: o.activityId, kidIds: arr(o.kidIds), date: o.date || today(), rating: o.rating ? +o.rating : null, kidRating: o.kidRating ? +o.kidRating : null, note: o.note });
      if (o.plan) { const p = S.get("plans", o.plan); if (p) S.save("plans", Object.assign({}, p, { done: true })); }
      toast("Saved. Nice work!");
      location.hash = "#/";
    };

    const pf = $("#planform");
    if (pf) pf.onsubmit = (e) => {
      e.preventDefault();
      const o = formData(pf);
      S.save("plans", { activityId: o.activityId, kidIds: arr(o.kidIds), date: o.date, done: false });
      toast("Added to the week");
      location.hash = "#/";
    };

    const kf = $("#kidform");
    if (kf) {
      kf.onsubmit = (e) => {
        e.preventDefault();
        const o = formData(kf);
        const id = location.hash.split("/")[2];
        const existing = id === "new" ? {} : S.get("kids", id);
        S.save("kids", Object.assign({}, existing, { name: o.name.trim(), birthdate: o.birthdate, emoji: o.emoji, color: o.color }));
        location.hash = "#/kids";
      };
      const del = $("#delkid");
      if (del) del.onclick = () => { if (confirm("Remove this child from the app? Their logs stay in your backup.")) { S.remove("kids", location.hash.split("/")[2]); location.hash = "#/kids"; } };
    }

    const mf = $("#msform");
    if (mf) {
      mf.onsubmit = (e) => {
        e.preventDefault();
        const o = formData(mf);
        const id = location.hash.split("/")[2].split("?")[0];
        const existing = id === "new" ? {} : S.get("milestones", id);
        S.save("milestones", Object.assign({}, existing, { text: o.text.trim(), topicId: o.topicId, band: o.band, source: o.source }));
        location.hash = "#/topic/" + o.topicId;
      };
      const del = $("#delms");
      if (del) del.onclick = () => { if (confirm("Delete this milestone?")) { const m = S.get("milestones", location.hash.split("/")[2]); S.remove("milestones", m.id); location.hash = "#/topic/" + m.topicId; } };
    }

    $$(".review-form").forEach((f) => f.onsubmit = (e) => {
      e.preventDefault();
      const o = formData(f);
      const existing = f.dataset.id ? S.get("reviews", f.dataset.id) : {};
      const saved = S.save("reviews", Object.assign({}, existing, { kidId: f.dataset.kid, year: new Date().getFullYear(), keep: o.keep, drop: o.drop, tryNext: o.tryNext }));
      f.dataset.id = saved.id;
      toast("Notes saved");
    });

    const sq = $("#showqr"); if (sq) sq.onclick = () => { const p = $("#qrpanel"); p.hidden = !p.hidden; sq.textContent = p.hidden ? "📱 Connect another device" : "Hide the code"; };
    const cf = $("#connectform");
    if (cf) cf.onsubmit = async (e) => {
      e.preventDefault();
      const u = new URLSearchParams(location.hash.split("?")[1] || "").get("u");
      S.setMeta({ syncUrl: u, syncToken: formData(cf).syncToken, lastSync: 0 });
      $(".sync-msg", cf).textContent = "Connecting…";
      await S.sync();
      const msg = S.syncStatus.message || "";
      if (S.syncStatus.state !== "ok") { $(".sync-msg", cf).textContent = msg; S.setMeta({ syncToken: "", syncUrl: "" }); return; }
      toast("Connected! Everything is syncing.");
      location.hash = "#/";
    };
    const cs = $("#copysync"); if (cs) cs.onclick = async () => {
      const u = new URLSearchParams(location.hash.split("?")[1] || "").get("u");
      try { await navigator.clipboard.writeText(u); toast("Copied"); } catch (err) { prompt("Copy this link:", u); }
    };
    const sf = $("#syncform");
    if (sf) sf.onsubmit = async (e) => {
      e.preventDefault();
      const o = formData(sf);
      S.setMeta({ syncUrl: o.syncUrl.trim(), syncToken: o.syncToken, lastSync: 0 });
      $(".sync-msg").textContent = "Syncing…";
      await S.sync();
      $(".sync-msg").textContent = S.syncStatus.message;
    };

    $$(".topic-edit").forEach((f) => f.onsubmit = (e) => {
      e.preventDefault();
      const o = formData(f);
      const id = f.dataset.id;
      const existing = id === "new" ? { id: "t-" + Date.now().toString(36) } : S.get("topics", id);
      S.save("topics", Object.assign({}, existing, { icon: o.icon, name: o.name.trim(), label: o.label, color: o.color, archived: !!o.archived }));
      toast("Topic saved");
      if (id === "new") route();
    });

    const v = $("#voice"); if (v) v.onchange = () => S.setMeta({ voice: v.checked });
    const sn = $("#sounds"); if (sn) sn.onchange = () => { S.setMeta({ sounds: sn.checked }); if (sn.checked) window.SBSound.sfx.right(); };
    const mu = $("#music"); if (mu) mu.onchange = () => S.setMeta({ music: mu.checked });
    const nv = $("#naturalvoice"); if (nv) nv.onchange = () => S.setMeta({ naturalVoice: nv.checked });
    const vl = $("#voicelines"); if (vl) vl.onclick = () => download("lines.json", JSON.stringify(window.SBPlay.allLines(), null, 1), "application/json");
    const vp = $("#voicepick"); if (vp) vp.onchange = () => { S.setMeta({ voiceName: vp.value }); window.SBSound.say("Hi! I'm Sprout. Let's learn together!"); };
    const vr = $("#voicerate"); if (vr) vr.onchange = () => { S.setMeta({ voiceRate: +vr.value }); window.SBSound.say("This is how fast I talk."); };
    const tv = $("#testvoice"); if (tv) tv.onclick = () => window.SBSound.say("Hi! I'm Sprout. B says b. Which one starts with b?");
    if (vp && !window.SBSound.voices().length) document.addEventListener("sb-voices", () => { if ($("#voicepick") && location.hash.startsWith("#/settings")) { const y = scrollY; route(); scrollTo(0, y); } }, { once: true });

    // printables
    const po = $("#printopts");
    if (po) po.onchange = po.oninput = (e) => {
      if (e.type === "input" && e.target.type !== "text" && e.target.type !== "number") return;
      clearTimeout(po._t);
      po._t = setTimeout(() => {
        const p = new URLSearchParams(formData(po));
        const id = location.hash.split("/")[2].split("?")[0];
        const all = new URLSearchParams(location.hash.split("?")[1] || "").get("all");
        if (all) p.set("all", all);
        const focused = document.activeElement && document.activeElement.name;
        history.replaceState(null, "", "#/printable/" + id + "?" + p);
        route();
        if (focused) { const el = $(`#printopts [name="${focused}"]`); if (el) { el.focus(); if (el.setSelectionRange && el.type === "text") el.setSelectionRange(el.value.length, el.value.length); } }
      }, e.type === "input" ? 350 : 0);
    };
    const rg = $("#regen"); if (rg) rg.onclick = () => { const y = scrollY; route(); scrollTo(0, y); };

    // hearing and recording words
    $$("[data-hear]").forEach((b) => b.onclick = () => {
      const [lid, cid] = b.dataset.hear.split("|");
      window.SBPlay.speakWord(window.SB_WORDS.languages.find((l) => l.id === lid), cid);
    });
    $$(".rec-wrap").forEach((w) => {
      const key = w.dataset.key;
      const rb = $("[data-rec]", w), pb = $("[data-playrec]", w), db = $("[data-delrec]", w);
      if (pb) pb.onclick = () => { const r = S.get("recordings", key); if (r) window.SBSound.playClip(r.data); };
      if (db) db.onclick = () => { if (confirm("Delete this recording?")) { S.save("recordings", { id: key, deleted: true, data: "" }); const y = scrollY; route(); scrollTo(0, y); } };
      rb.onclick = () => recordClip(rb, key, w.dataset.label);
      const up = $("[data-uprec]", w);
      if (up) up.onchange = () => { const f = up.files[0]; if (f) saveClip(f, key, w.dataset.label, rb); };
    });
    const ej = $("#exportjson"); if (ej) ej.onclick = () => download("stillbekoming-backup-" + today() + ".json", S.exportJSON(), "application/json");
    const ec = $("#exportcsv"); if (ec) ec.onclick = () => {
      const rows = [["date", "activity", "topic", "kids", "your rating", "kids rating", "note"]];
      S.all("logs").sort((a, b) => (a.date || "").localeCompare(b.date || "")).forEach((l) => {
        const a = S.get("activities", l.activityId) || {};
        rows.push([l.date, a.title || "", topic(a.topicId).name, kids().filter((k) => (l.kidIds || []).includes(k.id)).map((k) => k.name).join(" & "), l.rating || "", l.kidRating ? ["", "not really", "ok", "loved it"][l.kidRating] : "", l.note || ""]);
      });
      download("stillbekoming-log-" + today() + ".csv", rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n"), "text/csv");
    };
    const ij = $("#importjson"); if (ij) ij.onchange = () => {
      const file = ij.files[0]; if (!file) return;
      file.text().then((t) => { try { S.importJSON(t); toast("Backup restored"); route(); } catch (err) { alert("Couldn't read that file: " + err.message); } });
    };
    const as = $("#addseed"); if (as) as.onclick = () => { S.addMissingSeed(); toast("Starter activities checked"); };
    const ra = $("#resetall"); if (ra) ra.onclick = () => { if (confirm("Erase everything on this device? If sync is on, your Google Sheet keeps a copy.") && confirm("Are you sure?")) { S.resetAll(); location.hash = "#/"; } };

    $$("[data-media]").forEach((el) => el.addEventListener("click", () => {
      S.save("logs", { activityId: el.dataset.media, kidIds: playKids(el.dataset.kid).map((k) => k.id), date: today(), note: "Opened from play mode" });
    }));
  }

  // Record a short clip with the microphone and save it as a recording.
  let activeRec = null;
  // Clean up a recording: trim the silence at both ends, make it louder,
  // keep at most 4 seconds, and re-encode it small enough to sync.
  async function polishClip(blobOrFile) {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    try {
      const raw = await ctx.decodeAudioData(await blobOrFile.arrayBuffer());
      const sr = raw.sampleRate, len = raw.length, ch = raw.numberOfChannels;
      const mono = new Float32Array(len);
      for (let c = 0; c < ch; c++) { const d = raw.getChannelData(c); for (let i = 0; i < len; i++) mono[i] += d[i] / ch; }
      const win = Math.max(1, Math.round(sr * 0.02)), rms = [];
      for (let i = 0; i < len; i += win) { let s = 0; const e = Math.min(i + win, len); for (let j = i; j < e; j++) s += mono[j] * mono[j]; rms.push(Math.sqrt(s / (e - i))); }
      let peak = 0; for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(mono[i]));
      if (peak < 0.004) return { silent: true };
      const loud = Math.max(...rms), th = loud * 0.1;
      let a = rms.findIndex((v) => v > th), b = rms.length - 1; while (b > a && rms[b] <= th) b--;
      let start = Math.max(0, a * win - Math.round(sr * 0.12)), end = Math.min(len, (b + 1) * win + Math.round(sr * 0.2));
      const long = end - start > sr * 4;
      if (long) end = start + sr * 4;
      const gain = Math.min(20, 0.9 / peak);
      const out = ctx.createBuffer(1, end - start, sr), od = out.getChannelData(0);
      for (let i = start; i < end; i++) od[i - start] = Math.max(-1, Math.min(1, mono[i] * gain));
      // play it silently into a recorder to compress it
      const dest = ctx.createMediaStreamDestination(), src = ctx.createBufferSource();
      src.buffer = out; src.connect(dest);
      const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"].find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
      const rec = new MediaRecorder(dest.stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : undefined);
      const chunks = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const stopped = new Promise((r) => (rec.onstop = r));
      if (ctx.state === "suspended") await ctx.resume();
      rec.start(); src.start();
      await new Promise((r) => (src.onended = r));
      await new Promise((r) => setTimeout(r, 150));
      rec.stop(); await stopped;
      const blob = new Blob(chunks, { type: rec.mimeType || mime || "audio/webm" });
      const data = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
      return { data, mime: blob.type, long };
    } finally { ctx.close && ctx.close(); }
  }
  async function saveClip(source, key, labelText, btn) {
    if (btn) { btn.disabled = true; btn.textContent = "⏳"; }
    let r;
    try { r = await polishClip(source); }
    catch (e) { if (btn) btn.disabled = false; alert("Couldn't open that recording. Try saving the memo as .m4a or .mp3 and pick it again."); const y0 = scrollY; route(); scrollTo(0, y0); return; }
    if (r.silent) { alert("That recording seems to be silent. Check the microphone isn't muted or covered, and try again."); const y0 = scrollY; route(); scrollTo(0, y0); return; }
    if (r.data.length > 45000) { alert("That clip is too big to sync. Try a shorter recording with just the one word."); const y0 = scrollY; route(); scrollTo(0, y0); return; }
    S.save("recordings", { id: key, label: labelText, data: r.data, mime: r.mime, deleted: false });
    toast(r.long ? "Saved the first 4 seconds" : "Saved your voice");
    window.SBSound.playClip(r.data);
    const y = scrollY; route(); scrollTo(0, y);
  }

  async function recordClip(btn, key, labelText) {
    if (activeRec) { activeRec.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { alert("This browser can't record audio. Try Chrome, Edge or Safari."); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { alert("The microphone isn't available. Allow microphone access for this site and try again."); return; }
    const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"].find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : undefined);
    const chunks = [];
    activeRec = rec;
    btn.textContent = "⏹"; btn.classList.add("recording");
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      activeRec = null;
      btn.classList.remove("recording");
      saveClip(new Blob(chunks, { type: rec.mimeType || mime || "audio/webm" }), key, labelText, btn);
    };
    rec.start();
    setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 4000);
  }

  function download(name, text, type) {
    const blob = new Blob([text], { type });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add("show"), 10);
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 2200);
  }

  document.addEventListener("sb-sync", (e) => {
    const d = $(".sync-dot"); if (d) { d.className = "sync-dot " + e.detail.state; d.title = e.detail.message; }
  });
  S.onChange(() => {
    // Re-render read-only screens when data arrives from another device.
    const name = (location.hash.replace(/^#\/?/, "").split(/[/?]/)[0]) || "home";
    if (["home", "topics", "topic", "kids", "kid", "review", "library", "activity"].includes(name) && !document.activeElement.matches("input,textarea,select")) {
      const y = window.scrollY; route(); window.scrollTo(0, y);
    }
  });
  window.addEventListener("hashchange", route);
  route();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
