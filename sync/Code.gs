/**
 * StillBekoming sync for Google Sheets.
 *
 * This small script turns one Google Sheet into the shared home for your
 * StillBekoming data, so your phone, laptop, tablet and TV all see the same
 * thing. Each kind of record gets its own tab (kids, activities, logs...).
 * The readable columns are for you; the "json" column is what the app uses.
 *
 * Setup (about 5 minutes, see README.md for screenshots-in-words):
 *  1. Open the StillBekoming Google Sheet > Extensions > Apps Script.
 *  2. Paste this whole file in place of what's there and save.
 *  3. Change SECRET below to your own passphrase, save again.
 *  4. Deploy > New deployment > type "Web app".
 *     Execute as: Me.  Who has access: Anyone.
 *  5. Copy the web app URL. In StillBekoming > Settings > Sync, paste the URL
 *     and the same passphrase.
 */

var SECRET = "change-me-to-your-own-passphrase";

var TABLES = ["kids", "topics", "activities", "milestones", "logs", "mstatus", "plans", "reviews", "stickers", "recordings"];

// Human-readable columns per tab (the app reads only id, updatedAt, deleted and json).
var READABLE = {
  kids: ["name", "birthdate"],
  topics: ["name", "label", "archived"],
  activities: ["title", "topicId", "format", "ages", "link", "why", "source"],
  milestones: ["topicId", "band", "text", "source"],
  logs: ["date", "activityId", "kidIds", "rating", "kidRating", "note"],
  mstatus: ["kidId", "milestoneId", "status", "date"],
  plans: ["date", "activityId", "kidIds", "done"],
  reviews: ["year", "kidId", "keep", "drop", "tryNext"],
  stickers: ["kidId", "emoji", "date"],
  recordings: ["label"] // the audio itself is inside the json column
};

function doGet() {
  return json_({ ok: true, app: "StillBekoming sync", time: new Date().toISOString() });
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: "Bad request" });
  }
  if (body.token !== SECRET) return json_({ ok: false, error: "Wrong passphrase" });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var since = Number(body.since) || 0;
    var changes = body.changes || {};
    var out = {};
    TABLES.forEach(function (t) {
      var sheet = sheetFor_(t);
      upsert_(sheet, t, changes[t] || []);
      out[t] = readSince_(sheet, since);
    });
    return json_({ ok: true, records: out, serverTime: Date.now() });
  } finally {
    lock.releaseLock();
  }
}

function sheetFor_(t) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(t);
  var header = ["id", "updatedAt", "deleted"].concat(READABLE[t]).concat(["json"]);
  if (!sh) {
    sh = ss.insertSheet(t);
    sh.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

function upsert_(sheet, t, records) {
  if (!records.length) return;
  var header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var last = sheet.getLastRow();
  var ids = last > 1 ? sheet.getRange(2, 1, last - 1, 2).getValues() : [];
  var index = {};
  ids.forEach(function (row, i) { index[row[0]] = { row: i + 2, updatedAt: Number(row[1]) || 0 }; });

  var appends = [];
  records.forEach(function (rec) {
    if (!rec || !rec.id) return;
    var values = header.map(function (col) {
      if (col === "json") return JSON.stringify(rec);
      var v = rec[col];
      if (v === undefined || v === null) return "";
      if (Array.isArray(v)) return v.join(", ");
      if (typeof v === "object") return JSON.stringify(v);
      return v;
    });
    var found = index[rec.id];
    if (!found) {
      appends.push(values);
      index[rec.id] = { row: -1, updatedAt: rec.updatedAt };
    } else if ((rec.updatedAt || 0) > found.updatedAt) {
      sheet.getRange(found.row, 1, 1, values.length).setValues([values]);
      found.updatedAt = rec.updatedAt;
    }
  });
  if (appends.length) {
    sheet.getRange(sheet.getLastRow() + 1, 1, appends.length, header.length).setValues(appends);
  }
}

function readSince_(sheet, since) {
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var cols = sheet.getLastColumn();
  var rows = sheet.getRange(2, 1, last - 1, cols).getValues();
  var out = [];
  rows.forEach(function (row) {
    if ((Number(row[1]) || 0) > since) {
      try { out.push(JSON.parse(row[cols - 1])); } catch (err) {}
    }
  });
  return out;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
