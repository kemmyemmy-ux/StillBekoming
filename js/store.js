/*
  StillBekoming data store.
  - Everything is kept on this device (localStorage) so the app works offline.
  - If a Google Sheet sync link is set in Settings, changes are sent to and
    pulled from that sheet so every device shares the same data.
  - Each record has an id and an updatedAt time. When two devices change the
    same record, the newer change wins.
*/
(function () {
  const KEY = "stillbekoming-data";
  const SCHEMA = 1;
  const TABLES = ["kids", "topics", "activities", "milestones", "logs", "mstatus", "plans", "reviews", "stickers", "recordings"];

  const uid = (p) => (p || "r") + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  const now = () => Date.now();

  function blank() {
    const s = { schema: SCHEMA, meta: { createdAt: now(), lastSync: 0, syncUrl: "", syncToken: "", voice: true, seeded: false } };
    TABLES.forEach((t) => (s[t] = []));
    return s;
  }

  function seedInto(s) {
    const seed = window.SB_SEED;
    const stamp = (r) => Object.assign({ updatedAt: 1 }, JSON.parse(JSON.stringify(r)));
    const newer = (seed.version || 1) > (s.meta.seedVersion || 1);
    ["topics", "activities", "milestones"].forEach((t) => {
      seed[t].forEach((r) => {
        const i = s[t].findIndex((x) => x.id === r.id);
        if (i < 0) s[t].push(stamp(r));
        // Refresh starter records nobody has edited (updatedAt is still 1).
        else if (newer && s[t][i].updatedAt === 1) s[t][i] = stamp(r);
      });
    });
    s.meta.seeded = true;
    s.meta.seedVersion = seed.version || 1;
  }

  function load() {
    let s;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    if (!s || !s.meta) s = blank();
    TABLES.forEach((t) => { if (!Array.isArray(s[t])) s[t] = []; });
    if (!s.meta.seeded || (window.SB_SEED.version || 1) > (s.meta.seedVersion || 1)) seedInto(s);
    return s;
  }

  let state = load();
  const listeners = [];

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { alert("This device is out of space for StillBekoming. Download a backup in Settings, then delete a few voice recordings."); }
    scheduleSync();
  }

  const Store = {
    TABLES,
    uid,
    get state() { return state; },
    meta() { return state.meta; },
    setMeta(patch) { Object.assign(state.meta, patch); localStorage.setItem(KEY, JSON.stringify(state)); },
    onChange(fn) { listeners.push(fn); },

    all(table, includeDeleted) {
      return state[table].filter((r) => includeDeleted || !r.deleted);
    },
    get(table, id) { return state[table].find((r) => r.id === id && !r.deleted); },

    save(table, rec) {
      rec = Object.assign({}, rec);
      if (!rec.id) rec.id = uid(table.slice(0, 3));
      rec.updatedAt = now();
      const i = state[table].findIndex((r) => r.id === rec.id);
      if (i >= 0) state[table][i] = Object.assign({}, state[table][i], rec);
      else state[table].push(rec);
      persist();
      return rec;
    },

    remove(table, id) {
      const r = state[table].find((x) => x.id === id);
      if (r) { r.deleted = true; r.updatedAt = now(); persist(); }
    },

    // ---- backup ----
    exportJSON() {
      return JSON.stringify({
        about: "StillBekoming backup. Each list holds records with an id and updatedAt (milliseconds since 1970). Open in any text editor or JSON viewer.",
        exportedAt: new Date().toISOString(),
        data: state
      }, null, 2);
    },
    importJSON(text) {
      const parsed = JSON.parse(text);
      const incoming = parsed.data || parsed;
      if (!incoming.meta) throw new Error("This doesn't look like a StillBekoming backup.");
      mergeRecords(incoming, true);
      persist();
    },
    resetAll() {
      const keep = { syncUrl: state.meta.syncUrl, syncToken: state.meta.syncToken };
      state = blank();
      Object.assign(state.meta, keep);
      seedInto(state);
      persist();
    },
    addMissingSeed() { seedInto(state); persist(); },

    // ---- sync ----
    sync: () => syncNow(),
    syncStatus: { state: "idle", message: "" }
  };

  function mergeRecords(incoming, all) {
    let changed = 0;
    TABLES.forEach((t) => {
      (incoming[t] || []).forEach((rec) => {
        if (!rec || !rec.id) return;
        const i = state[t].findIndex((r) => r.id === rec.id);
        if (i < 0) { state[t].push(rec); changed++; }
        else if ((rec.updatedAt || 0) > (state[t][i].updatedAt || 0)) { state[t][i] = rec; changed++; }
      });
    });
    return changed;
  }

  let syncTimer = null;
  function scheduleSync() {
    if (!state.meta.syncUrl) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(syncNow, 2500);
  }

  function setStatus(st, msg) {
    Store.syncStatus = { state: st, message: msg || "" };
    document.dispatchEvent(new CustomEvent("sb-sync", { detail: Store.syncStatus }));
  }

  async function syncNow() {
    const url = state.meta.syncUrl;
    if (!url) { setStatus("off", "Sync is not set up"); return; }
    if (!navigator.onLine) { setStatus("offline", "Offline. Will sync when back online."); return; }
    setStatus("syncing", "Syncing…");
    const since = Math.max(0, (state.meta.lastSync || 0) - 10 * 60 * 1000);
    const startedAt = now();
    const changes = {};
    TABLES.forEach((t) => { changes[t] = state[t].filter((r) => (r.updatedAt || 0) > since && r.updatedAt > 1); });
    try {
      const res = await fetch(url, {
        method: "POST",
        body: JSON.stringify({ action: "sync", token: state.meta.syncToken, since: since, changes: changes })
      });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "Sync failed");
      const changed = mergeRecords(out.records || {}, false);
      state.meta.lastSync = startedAt;
      localStorage.setItem(KEY, JSON.stringify(state));
      if (changed) listeners.forEach((fn) => fn());
      setStatus("ok", "Synced " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    } catch (e) {
      setStatus("error", "Couldn't sync: " + e.message);
    }
  }

  window.addEventListener("online", () => scheduleSync());
  window.addEventListener("focus", () => { if (state.meta.syncUrl && now() - (state.meta.lastSync || 0) > 60000) syncNow(); });
  if (state.meta.syncUrl) setTimeout(syncNow, 800);

  // ---- helpers shared across the app ----
  Store.ageYears = function (birthdate, at) {
    if (!birthdate) return null;
    const b = new Date(birthdate + "T12:00:00");
    const d = at ? new Date(at) : new Date();
    return (d - b) / (365.25 * 24 * 3600 * 1000);
  };
  Store.ageLabel = function (birthdate) {
    const a = Store.ageYears(birthdate);
    if (a == null) return "";
    const y = Math.floor(a);
    const m = Math.floor((a - y) * 12);
    return y + (y === 1 ? " year" : " years") + (m ? ", " + m + (m === 1 ? " month" : " months") : "");
  };
  Store.bandFor = function (age) {
    const bands = window.SB_SEED.ageBands;
    if (age == null) return null;
    return bands.find((b) => age >= b.min && age <= b.max) || (age < 2 ? bands[0] : bands[bands.length - 1]);
  };
  Store.fits = function (activity, age) {
    if (age == null || !activity.ages) return true;
    return age >= activity.ages[0] - 0.25 && age <= activity.ages[1] + 0.25;
  };
  // A single 1–5 score for a log: the parent's rating, or the kid's face rating translated.
  Store.scoreOf = function (log) {
    if (log.rating) return log.rating;
    if (log.kidRating) return { 1: 1.5, 2: 3, 3: 5 }[log.kidRating];
    return null;
  };

  window.Store = Store;
})();
