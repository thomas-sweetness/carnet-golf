(function () {
  "use strict";

  // =====================================================================
  // Outils
  // =====================================================================
  var app = document.getElementById("app");
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function load(key, fb) {
    try { var r = localStorage.getItem(key); return r ? JSON.parse(r) : fb; } catch (e) { return fb; }
  }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function signed(n) { return n > 0 ? "+" + n : (n === 0 ? "E" : String(n)); }
  function fmtDate(iso, opt) { return new Date(iso).toLocaleDateString("fr-FR", opt || { day: "numeric", month: "short", year: "numeric" }); }
  function fmtShort(iso) { var d = new Date(iso); return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2); }
  function avg(a) { return a.length ? a.reduce(function (s, v) { return s + v; }, 0) / a.length : null; }
  function r1(v) { return Math.round(v * 10) / 10; }

  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("on"); }, 2600);
  }

  // ---------- Icônes (traits fins) ----------
  var P = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    next: '<path d="M9 18l6-6-6-6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2.5 4L16 12H5"/>',
    club: '<path d="M7 3l6.5 14.5"/><path d="M13.5 17.5c1.5-.6 3.6-.4 4.5.7.8 1 .3 2.3-1.2 2.6l-3.6.7c-.9.2-1.6-.9-1.1-1.7z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    shuffle: '<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
    doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14"/><path d="M15 6v14"/>',
    list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    upload: '<path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4"/><path d="M15.4 6.5l-6.8 4"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    expand: '<path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/>',
    shrink: '<path d="M9 4v5H4"/><path d="M15 4v5h5"/><path d="M9 20v-5H4"/><path d="M15 20v-5h5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
    locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/><circle cx="12" cy="12" r="7"/>',
    ball: '<circle cx="12" cy="12" r="8"/><circle cx="10" cy="9" r=".6"/><circle cx="13" cy="9.5" r=".6"/><circle cx="11.5" cy="12.5" r=".6"/><circle cx="14.5" cy="12.5" r=".6"/>',
    swing: '<path d="M5 19c4-1 8-5 10-10"/><circle cx="17" cy="6" r="2.5"/>',
    putt: '<path d="M4 18h16"/><circle cx="16" cy="15.5" r="2.5"/><path d="M6 18V6l5 2-5 2"/>',
    driver: '<path d="M4 20l9-9"/><path d="M13 11c2-2 5-3 7-1s0 4-2 5-4 0-5-4z"/>',
    irons: '<path d="M5 3l7 14"/><path d="M12 17l5 1-1 3-5-1z"/><path d="M17 3l-2 6"/>',
    approach: '<path d="M3 19c3-9 9-13 18-13"/><path d="M17 4l4 2-3 3"/><circle cx="4" cy="19" r="1.5"/>',
    bunker: '<path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M5 13c2-3 5-4 7-4s5 1 7 4"/>',
    body: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7v7"/><path d="M8 21l4-7 4 7"/><path d="M6 10l6-2 6 2"/>',
    game: '<path d="M5 21V8"/><path d="M5 8h8l-2 3 2 3H5"/><path d="M14 21c0-2.5 2-4 4-4s3 1.5 3 4"/>',
    // météo
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2"/><path d="M12 19.8V22"/><path d="M4.9 4.9l1.6 1.6"/><path d="M17.5 17.5l1.6 1.6"/><path d="M2 12h2.2"/><path d="M19.8 12H22"/><path d="M4.9 19.1l1.6-1.6"/><path d="M17.5 6.5l1.6-1.6"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    partly: '<path d="M8 3v1.5"/><path d="M3.8 5.8l1 1"/><path d="M2 10h1.5"/><path d="M5.3 13.2A4 4 0 1 1 11.5 8"/><path d="M17.5 20H9a4 4 0 1 1 .8-7.9A5 5 0 0 1 19.5 13a3.5 3.5 0 0 1-2 7z"/>',
    cloud: '<path d="M17.5 19H8a5 5 0 1 1 1-9.9A6 6 0 0 1 20.4 11 4 4 0 0 1 17.5 19z"/>',
    rain: '<path d="M17.5 15H8a5 5 0 1 1 1-9.9A6 6 0 0 1 20.4 7 4 4 0 0 1 17.5 15z"/><path d="M8 18l-1 3"/><path d="M12 18l-1 3"/><path d="M16 18l-1 3"/>',
    snow: '<path d="M17.5 14H8a5 5 0 1 1 1-9.9A6 6 0 0 1 20.4 6 4 4 0 0 1 17.5 14z"/><path d="M8 18h.01"/><path d="M12 20h.01"/><path d="M16 18h.01"/>',
    storm: '<path d="M17.5 14H8a5 5 0 1 1 1-9.9A6 6 0 0 1 20.4 6 4 4 0 0 1 17.5 14z"/><path d="M12 15l-2 4h4l-2 4"/>',
    fog: '<path d="M4 9h16"/><path d="M3 13h18"/><path d="M5 17h14"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
    dawn: '<path d="M3 18h18"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M5 21h14"/>',
    sunrise: '<path d="M3 18h18"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 3v6"/><path d="M9 6l3-3 3 3"/>',
    sunset: '<path d="M3 18h18"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 9V3"/><path d="M9 6l3 3 3-3"/>',
    dusk: '<path d="M3 18h18"/><path d="M5 21h14"/><path d="M16 9.5A4.5 4.5 0 1 1 11.5 5a3.5 3.5 0 0 0 4.5 4.5z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    alert: '<path d="M12 3.5 2.5 20h19L12 3.5z"/><path d="M12 10v4.5"/><path d="M12 17.3v.2"/>',
    sat: '<path d="M5 12a7 7 0 0 1 7-7"/><path d="M8.5 12A3.5 3.5 0 0 1 12 8.5"/><circle cx="12" cy="12" r="1.3"/><path d="M12 12l7 7"/><path d="M15 19h4v-4"/>'
  };
  function ic(name, cls) { return '<svg class="i ' + (cls || "") + '" viewBox="0 0 24 24">' + (P[name] || "") + "</svg>"; }

  // =====================================================================
  // Stockage
  // =====================================================================
  var K = {
    round: "golf_round_v1", history: "golf_history_v1", notes: "golf_notes_v1", seeded: "golf_seeded_v1",
    ucourses: "golf_courses_v1", geo: "golf_geo_v1", profile: "golf_profile_v1", clubs: "golf_clubs_v2",
    plans: "golf_plans_v1", weather: "golf_weather_v1", slopes: "golf_slopes_v1"
  };
  var profile = load(K.profile, { name: "", theme: "auto" });
  var history = load(K.history, []);
  var notes = load(K.notes, {});
  var userCourses = load(K.ucourses, {});
  var geoOver = load(K.geo, {});
  var round = load(K.round, null);
  var plansState = load(K.plans, { custom: [], checks: {}, hidden: [] });
  var slopes = load(K.slopes, {});
  function persist(what) {
    if (what === "profile") save(K.profile, profile);
    if (what === "history") save(K.history, history);
    if (what === "notes") save(K.notes, notes);
    if (what === "courses") { save(K.ucourses, userCourses); rebuildCourses(); }
    if (what === "geo") save(K.geo, geoOver);
    if (what === "slopes") save(K.slopes, slopes);
    if (what === "round") save(K.round, round);
    if (what === "plans") save(K.plans, plansState);
    if (what === "clubs") save(K.clubs, clubs);
  }

  function applyTheme() {
    var t = profile.theme || "auto";
    if (t === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", t);
  }
  applyTheme();

  // =====================================================================
  // Parcours
  // =====================================================================
  var BUILTIN = window.BUILTIN_COURSES || {};
  if (BUILTIN.barbaroux) BUILTIN.barbaroux.center = [43.40622, 6.17148];
  if (BUILTIN.merignies) BUILTIN.merignies.center = [50.51053, 3.13689];
  if (BUILTIN.vertparc) BUILTIN.vertparc.center = [50.57015, 2.83700];
  try {
    var GB = window.GEO_BARBAROUX;
    if (BUILTIN.barbaroux && Array.isArray(GB) && GB.length === BUILTIN.barbaroux.holes.length) {
      GB.forEach(function (x, k) {
        if (!x) return;
        if (x.g) BUILTIN.barbaroux.holes[k].g = x.g;
        if (Array.isArray(x.hz)) BUILTIN.barbaroux.holes[k].hz = x.hz;
      });
    }
  } catch (e) {}

  var COURSES, COURSE_IDS, resolvedCache = { k: "", v: null };
  function rebuildCourses() {
    COURSES = Object.assign({}, BUILTIN, userCourses);
    COURSE_IDS = Object.keys(COURSES);
    resolvedCache = { k: "", v: null };
  }
  rebuildCourses();

  function teeOf(c, id) {
    for (var k = 0; k < c.tees.length; k++) if (c.tees[k].id === id) return c.tees[k];
    return c.tees[0];
  }
  function rawHole(cid, key) {
    var c = COURSES[cid];
    if (!c) return null;
    if (c.loops) {
      var m = String(key).match(/^(.+)-(\d+)$/);
      return m && c.loops[m[1]] ? c.loops[m[1]].holes[+m[2] - 1] : null;
    }
    return c.holes[key] || null;
  }
  function allKeys(cid) {
    var c = COURSES[cid], out = [];
    if (!c) return out;
    if (c.loops) Object.keys(c.loops).forEach(function (l) { for (var n = 1; n <= 9; n++) out.push(l + "-" + n); });
    else c.holes.forEach(function (h, k) { out.push(k); });
    return out;
  }
  function holeGeo(cid, key) {
    var h = rawHole(cid, key);
    var g = Object.assign({}, (h && h.g) || {}, (geoOver[cid] && geoOver[cid][key]) || {});
    Object.keys(g).forEach(function (k) { if (g[k] === null) delete g[k]; });
    return g;
  }
  function holeHazards(cid, key) {
    var h = rawHole(cid, key);
    return h && Array.isArray(h.hz) ? h.hz : [];
  }
  function loopsLabel(c, loops) { return loops.map(function (l) { return c.loops[l].name; }).join(" + "); }
  function nbHolesOf(cid) { var c = COURSES[cid]; return c.loops ? 18 : c.holes.length; }

  // Options de partie : {loops:[a,b]} (golf à boucles), {part:"all"|"out"|"in"|"twice"}
  function playOptions(cid) {
    var c = COURSES[cid];
    if (!c) return [];
    if (c.loops) return null;
    if (c.holes.length === 18) return [
      { v: "all", l: "18 trous", n: 18 }, { v: "out", l: "9 trous aller", n: 9 }, { v: "in", l: "9 trous retour", n: 9 }];
    return [{ v: "all", l: "9 trous", n: 9 }, { v: "twice", l: "18 trous (2 tours)", n: 18 }];
  }

  function resolveCourse(cid, opt) {
    var c = COURSES[cid];
    if (!c) return null;
    opt = opt || {};
    var ck = cid + "|" + JSON.stringify(opt);
    if (resolvedCache.k === ck && resolvedCache.v) return resolvedCache.v;
    var holes = [], label = "";
    if (c.loops) {
      var loops = opt.loops && opt.loops.length ? opt.loops : c.defaultLoops;
      var table = loops.length === 2 && c.pairIndex ? c.pairIndex[loops.slice().sort().join("|")] : null;
      loops.forEach(function (l, li) {
        c.loops[l].holes.forEach(function (h, n) {
          var i;
          if (loops.length === 1) i = h.r;
          else if (table && table[l]) i = table[l][n];
          else i = li === 0 ? 2 * h.r - 1 : 2 * h.r;
          holes.push(Object.assign({}, h, { i: i, key: l + "-" + (n + 1), loopName: c.loops[l].name }));
        });
      });
      label = loopsLabel(c, loops);
    } else {
      var base = c.holes.map(function (h, k) { return Object.assign({}, h, { key: k }); });
      var part = opt.part || "all";
      if (part === "out") { holes = base.slice(0, 9); label = "Aller"; }
      else if (part === "in") { holes = base.slice(9, 18); label = "Retour"; }
      else if (part === "twice") {
        holes = base.map(function (h) { return Object.assign({}, h, { i: h.i ? 2 * h.i - 1 : null }); })
          .concat(base.map(function (h) { return Object.assign({}, h, { i: h.i ? 2 * h.i : null }); }));
        label = "2 tours";
      } else holes = base;
      // Sur 9 trous, l'index devient le rang de difficulté (1 à 9)
      if (holes.length === 9 && holes.some(function (h) { return h.i > 9; })) {
        var order = holes.map(function (h, k) { return { k: k, i: h.i || 99 }; }).sort(function (a, b) { return a.i - b.i; });
        order.forEach(function (o, rank) { holes[o.k] = Object.assign({}, holes[o.k], { i: rank + 1 }); });
      }
    }
    var v = Object.assign({}, c, { id: cid, holes: holes, optLabel: label,
      fullName: c.name + (label ? " (" + label + ")" : "") });
    resolvedCache = { k: ck, v: v };
    return v;
  }
  function roundCourse() { return round && round.course && COURSES[round.course.id] ? resolveCourse(round.course.id, round.course.opt) : null; }
  function curHole() { return round.holes[round.holeIndex]; }
  function curKey(idx) {
    var c = roundCourse();
    var k = idx == null ? round.holeIndex : idx;
    return c && c.holes[k] ? c.holes[k].key : k;
  }

  // Anciennes versions : migration
  (function migrate() {
    var map = function (k) { k = +k; return k < 9 ? "valutte-" + (k + 1) : "rupilly-" + (k - 8); };
    [geoOver, notes].forEach(function (store) {
      var s = store.merignies;
      if (!s) return;
      Object.keys(s).forEach(function (k) { if (/^\d+$/.test(k)) { s[map(k)] = s[k]; delete s[k]; } });
    });
    if (round && round.course) {
      if (round.course.loops && !round.course.opt) round.course.opt = { loops: round.course.loops };
      if (round.course.id === "merignies" && !round.course.opt) round.course.opt = { loops: ["valutte", "rupilly"] };
      if (!COURSES[round.course.id]) round = null;
    }
    if (round && (!round.holes || !round.course)) round = null;
    save(K.geo, geoOver); save(K.notes, notes); save(K.round, round);
  })();

  // Partie déjà jouée, injectée une seule fois
  if (!load(K.seeded, false)) {
    var mer = [[4,4],[4,3],[5,5],[3,3],[7,4],[5,4],[5,4],[4,3],[6,4],[4,4],[6,3],[5,5],[4,3],[5,5],[5,4],[5,4],[7,4],[5,5]];
    var already = history.some(function (r) { return String(r.date).slice(0, 10) === "2026-07-23"; });
    if (!already && (!profile.name || /thomas/i.test(profile.name))) {
      history.push({
        date: "2026-07-23T12:00:00.000Z", course: "Golf de Mérignies (La Valutte + Rupilly)", courseId: "merignies",
        format: "stableford", type: "competition", countsForIndex: true, totalScore: 89, totalPar: 71,
        holes: mer.map(function (x, k) { return { hole: k + 1, score: x[0], par: x[1] }; }),
        putts: 32, avgPutts: "1.8", fwHit: 6, fwCount: 12, girHit: 4, girCount: 17, udHit: 2, udCount: 5, stablefordPoints: 33
      });
      persist("history");
    }
    save(K.seeded, true);
  }

  // =====================================================================
  // Clubs
  // =====================================================================
  var DEFAULT_CLUBS = [
    { id: "dr", name: "Driver", manual: 223 }, { id: "b3", name: "Bois 3", manual: 195 },
    { id: "f5", name: "Fer 5", manual: 175 }, { id: "f6", name: "Fer 6", manual: 160 },
    { id: "f7", name: "Fer 7", manual: 145 }, { id: "f8", name: "Fer 8", manual: 138 },
    { id: "f9", name: "Fer 9", manual: 128 }, { id: "pw", name: "PW", manual: 110 },
    { id: "w56", name: "56°", manual: 70 }, { id: "w60", name: "60°", manual: 43 },
    { id: "pt", name: "Putter", manual: null, putter: true }
  ];
  var clubs = load(K.clubs, null) || { list: clone(DEFAULT_CLUBS), shots: {} };
  function clubById(id) { return clubs.list.filter(function (c) { return c.id === id; })[0]; }
  function clubStats(id) {
    var s = (clubs.shots[id] || []).map(function (x) { return x.d; });
    if (!s.length) return { n: 0, avg: null };
    // moyenne sans les coups ratés extrêmes (on écarte le 1/5 le plus court au-delà de 5 coups)
    var sorted = s.slice().sort(function (a, b) { return a - b; });
    var cut = sorted.length >= 5 ? Math.floor(sorted.length / 5) : 0;
    var kept = sorted.slice(cut);
    return { n: s.length, avg: Math.round(avg(kept)), max: Math.round(sorted[sorted.length - 1]) };
  }
  function clubDistance(c) {
    var st = clubStats(c.id);
    if (st.n >= 3) return { d: st.avg, src: "auto", n: st.n };
    return { d: c.manual, src: "manual", n: st.n };
  }
  function suggestClub(dist) {
    if (dist == null || dist < 20) return null;
    var best = null;
    clubs.list.forEach(function (c) {
      if (c.putter) return;
      var d = clubDistance(c).d;
      if (!d) return;
      var diff = Math.abs(d - dist);
      if (!best || diff < best.diff) best = { c: c, d: d, diff: diff };
    });
    return best;
  }

  // =====================================================================
  // Navigation (avec le bouton retour d'Android)
  // =====================================================================
  var VIEWS = {};
  var current = { name: null, params: null };
  var leaveHook = null;
  function go(name, params, replace) {
    var st = { name: name, params: params || {} };
    if (replace) history_replace(st); else history_push(st);
    show(st);
  }
  function history_push(st) { try { window.history.pushState(st, ""); } catch (e) {} }
  function history_replace(st) { try { window.history.replaceState(st, ""); } catch (e) {} }
  function back() { window.history.length > 1 ? window.history.back() : go("home", {}, true); }
  window.addEventListener("popstate", function (e) {
    closeSheet();
    show(e.state && e.state.name ? e.state : { name: "home", params: {} });
  });
  var updateWaiting = false;
  function show(st) {
    if (updateWaiting && st.name !== "play") { updateWaiting = false; history_replace(st); location.reload(); return; }
    if (leaveHook) { try { leaveHook(); } catch (e) {} leaveHook = null; }
    current = st;
    var fn = VIEWS[st.name] || VIEWS.home;
    fn(st.params || {});
    window.scrollTo(0, 0);
  }
  function page(html, cls) {
    app.innerHTML = '<section class="view ' + (cls || "") + '">' + html + "</section>";
    $$("[data-back]", app).forEach(function (b) { b.addEventListener("click", back); });
    $$("[data-go]", app).forEach(function (b) {
      b.addEventListener("click", function () { go(b.getAttribute("data-go"), JSON.parse(b.getAttribute("data-p") || "{}")); });
    });
    return app.firstChild;
  }
  function topbar(title, right) {
    return '<div class="topbar"><button class="icon-btn" data-back aria-label="Retour">' + ic("back") + "</button><h1>" + esc(title) + "</h1>" + (right || "") + "</div>";
  }
  function on(id, ev, fn) { var e = document.getElementById(id); if (e) e.addEventListener(ev, fn); return e; }

  // ---------- Feuille du bas ----------
  function openSheet(html, bind) {
    $("#sheetBody").innerHTML = html;
    $("#sheet").classList.add("on");
    $("#sheetBg").classList.add("on");
    if (bind) bind($("#sheetBody"));
  }
  function closeSheet() { $("#sheet").classList.remove("on"); $("#sheetBg").classList.remove("on"); }
  $("#sheetBg").addEventListener("click", closeSheet);
  function confirmSheet(title, text, okLabel, onOk, danger) {
    openSheet("<h3>" + esc(title) + "</h3><p>" + esc(text) + '</p><button class="btn ' + (danger ? "danger" : "") + '" id="shOk">' + esc(okLabel) +
      '</button><button class="btn ghost" id="shNo">Annuler</button>', function () {
      on("shOk", "click", function () { closeSheet(); onOk(); });
      on("shNo", "click", closeSheet);
    });
  }

  // =====================================================================
  // Géométrie
  // =====================================================================
  function distM(a, b) {
    var R = 6371000, t = Math.PI / 180;
    var dLat = (b[0] - a[0]) * t, dLon = (b[1] - a[1]) * t;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function toXY(o, p) { return [(p[1] - o[1]) * 111320 * Math.cos(o[0] * Math.PI / 180), (p[0] - o[0]) * 110540]; }
  function fromXY(o, xy) { return [o[0] + xy[1] / 110540, o[1] + xy[0] / (111320 * Math.cos(o[0] * Math.PI / 180))]; }
  function r6(p) { return [Math.round(p[0] * 1e6) / 1e6, Math.round(p[1] * 1e6) / 1e6]; }

  // =====================================================================
  // Position GPS (partagée par la météo et la carte)
  // =====================================================================
  var me = null, watchId = null, gpsListeners = [], gpsError = null;
  function startWatch() {
    if (watchId !== null || !("geolocation" in navigator)) return;
    watchId = navigator.geolocation.watchPosition(function (p) {
      me = { pos: [p.coords.latitude, p.coords.longitude], acc: p.coords.accuracy, t: Date.now() };
      gpsError = null;
      gpsListeners.forEach(function (f) { f(); });
    }, function (err) {
      gpsError = err.code === 1 ? "refus" : "introuvable";
      gpsListeners.forEach(function (f) { f(); });
    }, { enableHighAccuracy: true, maximumAge: 3000, timeout: 30000 });
  }
  function stopWatch() { if (watchId !== null) { navigator.geolocation.clearWatch(watchId); watchId = null; } }
  function oncePosition(cb) {
    if (me && Date.now() - me.t < 10 * 60000) { cb(me.pos); return; }
    if (!("geolocation" in navigator)) { cb(null, "indispo"); return; }
    navigator.geolocation.getCurrentPosition(function (p) {
      me = { pos: [p.coords.latitude, p.coords.longitude], acc: p.coords.accuracy, t: Date.now() };
      cb(me.pos);
    }, function (err) { cb(null, err.code === 1 ? "refus" : "introuvable"); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  }

  // =====================================================================
  // Premier lancement
  // =====================================================================
  VIEWS.welcome = function () {
    page('<div class="welcome"><div class="logo">' + ic("flag") + "</div><h1>Bienvenue dans ton carnet de golf</h1>" +
      "<p>Carte GPS des trous, parties, clubs, entraînement. Comment tu t'appelles ?</p>" +
      '<input class="input" id="wName" placeholder="Ton prénom" autocomplete="given-name" />' +
      '<button class="btn" id="wGo">C\'est parti</button></div>');
    on("wGo", "click", function () {
      var n = $("#wName").value.trim();
      if (!n) { $("#wName").focus(); return; }
      profile.name = n;
      persist("profile");
      go("home", {}, true);
    });
  };

  // =====================================================================
  // Accueil
  // =====================================================================
  function greeting() {
    var h = new Date().getHours();
    return h >= 18 || h < 5 ? "Bonsoir" : "Bonjour";
  }
  VIEWS.home = function () {
    if (!profile.name) { VIEWS.welcome(); return; }
    var today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    var rc = roundCourse();
    var resume = rc ? '<button class="resume-banner" id="hResume"><span class="fill"></span><span class="dot"></span><span>Reprendre la partie<span class="s">' +
      esc(rc.short + (rc.optLabel ? " · " + rc.optLabel : "")) + " · trou " + (round.holeIndex + 1) + "/" + round.holes.length + "</span></span>" +
      '<span style="margin-left:auto">' + ic("next") + "</span></button>" : "";
    var nt = nextTaskAny();
    var tw = trainWeek(), tt = tw.ses.filter(function (s) { return s.day === tw.today && !s.done; })[0];
    var hp = activePlan() || tw.plan, hpr = hp ? planProgress(hp) : null;
    var idx = profile.index != null && profile.index !== "" ? ' · <b class="idx">Index ' + fmtIndex(profile.index) + "</b>" : "";
    page('<div class="home-head"><div class="hello">' + greeting() + " " + esc(profile.name) + "<small>" + esc(today) + idx + "</small></div>" +
      '<button class="icon-btn" data-go="settings" aria-label="Réglages">' + ic("gear") + "</button></div>" +
      '<div class="widgets"><div class="wdg wdg-wx" id="wx" role="button" tabindex="0"><div class="wx-empty">Météo…</div></div><div class="wdg wdg-sun" id="sun"></div></div>' +
      '<div class="wx-strip" id="wxH"></div>' + resume +
      '<div class="bento">' +
      '<button class="tile wide play" data-go="newround"><span class="ic">' + ic("flag") + '</span><span><span class="lb">Jouer une partie</span>' +
      '<span class="ds">Entraînement ou compétition, 9 ou 18 trous</span></span><span class="go">' + ic("next") + "</span></button>" +
      '<button class="tile" data-go="train"><span class="ic">' + ic("target") + '</span><span><span class="lb">Entraînement</span><span class="ds">' +
      esc(plansState.live ? "Séance en cours" : tt ? "Aujourd'hui · " + shorten(String(tt.body).replace(/\*\*/g, ""), 38) : nt ? nt.sectorLabel + " · " + shorten(nt.task.text, 38) : "Secteurs et plans") + "</span>" +
      (hpr && hpr.total ? '<span class="tile-prog"><span class="ds">' + hpr.pct + " % du plan</span>" + progBar(hpr.pct) + "</span>" : "") + "</span></button>" +
      '<button class="tile" data-go="clubs"><span class="ic gold">' + ic("club") + '</span><span><span class="lb">Mes clubs</span><span class="ds">Distances de chaque club</span></span></button>' +
      '<button class="tile" data-go="carnet"><span class="ic gold">' + ic("book") + '</span><span><span class="lb">Carnet de parcours</span><span class="ds">' +
      COURSE_IDS.length + " parcours, notes par trou</span></span></button>" +
      '<button class="tile" data-go="stats"><span class="ic">' + ic("chart") + '</span><span><span class="lb">Statistiques</span><span class="ds">' +
      history.length + " partie" + (history.length > 1 ? "s" : "") + " enregistrée" + (history.length > 1 ? "s" : "") + "</span></span></button>" +
      "</div>");
    renderWeather();
    bindResume();
  };
  // Appui court : reprendre. Appui long (1,2 s) : proposer de supprimer la partie.
  function bindResume() {
    var b = $("#hResume");
    if (!b) return;
    var timer = null, fired = false;
    function cancel() { clearTimeout(timer); timer = null; b.classList.remove("pressing"); }
    b.addEventListener("pointerdown", function () {
      fired = false;
      b.classList.add("pressing");
      timer = setTimeout(function () {
        fired = true; cancel();
        if (navigator.vibrate) navigator.vibrate(60);
        deleteRoundSheet();
      }, 1200);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { b.addEventListener(ev, cancel); });
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    b.addEventListener("click", function (e) { if (fired) { e.preventDefault(); fired = false; return; } go("play", {}); });
  }
  function deleteRoundSheet(after) {
    var rc = roundCourse();
    confirmSheet("Supprimer la partie en cours ?", (rc ? rc.short + ", trou " + (round.holeIndex + 1) + "/" + round.holes.length + ". " : "") +
      "Les scores et les coups déjà saisis seront effacés définitivement. Rien ne sera gardé dans tes statistiques.", "Oui, supprimer la partie", function () {
      round = null; persist("round"); toast("Partie supprimée");
      if (after) after(); else show(current);
    }, true);
  }
  function fmtIndex(v) { return String(v).replace(".", ","); }
  function shorten(s, n) { s = String(s).replace(/\*\*/g, ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; }

  // ---------- Météo (Open-Meteo, sans clé) ----------
  var WMO = function (code, isDay) {
    if (code === 0 || code === 1) return isDay === 0 ? "moon" : "sun";
    if (code === 2) return "partly";
    if (code === 3) return "cloud";
    if (code === 45 || code === 48) return "fog";
    if (code >= 51 && code <= 67) return "rain";
    if (code >= 71 && code <= 77) return "snow";
    if (code >= 80 && code <= 82) return "rain";
    if (code >= 85 && code <= 86) return "snow";
    if (code >= 95) return "storm";
    return "cloud";
  };
  var WMO_TXT = function (code) {
    if (code === 0) return "Ciel dégagé";
    if (code === 1) return "Plutôt dégagé";
    if (code === 2) return "Éclaircies";
    if (code === 3) return "Couvert";
    if (code === 45 || code === 48) return "Brouillard";
    if (code >= 51 && code <= 57) return "Bruine";
    if (code >= 61 && code <= 67) return "Pluie";
    if (code >= 71 && code <= 77) return "Neige";
    if (code >= 80 && code <= 82) return "Averses";
    if (code >= 95) return "Orage";
    return "Nuageux";
  };
  function windDir(deg) {
    var d = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
    return d[Math.round(((deg % 360) / 45)) % 8];
  }
  function renderWeather() {
    var box = $("#wx");
    if (!box) return;
    var cache = load(K.weather, null);
    if (cache && Date.now() - cache.t < 20 * 60000) { drawWeather(cache); return; }
    if (cache) drawWeather(cache);
    oncePosition(function (pos, err) {
      if (!pos) {
        if (!cache) {
          box.innerHTML = '<div class="wx-empty">' + (err === "refus" ? "Autorise la localisation pour voir la météo là où tu es." :
            "Position introuvable pour la météo.") + '<br><button id="wxRetry">Réessayer</button></div>';
          on("wxRetry", "click", function () { me = null; renderWeather(); });
        }
        return;
      }
      var url = "https://api.open-meteo.com/v1/forecast?latitude=" + pos[0].toFixed(3) + "&longitude=" + pos[1].toFixed(3) +
        "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,is_day" +
        "&hourly=temperature_2m,weather_code,precipitation_probability,wind_speed_10m,is_day&forecast_hours=9&timezone=auto&wind_speed_unit=kmh";
      var place = cache && cache.place && cache.pos && distM(cache.pos, pos) < 5000 ? Promise.resolve(cache.place) :
        fetch("https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&accept-language=fr&lat=" + pos[0].toFixed(3) + "&lon=" + pos[1].toFixed(3))
          .then(function (r) { return r.json(); })
          .then(function (j) { var a = j.address || {}; return a.city || a.town || a.village || a.municipality || ""; })
          .catch(function () { return ""; });
      Promise.all([fetch(url).then(function (r) { return r.json(); }), place]).then(function (res) {
        var d = { t: Date.now(), pos: pos, place: res[1], data: res[0] };
        save(K.weather, d);
        drawWeather(d);
      }).catch(function () {
        if (!cache) box.innerHTML = '<div class="wx-empty">Météo indisponible (pas de réseau ?).</div>';
      });
    });
  }
  function drawWeather(w) {
    var box = $("#wx");
    if (!box || !w.data || !w.data.current) return;
    var c = w.data.current, h = w.data.hourly || {};
    box.innerHTML = '<div class="wx-top">' + ic(WMO(c.weather_code, c.is_day)) + '<span class="t num">' + Math.round(c.temperature_2m) + "°</span></div>" +
      '<div class="wx-d">' + WMO_TXT(c.weather_code) + "</div>" +
      '<div class="wx-s">' + ic("wind") + Math.round(c.wind_speed_10m) + " km/h " + windDir(c.wind_direction_10m) + "</div>" +
      '<div class="wx-s pl">' + (w.place ? esc(w.place) + " · " : "") + "ressenti " + Math.round(c.apparent_temperature) + "°</div>";
    box.onclick = function () { window.open(meteoblueUrl(w.pos), "_blank", "noopener"); };
    var strip = $("#wxH"), times = h.time || [], hours = "";
    for (var k = 1; k < times.length && k <= 4; k++) {
      var pp = h.precipitation_probability ? h.precipitation_probability[k] : null;
      hours += '<div class="wx-h"><span class="h">' + times[k].slice(11, 13) + "h</span>" + ic(WMO(h.weather_code[k], h.is_day ? h.is_day[k] : 1)) +
        '<span class="num">' + Math.round(h.temperature_2m[k]) + "°</span>" + (pp >= 20 ? '<span class="p">' + pp + "%</span>" : "") + "</div>";
    }
    if (strip) strip.innerHTML = hours;
    drawSun(w.pos);
  }
  function meteoblueUrl(pos) {
    function f(v, pz, ng) { return Math.abs(v).toFixed(3) + (v >= 0 ? pz : ng); }
    return "https://www.meteoblue.com/fr/meteo/semaine/" + f(pos[0], "N", "S") + f(pos[1], "E", "W");
  }
  // ---------- Soleil : aube, lever, coucher, crépuscule (calcul local, d'après SunCalc) ----------
  function sunTimes(date, lat, lng) {
    var rad = Math.PI / 180, dayMs = 864e5, J1970 = 2440588, J2000 = 2451545, J0 = 0.0009, e = rad * 23.4397;
    var d = date.valueOf() / dayMs - 0.5 + J1970 - J2000;
    var lw = rad * -lng, phi = rad * lat;
    var n = Math.round(d - J0 - lw / (2 * Math.PI));
    var ds = J0 + lw / (2 * Math.PI) + n;
    var M = rad * (357.5291 + 0.98560028 * ds);
    var C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
    var L = M + C + rad * 102.9372 + Math.PI;
    var dec = Math.asin(Math.sin(e) * Math.sin(L));
    var Jnoon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    function fromJ(j) { return new Date((j + 0.5 - J1970) * dayMs); }
    function pair(h) {
      var cosw = (Math.sin(h * rad) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
      if (cosw < -1 || cosw > 1) return [null, null];
      var w = Math.acos(cosw);
      var Jset = J2000 + (J0 + (w + lw) / (2 * Math.PI) + n) + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
      return [fromJ(Jnoon - (Jset - Jnoon)), fromJ(Jset)];
    }
    var civ = pair(-6), sun = pair(-0.833);
    return { dawn: civ[0], rise: sun[0], set: sun[1], dusk: civ[1] };
  }
  function drawSun(pos) {
    var box = $("#sun");
    if (!box || !pos) return;
    var t = sunTimes(new Date(), pos[0], pos[1]), now = Date.now();
    function hm(d) { return d ? ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) : "—"; }
    var rows = [["dawn", "Aube", "dawn"], ["rise", "Lever", "sunrise"], ["set", "Coucher", "sunset"], ["dusk", "Crépuscule", "dusk"]];
    var nextK = null;
    rows.forEach(function (r) { if (!nextK && t[r[0]] && t[r[0]] > now) nextK = r[0]; });
    box.innerHTML = rows.map(function (r) {
      return '<div class="sun-r' + (r[0] === nextK ? " next" : "") + '">' + ic(r[2]) + '<span class="l">' + r[1] + '</span><span class="v num">' + hm(t[r[0]]) + "</span></div>";
    }).join("");
  }

  // =====================================================================
  // Réglages
  // =====================================================================
  VIEWS.settings = function () {
    page(topbar("Réglages") +
      '<div class="card"><div class="field"><label>Ton prénom</label><input class="input" id="sName" value="' + esc(profile.name) + '" /></div>' +
      '<div class="field"><label>Mon index</label><input class="input" id="sIndex" inputmode="decimal" placeholder="Ex. 13,6" value="' +
      (profile.index != null ? esc(fmtIndex(profile.index)) : "") + '" /><div class="muted small" style="margin-top:6px">Affiché sur l\'accueil à côté de la date. Laisse vide pour le masquer.</div></div>' +
      '<div class="field" style="margin-bottom:0"><label>Apparence</label><div class="seg" id="sTheme">' +
      ["auto", "light", "dark"].map(function (t) {
        return '<button data-t="' + t + '" class="' + ((profile.theme || "auto") === t ? "on" : "") + '">' + { auto: "Auto", light: "Clair", dark: "Sombre" }[t] + "</button>";
      }).join("") + "</div></div></div>" +
      '<div class="card"><h2>Sauvegarde</h2><p class="muted small" style="margin:0 0 12px;line-height:1.45">Tes données restent dans ce téléphone. ' +
      "Exporte un fichier de temps en temps : tu pourras tout restaurer si tu changes de téléphone.</p>" +
      '<button class="btn ghost" id="sExport">' + ic("share") + "Exporter mes données</button>" +
      '<button class="btn ghost" id="sImport">' + ic("upload") + "Restaurer une sauvegarde</button>" +
      '<input type="file" id="sFile" accept="application/json,.json" hidden /></div>' +
      '<p class="muted small" style="text-align:center">Imagerie satellite © Esri · données de parcours © OpenStreetMap · météo Open-Meteo</p>');
    on("sIndex", "change", function () {
      var raw = $("#sIndex").value.trim().replace(",", ".");
      if (raw === "") { delete profile.index; persist("profile"); toast("Index masqué"); return; }
      var v = parseFloat(raw);
      if (isNaN(v) || v < -10 || v > 54) { toast("Index entre -10 et 54, par exemple 13,6"); return; }
      profile.index = Math.round(v * 10) / 10; persist("profile");
      $("#sIndex").value = fmtIndex(profile.index);
      toast("Index enregistré");
    });
    on("sName", "change", function () { var v = $("#sName").value.trim(); if (v) { profile.name = v; persist("profile"); toast("Prénom enregistré"); } });
    $$("#sTheme button").forEach(function (b) {
      b.addEventListener("click", function () {
        profile.theme = b.getAttribute("data-t"); persist("profile"); applyTheme();
        $$("#sTheme button").forEach(function (x) { x.classList.toggle("on", x === b); });
      });
    });
    on("sExport", "click", function () {
      var data = { app: "carnet-golf", version: 4, exportedAt: new Date().toISOString(), profile: profile, history: history, notes: notes,
        courses: userCourses, geo: geoOver, clubs: clubs, plans: plansState, round: round, slopes: slopes };
      shareFile("carnet-golf-" + new Date().toISOString().slice(0, 10) + ".json", data, "Sauvegarde du carnet de golf");
    });
    on("sImport", "click", function () { $("#sFile").click(); });
    on("sFile", "change", function (e) {
      readJsonFile(e.target, function (d) {
        if (d.app === "carnet-golf" && d.type === "course") { importCourseData(d); return; }
        if (d.app !== "carnet-golf" || !Array.isArray(d.history)) { toast("Ce fichier n'est pas une sauvegarde du carnet"); return; }
        confirmSheet("Restaurer cette sauvegarde ?", d.history.length + " parties. Tes données actuelles seront remplacées.", "Restaurer", function () {
          history = d.history; notes = d.notes || {}; userCourses = d.courses || {}; geoOver = d.geo || {};
          if (d.clubs && d.clubs.list) clubs = d.clubs;
          if (d.plans) plansState = d.plans;
          if (d.slopes) slopes = d.slopes;
          if (d.profile && d.profile.name) profile = d.profile;
          round = d.round && d.round.holes ? d.round : null;
          ["history", "notes", "courses", "geo", "clubs", "plans", "profile", "round", "slopes"].forEach(persist);
          save(K.seeded, true);
          applyTheme();
          toast("Sauvegarde restaurée");
          go("home", {}, true);
        });
      });
    });
  };
  function shareFile(fname, data, title) {
    var blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    var file = null;
    try { file = new File([blob], fname, { type: "application/json" }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: title }).catch(function () {});
      return;
    }
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fname;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast("Fichier enregistré dans tes téléchargements");
  }
  function readJsonFile(input, cb) {
    var f = input.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      input.value = "";
      try { cb(JSON.parse(reader.result)); } catch (e) { toast("Fichier illisible"); }
    };
    reader.readAsText(f);
  }

  // =====================================================================
  // Entraînement : secteurs et plans
  // =====================================================================
  var SECTORS = [
    { id: "putting", label: "Putting", icon: "putt", desc: "Putts courts, longs, lecture", color: "#17834f",
      re: /putt/i },
    { id: "driver", label: "Driver", icon: "driver", desc: "Mises en jeu, bois 3", color: "#2f7fd1",
      re: /driver|drive\b|drives|bois 3|couloir de d[ée]part|d[ée]parts? de pr[ée]cision|mise en jeu/i },
    { id: "long", label: "Long jeu", icon: "irons", desc: "Fers, par 3 longs", color: "#7a5bd1",
      re: /\bfers?\b|par 3 longs?|grand jeu|long jeu|carrys?/i },
    { id: "approche", label: "Approche", icon: "approach", desc: "Pitching, wedging, chip", color: "#c9952b",
      re: /wedge|approche|pitch|chip|petit jeu|\b56°|\b60°|80 et 105|80-105/i },
    { id: "bunker", label: "Bunker", icon: "bunker", desc: "Sorties de bunker", color: "#b8862e",
      re: /bunker/i },
    { id: "physique", label: "Physique", icon: "body", desc: "Mobilité, gainage", color: "#c4452f",
      re: /physique|mobilit[ée]|gainage|renforcement/i },
    { id: "situation", label: "Mise en situation", icon: "game", desc: "Parcours, up & down, jeux", color: "#0f6b6b",
      re: /parcours d'[ée]cole|mise en situation|9 trous|18 trous|partie|virtuel|up ?& ?down|tours?\b|stableford|simulation|jeux? de/i }
  ];
  function sectorById(id) { return SECTORS.filter(function (s) { return s.id === id; })[0]; }
  function sectorsOf(text) { return SECTORS.filter(function (s) { return s.re.test(text); }).map(function (s) { return s.id; }); }

  function allPlans() {
    var b = (window.BUILTIN_PLANS || []).filter(function (p) { return plansState.hidden.indexOf(p.id) < 0; });
    return b.concat(plansState.custom || []);
  }
  function planById(id) { return allPlans().filter(function (p) { return p.id === id; })[0]; }

  var MONTHS = { janv: 0, jan: 0, "févr": 1, fev: 1, "fév": 1, mars: 2, mar: 2, avr: 3, mai: 4, juin: 5, juil: 6, "août": 7, aout: 7, sept: 8, sep: 8, oct: 9, nov: 10, "déc": 11, dec: 11 };
  function parseDayMonth(s) {
    var m = String(s).toLowerCase().match(/(\d{1,2})\s*(janv?|f[ée]vr?|mars?|avr|mai|juin|juil|ao[uû]t|sept?|oct|nov|d[ée]c)/);
    if (!m) return null;
    var key = m[2].replace("û", "u");
    var mo = MONTHS[key];
    if (mo == null) mo = MONTHS[key.slice(0, 3)];
    if (mo == null) return null;
    return { d: +m[1], m: mo };
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

  // Analyse d'un plan Markdown : tâches à cocher (avec semaine), lignes de tableau, exercices de référence
  var parsedCache = {};
  function parsePlan(plan) {
    var ck = plan.id + ":" + hash(plan.md);
    if (parsedCache[ck]) return parsedCache[ck];
    var lines = plan.md.split(/\r?\n/);
    var tasks = [], refs = [], rows = [], h2 = "", h3 = "", week = null, weeks = [];
    var year = new Date().getFullYear(), lastMonth = null, firstDone = false;
    var seen = {};
    var tableHead = null;
    lines.forEach(function (ln) {
      var t = ln.trim();
      var mh = t.match(/^(#{1,4})\s+(.*)$/);
      if (mh) {
        if (mh[1].length <= 2) { h2 = mh[2]; h3 = ""; week = null; } else h3 = mh[2];
        tableHead = null;
        return;
      }
      var mw = t.match(/^\*\*(S\d+[^*]*)\*\*\s*$/);
      if (mw) {
        var dm = parseDayMonth(mw[1]);
        var date = null;
        if (dm) {
          if (!firstDone) {
            var now = new Date();
            if (dm.m < now.getMonth() - 5) year = now.getFullYear() + 1;
            firstDone = true;
          } else if (lastMonth != null && dm.m < lastMonth) year++;
          lastMonth = dm.m;
          date = new Date(year, dm.m, dm.d);
        }
        week = { label: mw[1].replace(/\s+/g, " "), date: date, phase: h3 };
        weeks.push(week);
        return;
      }
      var mt = t.match(/^[-*]\s+\[( |x|X)\]\s+(.*)$/);
      if (mt) {
        var text = mt[2];
        var base = hash(text);
        seen[base] = (seen[base] || 0) + 1;
        tasks.push({ key: base + "-" + seen[base], text: text, week: week, section: h3 || h2, sectors: sectorsOf(text + " " + (week ? week.label : "")), doneInFile: mt[1] !== " " });
        return;
      }
      if (/^\|/.test(t)) {
        var cells = t.replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); });
        if (cells.every(function (c) { return /^:?-+:?$/.test(c); })) return;
        if (!tableHead) { tableHead = cells; return; }
        if (/jour/i.test(tableHead[0])) rows.push({ day: cells[0], text: cells.slice(1).join(" · "), sectors: sectorsOf(cells.slice(1).join(" ")) });
        return;
      }
      tableHead = null;
      var mb = t.match(/^[-*]\s+(.*)$/);
      if (mb && !/^\[/.test(mb[1])) {
        var ctx = (h3 || h2);
        var sec = sectorsOf(mb[1] + " " + ctx);
        if (/ressources|vid[ée]os|fiches|jalons|li[ée]es/i.test(h2) && !/exercices/i.test(h2)) sec = sectorsOf(ctx + " " + mb[1]);
        refs.push({ text: mb[1], ctx: ctx, h2: h2, sectors: sec });
      }
    });
    var res = { tasks: tasks, refs: refs, rows: rows, weeks: weeks };
    parsedCache[ck] = res;
    return res;
  }
  function isDone(planId, key) { return !!(plansState.checks[planId] && plansState.checks[planId][key]); }
  function setDone(planId, key, v) {
    plansState.checks[planId] = plansState.checks[planId] || {};
    if (v) plansState.checks[planId][key] = new Date().toISOString(); else delete plansState.checks[planId][key];
    persist("plans");
  }
  function weekStatus(w) {
    if (!w || !w.date) return null;
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var end = new Date(w.date); end.setDate(end.getDate() + 7);
    if (now < w.date) return "futur";
    if (now >= end) return "passe";
    return "en-cours";
  }
  // Prochaine tâche d'un secteur : d'abord la semaine en cours, puis les semaines à venir, les semaines passées en dernier
  function nextTasks(sectorId) {
    var out = [];
    allPlans().forEach(function (p) {
      parsePlan(p).tasks.forEach(function (t) {
        if (sectorId && t.sectors.indexOf(sectorId) < 0) return;
        if (isTaskDone(p.id, t)) return;
        var st = weekStatus(t.week);
        out.push({ plan: p, task: t, st: st, order: st === "en-cours" ? 0 : st === "futur" ? 1 : st === "passe" ? 3 : 2, date: t.week && t.week.date ? +t.week.date : 0 });
      });
    });
    out.sort(function (a, b) { return a.order - b.order || (a.order === 3 ? b.date - a.date : a.date - b.date); });
    return out;
  }
  function nextTaskAny() {
    var n = nextTasks(null).filter(function (x) { return x.task.sectors.length; })[0];
    if (!n) return null;
    n.sectorLabel = sectorById(n.task.sectors[0]).label;
    return n;
  }

  // =====================================================================
  // Semaine d'entraînement : séances par jour, déplacements, notes, résultats
  // =====================================================================
  var DAY_NAMES = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
  var DAY_SHORT = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  function cap(s) { s = String(s).trim(); return s.charAt(0).toUpperCase() + s.slice(1); }
  function ensureTrain() {
    plansState.checks = plansState.checks || {};
    plansState.moves = plansState.moves || {};
    plansState.notes = plansState.notes || {};
    plansState.results = plansState.results || [];
  }
  // La journée de golf bascule à 4 h : une saisie après minuit compte encore pour la veille
  function trainToday() { var d = new Date(); if (d.getHours() < 4) d.setDate(d.getDate() - 1); d.setHours(0, 0, 0, 0); return d; }
  function dayIdx(d) { return (d.getDay() + 6) % 7; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function ymd(d) { return d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2); }
  // « Lundi et jeudi : échelle wedges… » → jours [0, 3] et le texte sans le préfixe
  function taskDays(text) {
    var m = String(text).match(/^([^:]{2,50}?)\s*:\s*(.+)$/);
    if (!m) return { days: [], body: text };
    var days = [];
    DAY_NAMES.forEach(function (n, i) { if (new RegExp("\\b" + n, "i").test(m[1])) days.push(i); });
    return days.length ? { days: days, body: cap(m[2]) } : { days: [], body: text };
  }
  // Colonne « Jour » de la semaine type : « Lun », « Sam/Dim »…
  function rowDays(cell) {
    var c = String(cell).toLowerCase(), out = [];
    ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"].forEach(function (a, i) { if (new RegExp("\\b" + a).test(c)) out.push(i); });
    return out;
  }
  function isTaskDone(pid, t) {
    if (t.doneInFile || isDone(pid, t.key)) return true;
    var td = taskDays(t.text);
    return td.days.length > 0 && td.days.every(function (d) { return isDone(pid, t.key + "@" + d); });
  }
  function sesDone(s) { return isDone(s.pid, s.id) || (s.key && s.key !== s.id && isDone(s.pid, s.key)) || (s.task && s.id === s.key && isTaskDone(s.pid, s.task)); }
  function setSession(s, v) {
    var c = plansState.checks[s.pid] = plansState.checks[s.pid] || {};
    var occ = s.task ? taskDays(s.task.text).days.map(function (d) { return s.key + "@" + d; }) : [];
    if (v) c[s.id] = new Date().toISOString();
    else {
      delete c[s.id];
      if (s.id === s.key) occ.forEach(function (k) { delete c[k]; });
      else if (s.key && c[s.key]) { var at = c[s.key]; delete c[s.key]; occ.forEach(function (k) { if (k !== s.id) c[k] = at; }); }
    }
    persist("plans");
  }
  function mkSes(pid, t, id, body, origin, extra) {
    var mv = plansState.moves[pid] && plansState.moves[pid][id];
    var s = { pid: pid, task: t, key: t ? t.key : null, id: id, text: t ? t.text : body, body: body, origin: origin, day: mv != null ? mv : origin };
    s.sectors = t ? t.sectors : sectorsOf(body);
    s.tests = testsOf(s.text);
    if (extra) Object.keys(extra).forEach(function (k) { s[k] = extra[k]; });
    s.done = sesDone(s);
    return s;
  }
  // La semaine en cours : séances du plan rangées par jour, et semaine type sur les jours que le plan laisse libres
  function trainWeek() {
    ensureTrain();
    var t0 = trainToday(), mon = addDays(t0, -dayIdx(t0));
    var plan = null, week = null, pp = null;
    var act = planById(plansState.active);
    (act ? [act] : []).concat(allPlans().filter(function (p) { return p !== act; })).some(function (p) {
      var q = parsePlan(p);
      var w = q.weeks.filter(function (w) { return w.date && t0 >= w.date && t0 < addDays(w.date, 7); })[0];
      if (w) { plan = p; week = w; pp = q; return true; }
      return false;
    });
    var ses = [], rest = {};
    if (plan) pp.tasks.forEach(function (t) {
      if (t.week !== week) return;
      var td = taskDays(t.text);
      if (td.days.length) td.days.forEach(function (d) { ses.push(mkSes(plan.id, t, t.key + "@" + d, td.body, d)); });
      else ses.push(mkSes(plan.id, t, t.key, t.text, -1));
    });
    // Semaine type : celle du plan suivi ; un programme sans semaine type laisse les autres jours libres
    var rp = plan ? (pp.rows.length ? plan : null) : allPlans().filter(function (p) { return parsePlan(p).rows.length; })[0];
    if (rp) parsePlan(rp).rows.forEach(function (r) {
      rowDays(r.day).forEach(function (d) {
        if (ses.some(function (s) { return s.origin === d; })) return;
        if (/\brepos\b|^off\b/i.test(r.text)) { rest[d] = true; return; }
        ses.push(mkSes(rp.id, null, "st-" + ymd(mon) + "-" + d, r.text, d, { type: true }));
      });
    });
    return { plan: plan, week: week, mon: mon, today: dayIdx(t0), ses: ses, rest: rest };
  }
  // Semaines passées : les tâches du plan, sans jour, à cocher quand elles sont faites
  function pastWeeks(mon) {
    var out = [];
    allPlans().forEach(function (p) {
      var q = parsePlan(p);
      q.weeks.forEach(function (w) {
        if (!w.date || addDays(w.date, 7) > mon) return;
        var list = q.tasks.filter(function (t) { return t.week === w; }).map(function (t) { return mkSes(p.id, t, t.key, t.text, -1, { past: true }); });
        if (list.length) out.push({ plan: p, week: w, ses: list });
      });
    });
    out.sort(function (a, b) { return b.week.date - a.week.date; });
    return out;
  }
  // Exercice d'un programme créé : « **Nom** (15 min, approche) : description » → nom et durée, puis description
  function sesSplit(body) {
    var m = String(body).match(/^\*\*([^*]+)\*\*\s*\((\d+) min[^)]*\)\s*:\s*([\s\S]*)$/);
    return m ? { t: "<b>" + esc(m[1]) + "</b> · " + m[2] + " min", d: inline(m[3]) } : { t: inline(body), d: "" };
  }
  function nextWeek(mon, first) {
    var nm = addDays(mon, 7), res = null;
    (first ? [first] : allPlans()).some(function (p) {
      var q = parsePlan(p);
      var w = q.weeks.filter(function (w) { return w.date && w.date >= nm && w.date < addDays(nm, 7); })[0];
      if (w) res = { plan: p, week: w, tasks: q.tasks.filter(function (t) { return t.week === w; }) };
      return !!w;
    });
    return res;
  }
  function moveSes(s, d) {
    var m = plansState.moves[s.pid] = plansState.moves[s.pid] || {};
    if (d === s.origin) delete m[s.id]; else m[s.id] = d;
  }
  // « Je la fais aujourd'hui » : la séance prend la place du jour, celles prévues ce jour-là passent « sans jour »
  function doToday(s, wk) {
    var bumped = wk.ses.filter(function (x) { return x.day === wk.today && !x.done && x.id !== s.id; });
    bumped.forEach(function (x) { moveSes(x, -1); });
    moveSes(s, wk.today);
    persist("plans");
    toast(bumped.length ? "C'est pour aujourd'hui. La séance prévue passe dans « Sans jour fixé »" : "C'est pour aujourd'hui");
  }
  function sesNote(s) { var n = plansState.notes[s.pid]; return n && n[s.id] ? n[s.id] : null; }
  function sesResults(s) { return plansState.results.filter(function (r) { return r.pid === s.pid && r.sid === s.id; }); }

  // Tests chiffrés du plan
  var TESTS = [
    { id: "wedges", name: "Échelle wedges", sector: "approche", re: /[ée]chelle/i, pick: true,
      goal: "10 balles par distance, une balle compte si elle finit à moins de 6 m de la cible.",
      parts: [60, 70, 80, 90, 100].map(function (d) { return { l: d + " m", max: 10 }; }) },
    { id: "couloir", name: "Couloir de départ", sector: "driver", re: /couloir/i,
      goal: "14 balles en alternant bois 3 et fer 5, deux cibles à 25 m d'écart. Objectif : 9 sur 14.",
      parts: [{ l: "Bois 3", max: 7 }, { l: "Fer 5", max: 7 }] },
    { id: "par3", name: "Par 3 longs", sector: "long", re: /par 3 longs?/i,
      goal: "10 balles au fer 5/6 sur une cible à 160-175 m, une balle compte à moins de 12 m.",
      parts: [{ l: "Balles à moins de 12 m", max: 10 }] },
    { id: "updown", name: "Up & down 9 positions", sector: "situation", re: /up ?& ?down/i,
      goal: "9 balles autour du green (rough, pente, bunker) : 1 approche + 1 putt.",
      parts: [{ l: "Up & down réussis", max: 9 }] },
    { id: "bunker", name: "Bunker profond", sector: "bunker", re: /bunker profond/i,
      goal: "10 sorties dans le bunker à la lèvre la plus haute. Objectif : 7 sur 10 sur le green.",
      parts: [{ l: "Sorties sur le green", max: 10 }] },
    { id: "putting", name: "Putting", sector: "putting", re: /putting|\bputts?\b/i, main: 0,
      goal: "10 putts de 8 à 12 m (objectif 8 sur 10 à moins d'un mètre), et la série de 1-2 m sans rater.",
      parts: [{ l: "8-12 m à moins d'1 m", max: 10 }, { l: "1-2 m réussis d'affilée", max: 10 }] },
    { id: "virtuel", name: "Barbaroux virtuel", sector: "situation", re: /virtuel/i, free: true,
      goal: "18 trous au practice : coup réussi = par, coup raté = bogey. Note le total.",
      parts: [{ l: "Total de coups" }] }
  ];
  function testById(id) { return TESTS.filter(function (t) { return t.id === id; })[0]; }
  function testsOf(text) { return TESTS.filter(function (t) { return t.re.test(text); }); }
  function resScore(r) {
    var T = testById(r.t);
    if (!T) return null;
    if (T.free) return { v: r.v[0], max: null, txt: r.v[0] + " coups" };
    var idx = T.main != null ? [T.main] : T.parts.map(function (_, i) { return i; });
    var s = 0, m = 0;
    idx.forEach(function (i) { if (r.v[i] != null) { s += r.v[i]; m += T.parts[i].max; } });
    return { v: s, max: m, txt: s + "/" + m };
  }
  function resDetail(r) {
    var T = testById(r.t);
    if (!T || T.free || T.parts.length < 2) return "";
    return T.parts.map(function (p, i) { return r.v[i] == null ? null : p.l + " : " + r.v[i]; }).filter(Boolean).join(" · ");
  }
  function resultsOf(tid) {
    return plansState.results.filter(function (r) { return r.t === tid; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
  }
  // Écart avec le résultat précédent comparable (même barème)
  function resDiff(r, list) {
    var sc = resScore(r), i = list.indexOf(r);
    for (var j = i - 1; j >= 0; j--) {
      var p = resScore(list[j]);
      if (p.max === sc.max) return sc.v - p.v;
    }
    return null;
  }
  function diffPill(d, lower) {
    if (d == null || d === 0) return d === 0 ? '<span class="pill">=</span>' : "";
    var good = lower ? d < 0 : d > 0;
    return '<span class="pill ' + (good ? "" : "red") + '">' + (d > 0 ? "+" : "") + d + "</span>";
  }

  // Feuille de saisie d'un résultat (depuis une séance, ou à part)
  function resultSheet(tid, s, existing, after) {
    ensureTrain();
    var T = testById(tid);
    var vals = existing ? existing.v.slice() : T.parts.map(function () { return T.free ? null : 0; });
    var on_ = T.parts.map(function (_, i) { return existing ? existing.v[i] != null : true; });
    // Échelle wedges : si la séance cite des distances (« centrée sur 80, 90 et 100 m »), on ne garde qu'elles
    if (!existing && T.pick && s) {
      var cited = T.parts.map(function (p) { return new RegExp("\\b" + parseInt(p.l, 10) + "\\b").test(s.text); });
      if (cited.some(Boolean)) on_ = cited;
    }
    function body() {
      var h = "<h3>" + esc(T.name) + "</h3><p>" + esc(T.goal) + "</p>";
      if (T.pick) h += '<div class="field"><label>Distances travaillées</label><div class="chips" id="rsPick">' +
        T.parts.map(function (p, i) { return '<button class="chip ' + (on_[i] ? "on" : "") + '" data-i="' + i + '">' + p.l + "</button>"; }).join("") + "</div></div>";
      h += '<div class="card" style="box-shadow:none;background:var(--surface-2);padding:6px 14px">' + T.parts.map(function (p, i) {
        if (!on_[i]) return "";
        if (T.free) return '<div class="part-row"><span class="l">' + esc(p.l) + '</span><input class="input" id="rsFree" type="number" inputmode="numeric" style="width:110px;text-align:center" value="' + (vals[0] == null ? "" : vals[0]) + '" /></div>';
        return '<div class="part-row"><span class="l">' + esc(p.l) + '<span class="mx">/' + p.max + '</span></span><span class="stepper"><button data-i="' + i + '" data-d="-1">−</button><span class="v">' +
          (vals[i] || 0) + '</span><button data-i="' + i + '" data-d="1">+</button></span></div>';
      }).join("") + "</div>";
      if (!T.free) {
        var tot = resScore({ t: tid, v: vals.map(function (v, i) { return on_[i] ? (v || 0) : null; }) });
        h += '<p class="rs-total">Score : <b>' + tot.txt + "</b></p>";
      }
      h += '<div class="field"><label>Note (facultatif)</label><textarea class="input" id="rsNote" style="min-height:70px" placeholder="Sensations, club utilisé, vent…">' + esc(existing ? existing.note || "" : "") + "</textarea></div>" +
        '<button class="btn" id="rsSave">' + ic("check") + "Enregistrer</button>" +
        (existing ? '<button class="btn danger" id="rsDel">' + ic("trash") + "Supprimer ce résultat</button>" : '<button class="btn ghost" id="rsNo">Annuler</button>');
      return h;
    }
    function draw() {
      var note = $("#rsNote") ? $("#rsNote").value : null;
      openSheet(body(), bind);
      if (note != null) $("#rsNote").value = note;
    }
    function bind() {
      $$("#rsPick .chip").forEach(function (b) {
        b.addEventListener("click", function () {
          var i = +b.getAttribute("data-i");
          on_[i] = !on_[i];
          if (!on_.some(Boolean)) on_[i] = true;
          draw();
        });
      });
      $$("#sheetBody .stepper button").forEach(function (b) {
        b.addEventListener("click", function () {
          var i = +b.getAttribute("data-i");
          vals[i] = Math.max(0, Math.min(T.parts[i].max, (vals[i] || 0) + +b.getAttribute("data-d")));
          draw();
        });
      });
      on("rsNo", "click", closeSheet);
      on("rsSave", "click", function () {
        var v = T.parts.map(function (_, i) { return on_[i] ? (vals[i] || 0) : null; });
        if (T.free) {
          var n = parseInt($("#rsFree").value, 10);
          if (!(n > 0)) { toast("Indique ton total de coups"); return; }
          v = [n];
        }
        var note = $("#rsNote").value.trim();
        if (existing) { existing.v = v; existing.note = note; }
        else {
          var r = { id: Date.now().toString(36), d: new Date().toISOString(), t: tid, v: v, note: note };
          if (s) { r.pid = s.pid; r.sid = s.id; r.src = shorten(s.body, 80); }
          plansState.results.push(r);
          if (s && !s.done) setSession(s, true);
        }
        persist("plans");
        closeSheet();
        toast("Résultat enregistré : " + resScore(existing || plansState.results[plansState.results.length - 1]).txt);
        (after || rerender)();
      });
      on("rsDel", "click", function () {
        confirmSheet("Supprimer ce résultat ?", "Il disparaîtra de ton historique.", "Supprimer", function () {
          plansState.results = plansState.results.filter(function (x) { return x !== existing; });
          persist("plans");
          toast("Résultat supprimé");
          (after || rerender)();
        }, true);
      });
    }
    draw();
  }
  function pickTestSheet(list, s) {
    if (list.length === 1) { resultSheet(list[0].id, s); return; }
    openSheet("<h3>Noter un résultat</h3><p>Choisis le test.</p>" + list.map(function (t) {
      return '<button class="list-btn" data-t="' + t.id + '" style="margin-bottom:8px"><span class="ic">' + ic("chart") + '</span><span><span class="t">' + esc(t.name) +
        '</span><span class="s">' + esc(t.goal) + "</span></span></button>";
    }).join(""), function () {
      $$("#sheetBody [data-t]").forEach(function (b) { b.addEventListener("click", function () { resultSheet(b.getAttribute("data-t"), s); }); });
    });
  }

  // Ligne d'une séance : case à cocher + texte qui ouvre les actions
  function sesRow(s, i, wk) {
    var meta = [];
    if (s.day >= 0 && s.origin >= 0 && s.day !== s.origin) meta.push('<span class="pill gold">Prévue ' + DAY_NAMES[s.origin] + "</span>");
    if (s.day < 0 && s.origin >= 0 && !s.past) meta.push('<span class="pill gold">Prévue ' + DAY_NAMES[s.origin] + "</span>");
    if (s.done) {
      var at = (plansState.checks[s.pid] || {})[s.id] || (plansState.checks[s.pid] || {})[s.key];
      if (at && wk && !s.past) { var dd = new Date(at); if (dd.getHours() < 4) dd.setDate(dd.getDate() - 1); meta.push('<span class="pill">Faite ' + DAY_NAMES[dayIdx(dd)] + "</span>"); }
    }
    sesResults(s).forEach(function (r) { meta.push('<span class="pill">' + esc(testById(r.t).name) + " " + resScore(r).txt + "</span>"); });
    var note = sesNote(s);
    return '<div class="sess ' + (s.done ? "done" : "") + '"><input type="checkbox" class="check" data-si="' + i + '" ' + (s.done ? "checked" : "") + ' aria-label="Faite" />' +
      '<button class="sess-b" data-si="' + i + '"><span class="tx">' + sesSplit(s.body).t + "</span>" + (sesSplit(s.body).d ? '<span class="sess-d">' + sesSplit(s.body).d + "</span>" : "") +
      (meta.length ? '<span class="meta">' + meta.join("") + "</span>" : "") +
      (note ? '<span class="sess-note">' + ic("edit") + esc(shorten(note.x, 90)) + "</span>" : "") + "</button></div>";
  }
  // Actions sur une séance
  function sessionSheet(s, wk) {
    var where = s.past ? (s.task && s.task.week ? s.task.week.label : "") : s.day >= 0 ? "Prévue " + DAY_NAMES[s.day] + (s.day !== s.origin && s.origin >= 0 ? " (à l'origine " + DAY_NAMES[s.origin] + ")" : "") : "Sans jour fixé cette semaine";
    var note = sesNote(s);
    var res = sesResults(s);
    var sp = sesSplit(s.body);
    var h = "<h3>" + sp.t + "</h3>" + (sp.d ? '<p style="color:var(--ink)">' + sp.d + "</p>" : "") + "<p>" + esc(where) + "</p>";
    if (!s.past && wk && s.day !== wk.today) h += '<button class="btn" id="ssToday">' + ic("target") + "Je la fais aujourd'hui</button>";
    if (!s.past && s.origin >= 0 && s.day !== s.origin) h += '<button class="btn ghost" id="ssBack">' + ic("back") + "Remettre au " + DAY_NAMES[s.origin] + "</button>";
    h += '<button class="btn ' + (s.done ? "ghost" : "line") + '" id="ssDone">' + ic("check") + (s.done ? "Marquer comme pas faite" : "C'est fait") + "</button>";
    h += '<button class="btn line" id="ssRes">' + ic("chart") + (s.tests.length === 1 ? "Noter un résultat : " + esc(s.tests[0].name) : "Noter un résultat") + "</button>";
    if (res.length) h += '<div style="margin:12px 2px 0">' + res.map(function (r) {
      return '<button class="res-line" data-r="' + r.id + '"><b>' + esc(testById(r.t).name) + " " + resScore(r).txt + "</b>" + (resDetail(r) ? "<small>" + esc(resDetail(r)) + "</small>" : "") + "</button>";
    }).join("") + "</div>";
    h += '<div class="field" style="margin-top:16px"><label>Ma note sur cette séance</label><textarea class="input" id="ssNote" style="min-height:80px" placeholder="Résultats, sensations, ce qu\'il faut retravailler…">' +
      esc(note ? note.x : "") + '</textarea></div><button class="btn ghost" id="ssNoteOk">' + ic("edit") + "Enregistrer la note</button>";
    if (s.task) h += '<button class="btn line" id="ssPlan">' + ic("doc") + "Voir dans le plan</button>";
    openSheet(h, function () {
      on("ssToday", "click", function () { doToday(s, wk); closeSheet(); rerender(); });
      on("ssBack", "click", function () { moveSes(s, s.origin); persist("plans"); closeSheet(); toast("Remise au " + DAY_NAMES[s.origin]); rerender(); });
      on("ssDone", "click", function () { setSession(s, !s.done); closeSheet(); if (!s.done) toast("Bravo, c'est noté"); rerender(); });
      on("ssRes", "click", function () { pickTestSheet(s.tests.length ? s.tests : TESTS, s); });
      $$("#sheetBody [data-r]").forEach(function (b) {
        b.addEventListener("click", function () {
          var r = plansState.results.filter(function (x) { return x.id === b.getAttribute("data-r"); })[0];
          if (r) resultSheet(r.t, s, r);
        });
      });
      on("ssNoteOk", "click", function () {
        var x = $("#ssNote").value.trim();
        var n = plansState.notes[s.pid] = plansState.notes[s.pid] || {};
        if (x) n[s.id] = { x: x, d: new Date().toISOString() }; else delete n[s.id];
        persist("plans"); closeSheet(); toast(x ? "Note enregistrée" : "Note effacée"); rerender();
      });
      on("ssPlan", "click", function () { closeSheet(); go("plan", { id: s.pid }); });
    });
  }
  function bindSessions(list, wk) {
    $$("input.check[data-si]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var s = list[+cb.getAttribute("data-si")];
        setSession(s, cb.checked);
        if (cb.checked) toast("Bravo, c'est noté");
        setTimeout(rerender, 250);
      });
    });
    $$("button.sess-b[data-si]").forEach(function (b) {
      b.addEventListener("click", function () { sessionSheet(list[+b.getAttribute("data-si")], wk); });
    });
  }
  // Réaffiche la vue sans remonter en haut de page, et garde les volets ouverts
  var openDetails = {};
  function rerender() {
    $$("details[data-k]").forEach(function (d) { openDetails[d.getAttribute("data-k")] = d.open; });
    var y = window.scrollY;
    closeSheet();
    var fn = VIEWS[current.name];
    if (fn) fn(current.params || {});
    window.scrollTo(0, y);
  }
  function detailsOpen(k, dflt) { return (k in openDetails ? openDetails[k] : dflt) ? " open" : ""; }
  // Résumé des résultats : dernier score de chaque test et écart avec le premier
  function resultsCard(tests) {
    ensureTrain();
    var rows = tests.map(function (T) {
      var list = resultsOf(T.id);
      if (!list.length) return "";
      var last = list[list.length - 1], first = list[0], sl = resScore(last), sf = resScore(first);
      var d = list.length > 1 && sl.max === sf.max ? sl.v - sf.v : null;
      return '<button class="list-btn" data-go="test" data-p=\'{"id":"' + T.id + '"}\' style="margin-bottom:8px"><span class="ic">' + ic("chart") + '</span><span><span class="t">' + esc(T.name) +
        " · " + sl.txt + '</span><span class="s">' + fmtDate(last.d, { day: "numeric", month: "short" }) + " · " + list.length + " résultat" + (list.length > 1 ? "s" : "") +
        (d != null ? " · " + (d > 0 ? "+" : "") + d + " depuis le premier" : "") + '</span></span><span class="go">' + ic("next") + "</span></button>";
    }).join("");
    return '<div class="card"><h2>Mes résultats</h2>' + (rows || '<p class="muted small" style="margin:0 0 12px;line-height:1.45">Aucun résultat pour l\'instant. Pendant une séance, touche-la puis « Noter un résultat ».</p>') +
      '<button class="btn ghost" id="rcAdd">' + ic("plus") + "Noter un résultat</button></div>";
  }
  function bindResultsCard(tests) { on("rcAdd", "click", function () { pickTestSheet(tests, null); }); }

  // Historique d'un test
  VIEWS.test = function (prm) {
    ensureTrain();
    var T = testById(prm.id) || TESTS[0];
    var list = resultsOf(T.id);
    var html = topbar(T.name) + '<p class="lead">' + esc(T.goal) + "</p>";
    if (list.length) {
      var best = list.slice().sort(function (a, b) { var x = resScore(a), y = resScore(b); return T.free ? x.v - y.v : (y.v / y.max) - (x.v / x.max); })[0];
      html += '<div class="card"><div class="kpis3"><div><small>Dernier</small><b>' + resScore(list[list.length - 1]).txt + "</b></div><div><small>Meilleur</small><b>" + resScore(best).txt +
        "</b></div><div><small>Premier</small><b>" + resScore(list[0]).txt + "</b></div></div></div>";
      html += '<div class="card"><h2>Historique</h2>' + list.slice().reverse().map(function (r) {
        var sc = resScore(r);
        return '<button class="res-item" data-r="' + r.id + '"><span class="top"><b>' + sc.txt + "</b>" + diffPill(resDiff(r, list), T.free) +
          '<span class="d">' + fmtDate(r.d, { weekday: "short", day: "numeric", month: "short" }) + "</span></span>" +
          (sc.max ? '<span class="bar"><i style="width:' + Math.round(100 * sc.v / sc.max) + '%"></i></span>' : "") +
          (resDetail(r) ? "<small>" + esc(resDetail(r)) + "</small>" : "") + (r.note ? '<small class="nt">' + esc(r.note) + "</small>" : "") + "</button>";
      }).join("") + "</div>";
    } else html += '<div class="card"><div class="empty">Aucun résultat pour ce test.</div></div>';
    html += '<button class="btn" id="tsAdd">' + ic("plus") + "Noter un résultat</button>";
    page(html);
    on("tsAdd", "click", function () { resultSheet(T.id, null); });
    $$("[data-r]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = list.filter(function (x) { return x.id === b.getAttribute("data-r"); })[0];
        if (r) resultSheet(T.id, null, r);
      });
    });
  };

  function inline(md) {
    return esc(md)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  // =====================================================================
  // Bibliothèque d'exercices et création d'un programme
  // =====================================================================
  var SRC = {
    dicks: ["Dick's Pro Tips", "https://www.dickssportinggoods.com/protips/sports-and-activities/golf/starting-your-putt-on-the-proper-line-with-the-gate-drill"],
    gdigest: ["Golf Digest", "https://www.golfdigest.com/story/the-15-best-golf-practice-games"],
    decaPutt: ["Decathlon Conseil Sport", "https://conseilsport.decathlon.fr/comment-gagner-en-regularite-au-putting"],
    decaPhys: ["Decathlon Conseil Sport", "https://conseilsport.decathlon.fr/quelle-preparation-physique-pour-le-golfeur-confirme-physique"],
    gcomDist: ["Golf.com", "https://golf.com/instruction/short-game/scoring-key-third-down-golf/"],
    gcom6: ["Golf.com", "https://golf.com/instruction/6-drills-get-game-sharp-tee-to-green/"],
    gcomHip: ["Golf.com", "https://golf.com/instruction/fitness/why-mobility-essential-your-golf-swing/"],
    pgaSticks: ["PGA of America", "https://pga.com/story/the-3-best-alignment-stick-drills-to-play-better-golf"],
    pgaBunker: ["PGA of America", "https://www.pga.com/story/success-in-the-bunker-starts-with-forgetting-about-the-ball"],
    titBunker: ["Titleist", "https://www.titleist.com/videos/instruction/bunker-line-drill"],
    hmDriver: ["HackMotion", "https://hackmotion.com/best-driver-drills/"],
    hmShort: ["HackMotion", "https://hackmotion.com/best-short-game-drills/"],
    teech: ["Teech Golf", "https://www.teech-golf.com/en/blog/articles/3-drills-incontournables-pour-bien-taper-ses-fers-inspires-des-videos-a-plus-de-3-millions-de-vues-sur-youtube"],
    belvApp: ["Golf du Belvédère", "https://www.golfdubelvedere.fr/en/sentrainer-au-petit-jeu-au-golf/exercices-dapproche-au-golf"],
    belv60: ["Golf du Belvédère", "https://www.golfdubelvedere.fr/en/play-golf-in-annecy/comment-faire-un-bon-entrainement-au-practice-de-golf"],
    burnHML: ["Golf Burnaby", "https://www.golfburnaby.ca/whats-new/chipping-drill-high-medium-low"],
    burnZone: ["Golf Burnaby", "https://www.golfburnaby.ca/whats-new/chipping-drill-landing-zones"],
    utah: ["University of Utah Health", "https://healthcare.utah.edu/healthfeed/2017/06/exercises-every-golfer"],
    mgs: ["MyGolfSpy", "https://mygolfspy.com/news-opinion/golf-fitness-add-mobility-to-improve-your-swing/"]
  };
  // Exercices rédigés pour l'appli ; la source indique d'où vient l'idée
  var EX_LIB = [
    ["putting", 15, "Porte de putting", "Deux tees à peine plus larges que la tête du putter, à 1,5 m du trou. 20 putts qui passent la porte sans la toucher.", "dicks"],
    ["putting", 15, "Tour de l'horloge", "6 balles en cercle à 1 m du trou. Toutes rentrées : on recule à 1,5 m puis 2 m. Un raté, on recommence le cercle.", "gdigest"],
    ["putting", 15, "Zone de vitesse", "Un club posé à 60 cm derrière le trou. 10 putts de 6 à 10 m : la balle doit passer le trou sans toucher le club.", "gcomDist"],
    ["putting", 15, "Échelle de putts longs", "5 balles à 6, 9, 12 et 15 m. Chaque balle doit finir à moins d'un mètre du trou. Compter les réussites sur 20.", "decaPutt"],
    ["putting", 15, "Série 1-2-3 m", "3 balles à 1 m, 2 m et 3 m. On passe à la distance suivante seulement si les 3 sont rentrées.", "decaPutt"],
    ["putting", 20, "9 trous de putting", "9 putts de distances et pentes différentes, on termine chaque trou. Par 18 : noter le score.", "gdigest"],
    ["driver", 20, "Fairway virtuel", "Choisir deux repères du practice comme bords du fairway. 14 balles en changeant de trou imaginaire à chaque fois, routine complète. Compter les fairways.", "belv60"],
    ["driver", 15, "Bâtons d'alignement", "Un bâton le long des pieds, un autre vers la cible. 10 drives en vérifiant l'alignement des pieds, hanches et épaules avant chaque balle.", "pgaSticks"],
    ["driver", 15, "Porte de trajectoire", "Deux tees (ou couvre-clubs) de part et d'autre de la trajectoire du club, juste après la balle. 10 drives sans les toucher.", "hmDriver"],
    ["driver", 15, "Pieds joints au driver", "10 drives pieds joints à 70 % de vitesse : équilibre et centrage avant tout.", "hmDriver"],
    ["driver", 15, "Serviette sous les bras", "Une serviette coincée sous les deux aisselles. Swings 3/4 sans la faire tomber, pour garder bras et corps connectés.", "gcom6"],
    ["driver", 15, "Centrage sur la face", "Marquer la face (spray pied, poudre ou feutre effaçable). 10 drives, compter les impacts au centre.", "hmDriver"],
    ["long", 15, "Drill serviette", "Une serviette 15-20 cm derrière la balle. 20 balles au fer 7 sans toucher la serviette : contact balle puis sol.", "teech"],
    ["long", 15, "Pieds joints aux fers", "15 balles au fer 7 pieds joints, swing 3/4. Rythme et équilibre.", "teech"],
    ["long", 20, "9 trajectoires", "Au fer 7 : haute, moyenne, basse, chacune en draw, droite et fade. Une balle par trajectoire, deux tours.", "gdigest"],
    ["long", 20, "Une cible, un club à chaque balle", "10 balles, à chaque fois un club et une cible différents, routine complète. Pas deux balles identiques de suite.", "belv60"],
    ["long", 15, "Demi-swing 9 h - 3 h", "15 balles au fer 7 en demi-swing. Viser un contact plein et une direction stable.", "gcom6"],
    ["long", 20, "Mesure des carrys", "5 balles par fer, noter où elles atterrissent et reporter la moyenne dans Mes clubs.", null],
    ["approche", 15, "Zone d'atterrissage", "Une serviette au sol comme zone de chute. 10 chips qui doivent atterrir dessus puis rouler vers le trou.", "burnZone"],
    ["approche", 15, "Haut, moyen, bas", "Même trou, trois clubs (SW, PW, fer 8) : une balle haute, une moyenne, une roulée. Trois séries.", "burnHML"],
    ["approche", 20, "Échelle de pitchs", "10 balles à 10, 20, 30 et 40 m, cible = un cerceau ou un parapluie. Noter le pourcentage de réussite.", "belvApp"],
    ["approche", 15, "Chips roulés au fer 8", "10 chips depuis le bord du green au fer 8. Objectif : 7 à moins d'un mètre.", "hmShort"],
    ["approche", 20, "Lies variés", "10 balles autour du green : rough, terre dure, pente. Une approche puis on regarde où elle finit. Noter combien à moins de 2 m.", "hmShort"],
    ["bunker", 15, "Ligne dans le sable", "Tracer une ligne perpendiculaire à la cible. Frapper le sable juste sur la ligne, le plus de fois d'affilée, puis avec 3 balles posées juste devant.", "pgaBunker"],
    ["bunker", 15, "Contrôle du point d'entrée", "Une ligne, une balle au bout. 10 sorties en regardant où le club entre dans le sable après chaque coup.", "titBunker"],
    ["bunker", 20, "Trois distances en bunker", "Cibles à 5, 10 et 15 m. 5 balles par cible en changeant seulement la longueur du swing.", null],
    ["bunker", 15, "Cercle de 3 m", "10 sorties vers un trou. Compter celles qui finissent dans un rayon de 3 m.", null],
    ["bunker", 15, "Balles enterrées", "5 balles enfoncées dans le sable. Face plus fermée, frapper fort derrière la balle. Compter les sorties sur le green.", null],
    ["physique", 10, "Livre ouvert", "Couché sur le côté, genoux pliés : ouvrir le bras du dessus vers l'arrière en suivant du regard. 10 par côté.", "utah"],
    ["physique", 10, "Hanches 90/90", "Assis, une jambe devant et une derrière à 90°. Tenir 30 secondes par côté en se grandissant.", "utah"],
    ["physique", 10, "Cercles de hanche debout", "Debout, en appui, dessiner le plus grand cercle possible avec le genou. 5 cercles lents par côté.", "utah"],
    ["physique", 10, "Rotation thoracique à genou", "Un genou au sol, mains derrière la tête : tourner le buste vers la jambe avant. 10 par côté.", "mgs"],
    ["physique", 10, "Figure 4 actif", "Allongé, cheville posée sur le genou opposé : pousser le genou vers l'extérieur puis le ramener, en contrôlant. 10 par côté.", "gcomHip"],
    ["physique", 15, "Gainage", "3 x 30 secondes de planche, puis 2 x 20 secondes de planche latérale de chaque côté.", "decaPhys"],
    ["situation", 25, "Par 18", "9 positions autour du green, un club d'approche et le putter, une balle. Chaque trou est un par 2 : viser 18.", "gdigest"],
    ["situation", 25, "Parcours connu au practice", "Jouer un parcours que tu connais trou par trou au practice, avec le club prévu et une cible de la largeur du fairway. Coup réussi = par, raté = bogey.", null],
    ["situation", 20, "10 balles sous routine", "10 balles, chacune avec la routine complète et une cible annoncée. Compter les coups réussis.", "belv60"],
    ["situation", 30, "Pire balle sur 9 trous", "Jouer deux balles à chaque coup et garder la moins bonne. Un bon test de régularité.", null],
    ["situation", 25, "Up & down 9 positions", "9 balles autour du green (rough, pente, bunker) : une approche et un putt. Compter les up & down réussis.", null]
  ].map(function (e, i) {
    var s = e[4] ? SRC[e[4]] : null;
    return { id: "lib" + i, sector: e[0], dur: e[1], name: e[2], desc: e[3], src: s ? s[0] : null, url: s ? s[1] : null, from: "Bibliothèque" };
  });

  // Exercices tirés de tes plans (exercices de référence, détail des séances, exercices ajoutés), gardés même si un plan est retiré
  function harvestPlans() {
    ensureTrain();
    var lib = plansState.exlib = plansState.exlib || {};
    var changed = false;
    function add(text, sectors, from) {
      // Seuls les exercices nommés en gras (« **Échelle wedges** : … ») sont gardés, sauf ceux que tu ajoutes toi-même
      var mine = from === "Mes exercices";
      var m = text.match(/^\*\*([^*]{3,60})\*\*\s*[:—–-]?\s*(.*)$/);
      if (!m && mine) m = [text, shorten(text, 40), text];
      if (!m || (!mine && (/\]\(https?:/.test(text) || /principe|objectif|comment /i.test(m[1]) || (m[2] || "").length < 15))) return;
      var sec = mine ? sectors : sectorsOf(m[1]);
      if (!sec.length) sec = sectorsOf(m[2] || "");
      if (!sec.length) sec = sectors;
      if (!sec.length) return;
      var k = "px" + hash(text);
      if (lib[k]) return;
      var dm = text.match(/(\d{1,2})\s*min/);
      lib[k] = { id: k, sector: sec[0], dur: dm ? Math.min(40, Math.max(10, +dm[1])) : 20, name: cap(m[1].trim()), desc: cap((m[2] || "").trim()), from: from };
      changed = true;
    }
    allPlans().forEach(function (p) {
      if (p.gen) return;
      var q = parsePlan(p);
      q.refs.forEach(function (r) { if (/exercice|d[ée]tail|s[ée]ance/i.test(r.h2)) add(r.text, r.sectors, p.title); });
      if (p.id === "mine") q.tasks.forEach(function (t) { add(t.text.replace(/\s*\((putting|driver|long jeu|approche|bunker|physique|mise en situation)\)\s*$/i, ""), t.sectors, "Mes exercices"); });
    });
    if (changed) persist("plans");
    return Object.keys(lib).map(function (k) { return lib[k]; });
  }
  function exPool(sector) {
    var seen = {};
    return harvestPlans().concat(EX_LIB).filter(function (e) {
      if (e.sector !== sector || !e.desc || /^pl/.test(e.id)) return false;
      var n = e.name.toLowerCase();
      if (seen[n]) return false;
      seen[n] = true;
      return true;
    });
  }

  // Plan actif et progression
  function activePlan() { ensureTrain(); return planById(plansState.active) || null; }
  function planProgress(p) {
    var t = parsePlan(p).tasks;
    var d = t.filter(function (x) { return isTaskDone(p.id, x); }).length;
    return { done: d, total: t.length, pct: t.length ? Math.round(100 * d / t.length) : 0 };
  }
  function progBar(pct) { return '<span class="bar"><i style="width:' + pct + '%"></i></span>'; }

  // Création d'un programme
  var MONTH_ABBR = ["janv", "févr", "mars", "avr", "mai", "juin", "juil", "août", "sept", "oct", "nov", "déc"];
  var DURS = [{ v: "1j", l: "1 jour", days: 1 }, { v: "3j", l: "3 jours", days: 3 }, { v: "5j", l: "5 jours", days: 5 },
    { v: "1s", l: "1 semaine", days: 7, pick: true }, { v: "2s", l: "2 semaines", days: 14, pick: true }, { v: "1m", l: "1 mois", days: 28, pick: true }];
  var gen = null;
  function genReset() {
    var t = trainToday();
    gen = { dur: "1s", start: t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2),
      days: [0, 2, 3], len: 60, sectors: [], draft: null };
  }
  function genDates() {
    var D = DURS.filter(function (d) { return d.v === gen.dur; })[0];
    var p = gen.start.split("-"), s = new Date(+p[0], +p[1] - 1, +p[2]), out = [];
    for (var i = 0; i < D.days; i++) {
      var d = addDays(s, i);
      if (!D.pick || gen.days.indexOf(dayIdx(d)) >= 0) out.push(d);
    }
    return out;
  }
  // Remplit chaque séance selon sa durée, en alternant les secteurs et en évitant de répéter un exercice trop tôt
  function genDraft() {
    var used = {}, rot = 0;
    var pools = {};
    gen.sectors.forEach(function (s) { pools[s] = exPool(s); });
    function pick(sec, avoid) {
      var pool = pools[sec].filter(function (e) { return avoid.indexOf(e.id) < 0; });
      if (!pool.length) return null;
      var min = Math.min.apply(null, pool.map(function (e) { return used[e.id] || 0; }));
      var c = pool.filter(function (e) { return (used[e.id] || 0) === min; });
      var e = c[Math.floor(Math.random() * c.length)];
      used[e.id] = (used[e.id] || 0) + 1;
      return e;
    }
    return genDates().map(function (d) {
      var list = [], tot = 0, guard = 0;
      while ((tot < gen.len - 8 || !list.length) && list.length < 6 && guard++ < 20) {
        var sec = gen.sectors[rot++ % gen.sectors.length];
        var e = pick(sec, list.map(function (x) { return x.id; }));
        if (!e) continue;
        list.push(e); tot += e.dur;
      }
      return { date: d, ex: list };
    });
  }
  function exLine(e) {
    return "**" + e.name + "** (" + e.dur + " min, " + sectorById(e.sector).label.toLowerCase() + ") : " + e.desc + (e.url ? " [" + e.src + "](" + e.url + ")" : "");
  }
  function genMarkdown(name) {
    var md = "# " + name + "\n\nProgramme créé dans l'appli le " + fmtDate(new Date()) + " : " + gen.draft.length + " séance" + (gen.draft.length > 1 ? "s" : "") +
      " de " + fmtLen(gen.len) + ", " + gen.sectors.map(function (s) { return sectorById(s).label; }).join(", ") + ".\n\n## Programme\n";
    var wk = null, n = 0;
    gen.draft.forEach(function (s) {
      var mon = addDays(s.date, -dayIdx(s.date));
      if (!wk || +wk !== +mon) {
        wk = mon; n++;
        md += "\n**S" + n + " · " + mon.getDate() + " " + MONTH_ABBR[mon.getMonth()] + " — Semaine " + n + "**\n";
      }
      s.ex.forEach(function (e) { md += "- [ ] " + cap(DAY_NAMES[dayIdx(s.date)]) + " : " + exLine(e) + "\n"; });
    });
    return md;
  }
  function fmtLen(m) { return m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + ("0" + m % 60).slice(-2) : ""); }

  VIEWS.create = function () {
    if (!gen) genReset();
    var D = DURS.filter(function (d) { return d.v === gen.dur; })[0];
    function chipsH(id, items, isOn) {
      return '<div class="chips" id="' + id + '">' + items.map(function (i) { return '<button class="chip ' + (isOn(i.v) ? "on" : "") + '" data-v="' + i.v + '">' + i.l + "</button>"; }).join("") + "</div>";
    }
    var html = topbar("Créer mon entraînement") + '<p class="lead">Choisis la durée, tes jours et tes secteurs : l\'appli te propose des exercices, tu ajustes, puis tu crées ton programme.</p>' +
      '<div class="card"><div class="field"><label>Durée du programme</label>' + chipsH("gDur", DURS, function (v) { return v === gen.dur; }) + "</div>" +
      '<div class="field"><label>Début</label><input class="input" type="date" id="gStart" value="' + gen.start + '" /></div>' +
      (D.pick ? '<div class="field"><label>Mes jours d\'entraînement</label>' + chipsH("gDays", DAY_SHORT.map(function (l, i) { return { v: i, l: l }; }), function (v) { return gen.days.indexOf(v) >= 0; }) + "</div>"
        : '<p class="muted small" style="margin:-4px 0 14px">' + D.days + " jour" + (D.days > 1 ? "s" : "") + " d'affilée à partir du début.</p>") +
      '<div class="field"><label>Durée d\'une séance</label>' + chipsH("gLen", [30, 60, 90, 120].map(function (m) { return { v: m, l: fmtLen(m) }; }), function (v) { return v === gen.len; }) + "</div>" +
      '<div class="field" style="margin-bottom:0"><label>Secteurs à travailler</label>' + chipsH("gSec", SECTORS.map(function (s) { return { v: s.id, l: s.label }; }), function (v) { return gen.sectors.indexOf(v) >= 0; }) + "</div></div>" +
      '<button class="btn" id="gGo">' + ic("shuffle") + (gen.draft ? "Refaire une proposition" : "Proposer un programme") + "</button>";
    if (gen.draft) {
      var nEx = 0;
      html += '<h2 class="sec-h">Proposition · ' + gen.draft.length + " séance" + (gen.draft.length > 1 ? "s" : "") + "</h2>" + gen.draft.map(function (s, si) {
        var tot = s.ex.reduce(function (a, e) { return a + e.dur; }, 0);
        return '<div class="card"><div class="week-h"><h2>' + esc(fmtDate(s.date, { weekday: "long", day: "numeric", month: "short" })) + '</h2><span class="pill">' + tot + " min</span></div>" +
          s.ex.map(function (e, ei) {
            nEx++;
            return '<div class="gex"><div class="gex-t"><span class="pill" style="background:' + sectorById(e.sector).color + '22;color:' + sectorById(e.sector).color + '">' + sectorById(e.sector).label + "</span><b>" + esc(e.name) + "</b> · " + e.dur + " min</div>" +
              '<div class="gex-d">' + esc(e.desc) + "</div>" +
              '<div class="gex-s">' + (e.url ? '<a href="' + esc(e.url) + '" target="_blank" rel="noopener">' + esc(e.src) + "</a>" : esc(e.from === "Bibliothèque" ? "Exercice de la bibliothèque" : "Tiré de : " + e.from)) +
              '<button class="chip" data-sw="' + si + "-" + ei + '">' + ic("shuffle") + "Changer</button></div></div>";
          }).join("") + "</div>";
      }).join("");
      html += '<div class="card"><div class="field" style="margin-bottom:0"><label>Nom du programme</label><input class="input" id="gName" value="' + esc(gen.name || "") + '" /></div></div>' +
        '<button class="btn" id="gCreate">' + ic("check") + "Créer le programme</button>";
    }
    page(html);
    function redraw() { var y = window.scrollY; VIEWS.create(); window.scrollTo(0, y); }
    $$("#gDur .chip").forEach(function (b) { b.addEventListener("click", function () { gen.dur = b.getAttribute("data-v"); gen.draft = null; redraw(); }); });
    $$("#gLen .chip").forEach(function (b) { b.addEventListener("click", function () { gen.len = +b.getAttribute("data-v"); gen.draft = null; redraw(); }); });
    $$("#gDays .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = +b.getAttribute("data-v"), i = gen.days.indexOf(v);
        if (i >= 0) gen.days.splice(i, 1); else gen.days.push(v);
        gen.draft = null; redraw();
      });
    });
    $$("#gSec .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-v"), i = gen.sectors.indexOf(v);
        if (i >= 0) gen.sectors.splice(i, 1); else gen.sectors.push(v);
        gen.draft = null; redraw();
      });
    });
    on("gStart", "change", function (e) { if (e.target.value) { gen.start = e.target.value; gen.draft = null; redraw(); } });
    on("gName", "input", function (e) { gen.name = e.target.value; });
    on("gGo", "click", function () {
      if (!gen.sectors.length) { toast("Choisis au moins un secteur"); return; }
      if (!genDates().length) { toast("Choisis au moins un jour d'entraînement"); return; }
      gen.draft = genDraft();
      var p = gen.start.split("-");
      gen.name = "Mon programme " + gen.sectors.map(function (s) { return sectorById(s).label.toLowerCase(); }).join(" + ") + " · " + (+p[2]) + " " + MONTH_ABBR[+p[1] - 1];
      redraw();
      setTimeout(function () { var h = $(".sec-h"); if (h) h.scrollIntoView({ behavior: "smooth" }); }, 50);
    });
    $$("[data-sw]").forEach(function (b) {
      b.addEventListener("click", function () {
        var ij = b.getAttribute("data-sw").split("-"), s = gen.draft[+ij[0]], e = s.ex[+ij[1]];
        var pool = exPool(e.sector).filter(function (x) { return !s.ex.some(function (y) { return y.id === x.id; }); });
        if (!pool.length) { toast("Pas d'autre exercice " + sectorById(e.sector).label.toLowerCase() + " disponible"); return; }
        s.ex[+ij[1]] = pool[Math.floor(Math.random() * pool.length)];
        redraw();
      });
    });
    on("gCreate", "click", function () {
      var name = ($("#gName").value || "").trim() || "Mon programme";
      var id = "g_" + Date.now().toString(36);
      plansState.custom.push({ id: id, title: name, md: genMarkdown(name), gen: true });
      plansState.active = id;
      persist("plans");
      gen = null;
      toast("Programme créé : c'est ton plan actif");
      go("train", {}, true);
    });
  };

  // =====================================================================
  // Mode séance : aperçu d'un jour, un exercice à la fois, récap
  // =====================================================================
  var liveTimer = null, liveLock = null;
  function findSes(wk, r) { return wk.ses.filter(function (s) { return s.pid === r.pid && s.id === r.id; })[0]; }
  function sesMin(s) { var m = String(s.body).match(/\((\d+) min/); return m ? +m[1] : 0; }
  function fmtClock(ms) {
    var t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    return (h ? h + ":" + ("0" + m).slice(-2) : m) + ":" + ("0" + s).slice(-2);
  }
  function fmtMin(ms) { var m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + ("0" + m % 60).slice(-2); }
  function dayLabel(wk, d) { return d === wk.today ? "aujourd'hui" : DAY_NAMES[d] + " " + addDays(wk.mon, d).getDate(); }
  // Aperçu de la séance d'un jour
  function previewSheet(d, wk) {
    var list = wk.ses.filter(function (s) { return s.day === d; });
    if (!list.length) return;
    var tot = list.reduce(function (a, s) { return a + sesMin(s); }, 0);
    var left = list.filter(function (s) { return !s.done; }).length;
    openSheet("<h3>Séance " + (d === wk.today ? "du jour" : "de " + esc(dayLabel(wk, d))) + "</h3><p>" + list.length + " exercice" + (list.length > 1 ? "s" : "") +
      (tot ? " · environ " + fmtLen(tot) : "") + (left < list.length ? " · " + (list.length - left) + " déjà fait" + (list.length - left > 1 ? "s" : "") : "") + "</p>" +
      list.map(function (s, i) {
        var sp = sesSplit(s.body);
        return '<div class="pv ' + (s.done ? "done" : "") + '"><span class="pv-n">' + (s.done ? ic("check") : i + 1) + '</span><div><div class="pv-t">' + sp.t + "</div>" +
          (sp.d ? '<div class="pv-d">' + sp.d + "</div>" : "") + "</div></div>";
      }).join("") +
      (d !== wk.today ? '<p class="muted small" style="margin:12px 0 0;line-height:1.45">Elle passe sur aujourd\'hui. Ce qui était prévu aujourd\'hui va dans « Sans jour fixé ».</p>' : "") +
      '<button class="btn" id="pvGo" style="margin-top:14px">' + ic("play") + (left ? "Commencer la séance" : "Refaire la séance") + "</button>" +
      '<button class="btn ghost" id="pvNo">Fermer</button>', function () {
      on("pvNo", "click", closeSheet);
      on("pvGo", "click", function () { closeSheet(); startLive(list, wk, d); });
    });
  }
  function startLive(list, wk, d) {
    if (d !== wk.today) {
      wk.ses.filter(function (x) { return x.day === wk.today && !x.done && list.indexOf(x) < 0; }).forEach(function (x) { moveSes(x, -1); });
      list.forEach(function (x) { moveSes(x, wk.today); });
    }
    var todo = list.filter(function (s) { return !s.done; });
    if (!todo.length) todo = list;
    plansState.live = { refs: todo.map(function (s) { return { pid: s.pid, id: s.id }; }), i: 0, t0: Date.now(), skipped: [] };
    persist("plans");
    go("live");
  }
  function liveStop() {
    clearInterval(liveTimer); liveTimer = null;
    if (liveLock) { try { liveLock.release(); } catch (e) {} liveLock = null; }
  }
  VIEWS.live = function () {
    ensureTrain();
    var L = plansState.live;
    if (!L) { go("train", {}, true); return; }
    liveStop();
    var wk = trainWeek();
    var items = L.refs.map(function (r) { return findSes(wk, r); });
    if (L.i >= items.length) { go("liveEnd", {}, true); return; }
    var s = items[L.i];
    if (!s) { L.i++; persist("plans"); VIEWS.live(); return; }
    var sp = sesSplit(s.body), last = L.i === items.length - 1;
    var sec = s.sectors.length ? sectorById(s.sectors[0]) : null;
    var test = s.tests[0];
    var html = '<div class="topbar"><button class="icon-btn" id="lvStop" aria-label="Terminer la séance">' + ic("close") + "</button><h1>Séance</h1>" +
      '<span class="lv-clock" id="lvClock">' + fmtClock(Date.now() - L.t0) + "</span></div>" +
      '<div class="lv-prog"><span>Exercice ' + (L.i + 1) + " sur " + items.length + "</span>" + progBar(Math.round(100 * L.i / items.length)) + "</div>" +
      '<div class="card lv-card">' +
      (sec ? '<span class="pill" style="background:' + sec.color + "22;color:" + sec.color + '">' + sec.label + "</span>" : "") +
      (s.done ? '<span class="pill">Déjà fait</span>' : "") +
      '<div class="lv-t">' + sp.t + "</div>" + (sp.d ? '<div class="lv-d">' + sp.d + "</div>" : "") +
      (test ? '<div class="lv-goal"><b>' + esc(test.name) + "</b> · " + esc(test.goal) + "</div>" : "") +
      sesResults(s).map(function (r) { return '<span class="pill">' + esc(testById(r.t).name) + " " + resScore(r).txt + "</span>"; }).join("") +
      (sesNote(s) ? '<span class="sess-note">' + ic("edit") + esc(sesNote(s).x) + "</span>" : "") + "</div>" +
      '<button class="btn lv-main" id="lvDone">' + ic("check") + (last ? "Fait, terminer la séance" : "Fait, exercice suivant") + "</button>" +
      '<div class="row" style="margin-top:10px"><button class="btn ghost" id="lvRes">' + ic("chart") + 'Résultat</button><button class="btn ghost" id="lvNote">' + ic("edit") + "Note</button></div>" +
      '<div class="row" style="margin-top:10px"><button class="btn line" id="lvPrev" ' + (L.i ? "" : "disabled") + ">" + ic("back") + 'Précédent</button><button class="btn line" id="lvSkip">Passer' + ic("next") + "</button></div>" +
      (items.length > 1 ? '<div class="card" style="margin-top:14px"><h2>Toute la séance</h2>' + items.map(function (x, k) {
        if (!x) return "";
        return '<div class="lv-row ' + (k === L.i ? "now" : "") + (x.done ? " done" : "") + '"><span class="pv-n">' + (x.done ? ic("check") : k + 1) + "</span><span>" + sesSplit(x.body).t + "</span></div>";
      }).join("") + "</div>" : "");
    page(html);
    function next(skip) {
      if (skip) { if (L.skipped.indexOf(s.id) < 0) L.skipped.push(s.id); }
      else { if (!s.done) setSession(s, true); L.skipped = L.skipped.filter(function (x) { return x !== s.id; }); }
      L.i++;
      persist("plans");
      VIEWS.live(); window.scrollTo(0, 0);
    }
    on("lvDone", "click", function () { next(false); });
    on("lvSkip", "click", function () { next(true); });
    on("lvPrev", "click", function () { L.i = Math.max(0, L.i - 1); persist("plans"); VIEWS.live(); window.scrollTo(0, 0); });
    on("lvRes", "click", function () { pickTestSheet(s.tests.length ? s.tests : TESTS, s); });
    on("lvNote", "click", function () { sessionSheet(s, wk); });
    on("lvStop", "click", function () {
      confirmSheet("Terminer la séance ?", "Les exercices pas faits restent à faire dans ta semaine.", "Terminer", function () { L.i = items.length; persist("plans"); go("liveEnd", {}, true); });
    });
    liveTimer = setInterval(function () {
      var c = document.getElementById("lvClock");
      if (!c) { clearInterval(liveTimer); return; }
      c.textContent = fmtClock(Date.now() - L.t0);
    }, 1000);
    if ("wakeLock" in navigator && !liveLock) navigator.wakeLock.request("screen").then(function (w) { liveLock = w; w.addEventListener("release", function () { liveLock = null; }); }).catch(function () {});
    leaveHook = liveStop;
  };
  VIEWS.liveEnd = function () {
    ensureTrain();
    var L = plansState.live;
    if (!L) { go("train", {}, true); return; }
    if (!L.t1) { L.t1 = Date.now(); persist("plans"); }
    var wk = trainWeek();
    var items = L.refs.map(function (r) { return findSes(wk, r); }).filter(Boolean);
    var done = items.filter(function (s) { return s.done; });
    var res = plansState.results.filter(function (r) { return new Date(r.d).getTime() >= L.t0 && L.refs.some(function (x) { return x.pid === r.pid && x.id === r.sid; }); });
    var html = topbar("Séance terminée") +
      '<div class="card"><div class="kpis3"><div><small>Durée</small><b>' + fmtMin(L.t1 - L.t0) + "</b></div><div><small>Faits</small><b>" + done.length + "/" + items.length +
      "</b></div><div><small>Résultats</small><b>" + res.length + "</b></div></div></div>" +
      '<div class="card"><h2>Exercices</h2>' + items.map(function (s, k) {
        return '<div class="lv-row ' + (s.done ? "done" : "") + '"><span class="pv-n">' + (s.done ? ic("check") : "–") + "</span><span>" + sesSplit(s.body).t +
          (s.done ? "" : '<small class="muted" style="display:block">Pas fait, reste à faire</small>') + "</span></div>";
      }).join("") +
      (res.length ? '<div style="margin-top:10px">' + res.map(function (r) { return '<span class="pill">' + esc(testById(r.t).name) + " " + resScore(r).txt + "</span>"; }).join("") + "</div>" : "") + "</div>" +
      '<div class="card"><div class="field" style="margin-bottom:0"><label>Ma note sur la séance</label><textarea class="input" id="leNote" placeholder="Sensations, ce qui a marché, ce qu\'il faut retravailler…">' + esc(L.note || "") + "</textarea></div></div>" +
      '<button class="btn" id="leSave">' + ic("check") + "Enregistrer la séance</button>" +
      (done.length < items.length ? '<button class="btn ghost" id="leBack">' + ic("play") + "Reprendre la séance</button>" : "");
    page(html);
    on("leNote", "input", function (e) { L.note = e.target.value; persist("plans"); });
    on("leSave", "click", function () {
      plansState.journal = plansState.journal || [];
      plansState.journal.push({ d: new Date(L.t0).toISOString(), ms: L.t1 - L.t0, n: items.length, done: done.length,
        ex: items.map(function (s) { return { t: shorten(String(s.body).replace(/^\*\*([^*]+)\*\*.*$/, "$1"), 60), ok: !!s.done }; }),
        res: res.map(function (r) { return r.id; }), note: ($("#leNote").value || "").trim() });
      plansState.live = null;
      persist("plans");
      toast("Séance enregistrée");
      go("train", {}, true);
    });
    on("leBack", "click", function () {
      var k = items.map(function (s) { return s.done; }).indexOf(false);
      L.i = Math.max(0, L.refs.findIndex(function (r) { return items[k] && r.id === items[k].id && r.pid === items[k].pid; }));
      delete L.t1;
      persist("plans");
      go("live", {}, true);
    });
  };
  // Dernières séances enregistrées
  function journalCard() {
    var j = (plansState.journal || []).slice(-5).reverse();
    if (!j.length) return "";
    return '<div class="card"><h2>Mes dernières séances</h2>' + j.map(function (x) {
      return '<div class="ref"><b>' + esc(fmtDate(x.d, { weekday: "short", day: "numeric", month: "short" })) + "</b> · " + fmtMin(x.ms) + " · " + x.done + "/" + x.n + " exercices" +
        '<span class="muted small" style="display:block;font-weight:600">' + esc(x.ex.filter(function (e) { return e.ok; }).map(function (e) { return e.t; }).join(", ")) + "</span>" +
        (x.note ? '<span class="small" style="display:block;font-style:italic;margin-top:2px">' + esc(x.note) + "</span>" : "") + "</div>";
    }).join("") + "</div>";
  }

  VIEWS.train = function () {
    var wk = trainWeek();
    var all = [];
    function row(s) { all.push(s); return sesRow(s, all.length - 1, wk); }
    var t0 = trainToday();
    var html = topbar("Entraînement");

    // Séance en cours
    if (plansState.live) {
      var LV = plansState.live;
      html += '<button class="list-btn lv-resume" data-go="live"><span class="ic">' + ic("play") + '</span><span><span class="t">Séance en cours</span><span class="s">Exercice ' +
        Math.min(LV.i + 1, LV.refs.length) + " sur " + LV.refs.length + " · commencée à " + new Date(LV.t0).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) +
        '</span></span><span class="go">' + ic("next") + "</span></button>";
    }
    // Aujourd'hui : la séance du jour en bref, et le bouton pour la commencer
    var todays = wk.ses.filter(function (s) { return s.day === wk.today; });
    html += '<div class="card today-card"><div class="k">Aujourd\'hui · ' + esc(fmtDate(t0, { weekday: "long", day: "numeric", month: "long" })) + "</div>";
    if (todays.length) {
      var tMin = todays.reduce(function (a, s) { return a + sesMin(s); }, 0), tLeft = todays.filter(function (s) { return !s.done; }).length;
      html += '<div class="today-sum">' + todays.length + " exercice" + (todays.length > 1 ? "s" : "") + (tMin ? " · environ " + fmtLen(tMin) : "") +
        (tLeft < todays.length ? " · " + (todays.length - tLeft) + " fait" + (todays.length - tLeft > 1 ? "s" : "") : "") + "</div>" +
        todays.map(row).join("") +
        (plansState.live ? "" : '<button class="btn lv-start" id="tStart">' + ic("play") + (tLeft ? "Commencer la séance" : "Refaire la séance") + "</button>");
    } else {
      html += '<div class="big">' + (wk.rest[wk.today] ? "Repos prévu aujourd'hui." : "Rien de prévu aujourd'hui.") + "</div>" +
        '<p class="muted small" style="margin:4px 0 0;line-height:1.45">Tu t\'entraînes quand même ? Touche un jour de ta semaine pour voir sa séance et la commencer.</p>';
    }
    html += "</div>";

    // Ma semaine
    if (wk.ses.length) {
      var title = wk.week ? wk.week.label : "Semaine type";
      var nDone = wk.ses.filter(function (s) { return s.done; }).length;
      html += '<div class="card"><div class="week-h"><h2>Ma semaine</h2><span class="pill">' + nDone + "/" + wk.ses.length + " faites</span></div>" +
        '<div class="week-t">' + esc(title) + (wk.plan ? " · " + esc(wk.plan.title) : "") + "</div>";
      for (var d = 0; d < 7; d++) {
        var list = wk.ses.filter(function (s) { return s.day === d; });
        var date = addDays(wk.mon, d);
        html += '<div class="day ' + (d === wk.today ? "today" : "") + (d < wk.today ? " gone" : "") + '">' + (list.length ? '<button class="dlb" data-day="' + d + '" aria-label="Voir la séance">' : '<div class="dlb">') + DAY_SHORT[d] + "<small>" + date.getDate() + "</small>" +
          (list.length ? ic("play", "dplay") + "</button>" : "</div>") + '<div class="dbody">' +
          (list.length ? list.map(row).join("") : '<div class="rest">' + (wk.rest[d] ? "Repos" : "—") + "</div>") + "</div></div>";
      }
      var loose = wk.ses.filter(function (s) { return s.day < 0; });
      if (loose.length) html += '<div class="loose"><div class="loose-h">Sans jour fixé · à faire cette semaine</div>' + loose.map(row).join("") + "</div>";
      html += "</div>";
    }

    // Semaines passées : classées par semaine, à cocher quand c'est fait
    var past = pastWeeks(wk.mon);
    if (past.length) {
      var left = 0;
      past.forEach(function (g) { g.ses.forEach(function (s) { if (!s.done) left++; }); });
      html += '<details class="card" data-k="past"' + detailsOpen("past", false) + "><summary>Semaines passées<span class=\"pill " + (left ? "gold" : "") + '">' +
        (left ? left + " pas cochée" + (left > 1 ? "s" : "") : "tout est fait") + "</span></summary>" +
        past.map(function (g) {
          return '<div class="wk-lb">' + esc(g.week.label) + "</div>" + g.ses.map(row).join("");
        }).join("") + "</details>";
    }
    var nx = nextWeek(wk.mon, activePlan() || wk.plan);
    if (nx && nx.tasks.length) {
      html += '<details class="card" data-k="next"' + detailsOpen("next", false) + "><summary>Semaine prochaine<span class=\"pill\">" + esc(shorten(nx.week.label, 28)) + "</span></summary>" +
        nx.tasks.map(function (t) { return '<div class="ref">' + inline(t.text) + "</div>"; }).join("") + "</details>";
    }

    html += resultsCard(TESTS) + journalCard();

    var grid = SECTORS.map(function (s) {
      var n = nextTasks(s.id).filter(function (x) { return x.st !== "passe"; }).length;
      return '<button class="sector" data-go="sector" data-p=\'{"id":"' + s.id + '"}\'><span class="ic" style="background:' + s.color + '22;color:' + s.color + '">' +
        ic(s.icon) + '</span><span><span class="lb">' + s.label + '</span><span class="ds">' + (n ? n + " exercice" + (n > 1 ? "s" : "") + " à venir" : s.desc) + "</span></span></button>";
    }).join("");
    harvestPlans();
    var act = activePlan();
    var plans = allPlans().map(function (p) {
      var pr = planProgress(p);
      return '<button class="list-btn plan-btn ' + (act === p ? "on" : "") + '" data-go="plan" data-p=\'{"id":"' + esc(p.id) + '"}\'><span class="ic">' + ic("doc") + '</span><span class="pb"><span class="t">' + esc(p.title) +
        (act === p ? ' <span class="pill">Plan suivi</span>' : "") + '</span><span class="s">' + (pr.total ? pr.pct + " % · " + pr.done + "/" + pr.total + " exercices faits" : "Document de référence") + "</span>" +
        (pr.total ? progBar(pr.pct) : "") + '</span><span class="go">' + ic("next") + "</span></button>";
    }).join("");
    html += '<h2 class="sec-h">Par secteur</h2><div class="sector-grid">' + grid + '<button class="random" id="tRand"><span class="ic">' + ic("shuffle") +
      "</span><span>Secteur au hasard<small>Laisse l'appli choisir ta séance du jour</small></span></button></div>" +
      '<h2 class="sec-h">Mes plans</h2>' +
      '<button class="btn gold" data-go="create" style="margin-bottom:12px">' + ic("plus") + "Créer mon entraînement</button>" +
      (plans || "<div class=\"card\"><div class=\"empty\">Aucun plan pour l'instant. Importe ton plan d'entraînement : il restera uniquement dans ce téléphone.</div></div>") +
      '<button class="btn" id="tFetch" style="margin-bottom:10px">' + ic("upload") + "Récupérer mes plans</button>" +
      '<div class="row" style="margin-top:4px"><button class="btn ghost" id="tImport">' + ic("upload") + 'Importer</button><button class="btn ghost" id="tAdd">' + ic("plus") + "Ajouter un exercice</button></div>" +
      '<input type="file" id="tFile" accept=".md,.txt,text/markdown,text/plain" hidden />' +
      '<p class="muted small" style="margin:12px 4px 0;line-height:1.45">Import : un fichier texte ou Markdown (.md), avec des titres « ## » et des exercices sous la forme « - [ ] texte ». Les semaines s\'écrivent « **S1 · 23 nov — Thème** », et une tâche qui commence par « Lundi et jeudi : » se range sur ces jours.</p>';
    page(html);

    bindSessions(all, wk);
    on("tStart", "click", function () { previewSheet(wk.today, wk); });
    $$("[data-day]").forEach(function (b) { b.addEventListener("click", function () { previewSheet(+b.getAttribute("data-day"), wk); }); });
    $$("[data-tdone]").forEach(function (b) {
      b.addEventListener("click", function () { var s = all[+b.getAttribute("data-tdone")]; setSession(s, !s.done); if (!s.done) toast("Bravo, c'est noté"); rerender(); });
    });
    $$("[data-tres]").forEach(function (b) {
      b.addEventListener("click", function () { var s = all[+b.getAttribute("data-tres")]; pickTestSheet(s.tests.length ? s.tests : TESTS, s); });
    });
    $$("[data-tmore]").forEach(function (b) {
      b.addEventListener("click", function () { sessionSheet(all[+b.getAttribute("data-tmore")], wk); });
    });
    bindResultsCard(TESTS);
    on("tRand", "click", function () {
      var withTasks = SECTORS.filter(function (s) { return nextTasks(s.id).length; });
      var pool = withTasks.length ? withTasks : SECTORS;
      var s = pool[Math.floor(Math.random() * pool.length)];
      toast("Aujourd'hui : " + s.label);
      go("sector", { id: s.id });
    });
    on("tFetch", "click", fetchPlansSheet);
    on("tImport", "click", function () {
      openSheet("<h3>Importer un plan</h3><p>Ton plan reste uniquement dans ce téléphone.</p>" +
        '<button class="btn ghost" id="imFile">' + ic("upload") + "Choisir un fichier .md</button>" +
        '<div class="field" style="margin-top:14px"><label>Ou colle le texte du plan</label><textarea class="input" id="imText" style="min-height:30vh;font-size:13px" placeholder="# Mon plan&#10;- [ ] 20 putts de 1,5 m"></textarea></div>' +
        '<button class="btn" id="imOk">Importer le texte</button>', function () {
        on("imFile", "click", function () { closeSheet(); $("#tFile").click(); });
        on("imOk", "click", function () {
          var md = $("#imText").value;
          if (!md.trim()) return;
          closeSheet();
          addPlan(md, "Mon plan");
        });
      });
    });
    on("tFile", "change", function (e) {
      var f = e.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        addPlan(String(reader.result), f.name.replace(/\.(md|txt)$/i, ""));
      };
      reader.readAsText(f);
    });
    on("tAdd", "click", function () { addExerciseSheet(); });
  };

  // Plans privés : stockés chiffrés sur le site (plans.enc.json), illisibles sans le code de Thomas.
  function fetchPlansSheet() {
    openSheet("<h3>Récupérer mes plans</h3><p>Tape ton code. Il sert à déchiffrer tes plans, il n'est enregistré nulle part.</p>" +
      '<div class="field"><input class="input" id="fpCode" placeholder="XXXX-XXXX-XXXX" autocapitalize="characters" autocomplete="off" spellcheck="false" /></div>' +
      '<button class="btn" id="fpOk">Récupérer</button>', function () {
      on("fpOk", "click", function () {
        var code = $("#fpCode").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (code.length !== 12) { toast("Le code fait 12 caractères"); return; }
        code = code.slice(0, 4) + "-" + code.slice(4, 8) + "-" + code.slice(8);
        $("#fpOk").disabled = true; $("#fpOk").textContent = "Déchiffrement…";
        decryptPlans(code).then(function (d) {
          var titles = allPlans().map(function (x) { return x.title; }), n = 0, found = 0;
          d.plans.forEach(function (pl) {
            var t = ((pl.md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").match(/^#\s+(.+)$/m) || [])[1] || pl.name).trim();
            if (titles.indexOf(t) >= 0) return;
            if (addPlan(pl.md, pl.name, true)) found++;
            n++;
          });
          closeSheet();
          toast(n ? n + " plan" + (n > 1 ? "s" : "") + " récupéré" + (n > 1 ? "s" : "") + (found ? ", progression retrouvée" : "") : "Tes plans sont déjà là");
          show(current);
        }).catch(function () {
          $("#fpOk").disabled = false; $("#fpOk").textContent = "Récupérer";
          toast(navigator.onLine === false ? "Pas de réseau" : "Code incorrect");
        });
      });
    });
  }
  function decryptPlans(code) {
    function b64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
    return fetch("plans.enc.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (e) {
      return crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]).then(function (k) {
        return crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(e.salt), iterations: e.iter, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      }).then(function (key) {
        return crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(e.iv) }, key, b64(e.ct));
      }).then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
    });
  }
  function addPlan(md, fallback, silent) {
    md = md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2").replace(/\[\[([^\]]+)\]\]/g, "$1");
    var title = ((md.match(/^#\s+(.+)$/m) || [])[1] || fallback).trim();
    var id = "p_" + Date.now().toString(36);
    // Si des cases cochées existent sous un ancien plan disparu (ex. plans autrefois intégrés à l'appli),
    // on reprend son identifiant pour retrouver la progression.
    var known = allPlans().map(function (p) { return p.id; });
    var keys = parsePlan({ id: id, md: md }).tasks.map(function (t) { return t.key; });
    var best = null, bestN = 0;
    Object.keys(plansState.checks || {}).forEach(function (pid) {
      if (known.indexOf(pid) >= 0) return;
      var n = keys.filter(function (k) { return plansState.checks[pid][k]; }).length;
      if (n > bestN) { bestN = n; best = pid; }
    });
    if (best) id = best;
    plansState.custom.push({ id: id, title: title, md: md });
    persist("plans");
    if (silent) return !!best;
    toast(best ? "Plan importé, ta progression est retrouvée" : "Plan importé");
    go("plan", { id: id });
  }
  function myPlan() {
    var p = plansState.custom.filter(function (x) { return x.id === "mine"; })[0];
    if (!p) { p = { id: "mine", title: "Mes exercices", md: "# Mes exercices\n" }; plansState.custom.unshift(p); }
    return p;
  }
  function addExerciseSheet(presetSector) {
    var sel = presetSector || "putting";
    openSheet("<h3>Ajouter un exercice</h3><p>Il rejoint ton plan « Mes exercices » et apparaîtra dans le secteur choisi.</p>" +
      '<div class="field"><label>Secteur</label><div class="chips" id="axS"></div></div>' +
      '<div class="field"><label>Exercice</label><textarea class="input" id="axT" placeholder="Ex. 20 putts de 1,5 m, viser 18/20"></textarea></div>' +
      '<button class="btn" id="axOk">Ajouter</button>', function () {
      function chips() {
        $("#axS").innerHTML = SECTORS.map(function (s) { return '<button class="chip ' + (s.id === sel ? "on" : "") + '" data-s="' + s.id + '">' + s.label + "</button>"; }).join("");
        $$("#axS .chip").forEach(function (b) { b.addEventListener("click", function () { sel = b.getAttribute("data-s"); chips(); }); });
      }
      chips();
      on("axOk", "click", function () {
        var t = $("#axT").value.trim().replace(/\n+/g, " ");
        if (!t) return;
        var s = sectorById(sel);
        var p = myPlan();
        var head = "## " + s.label;
        if (p.md.indexOf(head + "\n") < 0) p.md = p.md.replace(/\s*$/, "\n\n" + head + "\n");
        var idx = p.md.indexOf(head + "\n") + head.length + 1;
        // on ajoute le mot-clé du secteur pour qu'il soit bien classé
        var line = "- [ ] " + t + (s.re.test(t) ? "" : " (" + s.label.toLowerCase() + ")") + "\n";
        p.md = p.md.slice(0, idx) + line + p.md.slice(idx);
        persist("plans");
        closeSheet();
        toast("Exercice ajouté");
        show(current);
      });
    });
  }

  VIEWS.sector = function (prm) {
    var s = sectorById(prm.id) || SECTORS[0];
    var wk = trainWeek();
    var all = [];
    function row(x) { all.push(x); return sesRow(x, all.length - 1, wk); }
    function has(x) { return x.sectors.indexOf(s.id) >= 0; }
    var html = topbar(s.label);

    var mine = wk.ses.filter(has).sort(function (a, b) { return (a.day < 0 ? 9 : a.day) - (b.day < 0 ? 9 : b.day); });
    html += '<div class="card"><h2>Cette semaine</h2>';
    if (mine.length) {
      html += mine.map(function (x) {
        var when = x.day === wk.today ? "Aujourd'hui" : x.day >= 0 ? cap(DAY_NAMES[x.day]) : "Sans jour fixé";
        return '<div class="sec-when">' + when + "</div>" + row(x);
      }).join("");
    } else html += '<p class="muted small" style="margin:0;line-height:1.45">Rien de prévu en ' + esc(s.label.toLowerCase()) + " cette semaine.</p>";
    html += "</div>";

    // Exercices ajoutés à la main (sans semaine) et semaines passées pas encore cochées
    var extra = [];
    allPlans().forEach(function (p) {
      parsePlan(p).tasks.forEach(function (t) {
        if (t.sectors.indexOf(s.id) < 0 || t.doneInFile) return;
        var st = weekStatus(t.week);
        if (st === "en-cours" || st === "futur") return;
        var x = mkSes(p.id, t, t.key, t.text, -1, { past: true });
        if (!x.done) extra.push(x);
      });
    });
    if (extra.length) {
      html += '<div class="card"><h2>Pas encore cochés</h2>' + extra.slice(0, 12).map(function (x) {
        return '<div class="sec-when">' + esc(x.task.week ? x.task.week.label : x.task.section || "Mes exercices") + "</div>" + row(x);
      }).join("") + "</div>";
    }
    var soon = nextTasks(s.id).filter(function (x) { return x.st === "futur"; }).slice(0, 4);
    if (soon.length) {
      html += '<div class="card"><h2>À venir</h2>' + soon.map(function (x) {
        return '<div class="ref">' + inline(x.task.text) + '<span class="muted small" style="display:block;font-weight:700">' + esc(x.task.week.label) + "</span></div>";
      }).join("") + "</div>";
    }

    var tests = TESTS.filter(function (T) { return T.sector === s.id; });
    if (tests.length) html += resultsCard(tests);

    var refs = [];
    allPlans().forEach(function (p) { parsePlan(p).refs.forEach(function (r) { if (r.sectors.indexOf(s.id) >= 0) refs.push(r); }); });
    if (refs.length) {
      html += '<div class="card"><h2>Exercices et ressources</h2>' + refs.slice(0, 14).map(function (r) { return '<div class="ref">' + inline(r.text) + "</div>"; }).join("") + "</div>";
    }
    html += '<button class="btn ghost" id="sAdd">' + ic("plus") + "Ajouter un exercice " + esc(s.label.toLowerCase()) + "</button>";
    page(html);
    bindSessions(all, wk);
    if (tests.length) bindResultsCard(tests);
    on("sAdd", "click", function () { addExerciseSheet(s.id); });
  };

  // Affichage d'un plan comme un document
  VIEWS.plan = function (prm) {
    var p = planById(prm.id);
    if (!p) { go("train", {}, true); return; }
    var pp = parsePlan(p);
    var taskIdx = 0;
    var out = [], inList = false, inTable = false, tableHead = true;
    function closeList() { if (inList) { out.push("</ul>"); inList = false; } }
    function closeTable() { if (inTable) { out.push("</table>"); inTable = false; tableHead = true; } }
    var weekIdx = 0;
    p.md.split(/\r?\n/).forEach(function (ln) {
      var t = ln.trim();
      if (!t) { closeList(); closeTable(); return; }
      var mh = t.match(/^(#{1,4})\s+(.*)$/);
      if (mh) { closeList(); closeTable(); var lv = Math.min(3, mh[1].length); out.push("<h" + lv + ">" + inline(mh[2]) + "</h" + lv + ">"); return; }
      var mw = t.match(/^\*\*(S\d+[^*]*)\*\*\s*$/);
      if (mw) {
        closeList(); closeTable();
        var w = pp.weeks[weekIdx++];
        out.push('<div class="week ' + (weekStatus(w) === "en-cours" ? "now" : "") + '" ' + (weekStatus(w) === "en-cours" ? 'id="nowWeek"' : "") + ">" +
          esc(mw[1]) + (weekStatus(w) === "en-cours" ? " · cette semaine" : "") + "</div>");
        return;
      }
      var mt = t.match(/^[-*]\s+\[( |x|X)\]\s+(.*)$/);
      if (mt) {
        closeList(); closeTable();
        var task = pp.tasks[taskIdx++];
        var done = mt[1] !== " " || isTaskDone(p.id, task);
        out.push('<label class="task ' + (done ? "done" : "") + '"><input type="checkbox" class="check" data-key="' + task.key + '" ' + (done ? "checked" : "") +
          (mt[1] !== " " ? " disabled" : "") + ' /><span class="tx">' + inline(mt[2]) + "</span></label>");
        return;
      }
      if (/^\|/.test(t)) {
        closeList();
        var cells = t.replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); });
        if (cells.every(function (c) { return /^:?-+:?$/.test(c); })) return;
        if (!inTable) { out.push("<table>"); inTable = true; tableHead = true; }
        var tag = tableHead ? "th" : "td";
        out.push("<tr>" + cells.map(function (c) { return "<" + tag + ">" + inline(c) + "</" + tag + ">"; }).join("") + "</tr>");
        tableHead = false;
        return;
      }
      closeTable();
      var mb = t.match(/^[-*]\s+(.*)$/);
      if (mb) { if (!inList) { out.push("<ul>"); inList = true; } out.push("<li>" + inline(mb[1]) + "</li>"); return; }
      closeList();
      out.push("<p>" + inline(t) + "</p>");
    });
    closeList(); closeTable();
    var isCustom = (plansState.custom || []).some(function (x) { return x.id === p.id; });
    var prg = planProgress(p), followed = activePlan() === p;
    page(topbar("Plan", '<button class="icon-btn" id="pMenu" aria-label="Options">' + ic("list") + "</button>") +
      (prg.total ? '<div class="card"><div class="week-h"><h2>Progression</h2><span class="pill">' + prg.pct + " %</span></div>" + progBar(prg.pct) +
        '<p class="muted small" style="margin:8px 0 0">' + prg.done + "/" + prg.total + " exercices faits</p>" +
        (followed ? '<p class="small" style="margin:10px 0 0;font-weight:800;color:var(--primary)">C\'est ton plan suivi : il remplit « Ma semaine ».</p>'
          : '<button class="btn" id="pFollow" style="margin-top:12px">' + ic("target") + "Suivre ce plan</button>") + "</div>" : "") +
      '<div class="card doc">' + out.join("\n") + "</div>");
    on("pFollow", "click", function () { plansState.active = p.id; persist("plans"); toast("Plan suivi : il remplit maintenant « Ma semaine »"); rerender(); });
    $$(".doc input.check").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var k = cb.getAttribute("data-key"), t = pp.tasks.filter(function (x) { return x.key === k; })[0];
        setSession({ pid: p.id, id: k, key: k, task: t }, cb.checked); cb.closest(".task").classList.toggle("done", cb.checked);
      });
    });
    var nw = $("#nowWeek");
    if (nw) setTimeout(function () { nw.scrollIntoView({ block: "center" }); }, 150);
    on("pMenu", "click", function () {
      openSheet("<h3>" + esc(p.title) + '</h3><p>Plan au format Markdown.</p><button class="btn ghost" id="pmEdit">' + ic("edit") + "Modifier le texte</button>" +
        '<button class="btn ghost" id="pmShare">' + ic("share") + "Partager</button>" +
        '<button class="btn danger" id="pmDel">' + ic("trash") + (isCustom ? "Supprimer ce plan" : "Masquer ce plan") + "</button>", function () {
        on("pmEdit", "click", function () {
          openSheet('<h3>Modifier le plan</h3><textarea class="input" id="pmText" style="min-height:55vh;font-size:13px">' + esc(p.md) + "</textarea>" +
            '<button class="btn" id="pmSave" style="margin-top:10px">Enregistrer</button>', function () {
            on("pmSave", "click", function () {
              var md = $("#pmText").value;
              if (isCustom) { p.md = md; }
              else {
                plansState.hidden.push(p.id);
                plansState.custom.push({ id: p.id + "_m", title: p.title, md: md });
                if (plansState.checks[p.id]) plansState.checks[p.id + "_m"] = plansState.checks[p.id];
              }
              persist("plans"); closeSheet(); toast("Plan enregistré");
              go("plan", { id: isCustom ? p.id : p.id + "_m" }, true);
            });
          });
        });
        on("pmShare", "click", function () {
          closeSheet();
          var blob = new Blob([p.md], { type: "text/markdown" });
          var file = null;
          try { file = new File([blob], p.title.replace(/[^\w\- ]+/g, "").trim() + ".md", { type: "text/markdown" }); } catch (e) {}
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: p.title }).catch(function () {});
          else { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "plan.md"; a.click(); }
        });
        on("pmDel", "click", function () {
          confirmSheet(isCustom ? "Supprimer ce plan ?" : "Masquer ce plan ?", isCustom ? "Il disparaîtra de l'appli." : "Tu pourras le réafficher en réinstallant les plans d'origine.", isCustom ? "Supprimer" : "Masquer", function () {
            if (isCustom) plansState.custom = plansState.custom.filter(function (x) { return x.id !== p.id; });
            else plansState.hidden.push(p.id);
            persist("plans");
            go("train", {}, true);
          }, true);
        });
      });
    });
  };

  // =====================================================================
  // Nouvelle partie
  // =====================================================================
  var setup = null;
  function defaultSetup() {
    var last = history.length ? history[history.length - 1] : null;
    var cid = last && last.courseId && COURSES[last.courseId] ? last.courseId : COURSE_IDS[0];
    return { type: "entrainement", format: "stableford", n: 18, cid: cid, opt: null, tee: null, hcp: null, hcpTouched: false };
  }
  function normalizeSetup() {
    var c = COURSES[setup.cid];
    if (!c) { setup.cid = COURSE_IDS[0]; c = COURSES[setup.cid]; }
    if (!setup.tee || !c.tees.some(function (t) { return t.id === setup.tee; })) setup.tee = c.tees[0].id;
    if (c.loops) {
      if (!setup.opt || !setup.opt.loops) setup.opt = { loops: c.defaultLoops.slice() };
      if (setup.n === 9) setup.opt.loops = setup.opt.loops.slice(0, 1);
      else if (setup.opt.loops.length < 2) {
        var other = Object.keys(c.loops).filter(function (l) { return l !== setup.opt.loops[0]; })[0];
        setup.opt.loops = [setup.opt.loops[0], other];
      }
    } else {
      var n = c.holes.length;
      if (n === 18) { if (!setup.opt || ["all", "out", "in"].indexOf(setup.opt.part) < 0 || (setup.n === 18) !== (setup.opt.part === "all")) setup.opt = { part: setup.n === 18 ? "all" : "out" }; }
      else setup.opt = { part: setup.n === 18 ? "twice" : "all" };
    }
    if (!setup.hcpTouched) {
      var calc = hcpCalc();
      if (calc.value != null) setup.hcp = calc.value;
      else { var h = teeOf(c, setup.tee).hcp; setup.hcp = setup.n === 9 ? Math.round(h / 2) : h; }
    }
  }
  // ---------- Handicap de jeu (WHS, formule ffgolf, 100 % en individuel) ----------
  // 18 trous : index × slope / 113 + (SSS − par)   ·   9 trous : index / 2 × slope / 113 + (SSS 9 trous − par 9 trous)
  function slopeKey(cid, opt, tee) {
    var c = COURSES[cid];
    return cid + "|" + tee + (c.loops ? "|" + opt.loops.slice().sort().join("+") : "");
  }
  // valeurs « de la carte » pour ce départ : 18 trous (ou 9 si le golf ou la boucle n'en a que 9)
  function cardRating(cid, opt, tee) {
    var mine = slopes[slopeKey(cid, opt, tee)];
    if (mine) return { slope: mine.slope, sss: mine.sss, mine: true };
    var t = teeOf(COURSES[cid], tee);
    if (!COURSES[cid].loops && t.slope && t.sss) return { slope: t.slope, sss: t.sss, est: !!t.est };
    return null;
  }
  // Valeurs officielles ffgolf pour exactement les trous joués.
  // Renvoie { slope, sss, half } : half = index divisé par 2 (9 trous sans étalonnage 9 trous officiel).
  function officialRating(cid, opt, tee, n) {
    var F = (window.FFG_RATINGS || {})[cid];
    if (!F) return null;
    var c = COURSES[cid], v;
    if (F.combos) {
      if (n === 18) {
        var cb = F.combos[opt.loops.slice().sort().join("|")];
        v = cb && cb[tee] && cb[tee]["18"];
        return v ? { slope: v[0], sss: v[1], half: false } : null;
      }
      var sg = F.single[opt.loops[0]];
      v = sg && F.combos[sg[0]][tee] && F.combos[sg[0]][tee][sg[1]];
      return v ? { slope: v[0], sss: v[1], half: false } : null;
    }
    var r = F[tee];
    if (!r) return null;
    if (F.twice) {
      v = r["18"];
      return n === 18 ? { slope: v[0], sss: v[1], half: false } : { slope: v[0], sss: Math.round(v[1] * 5) / 10, half: true };
    }
    v = n === 18 ? r["18"] : r[opt.part === "in" ? "9R" : "9A"];
    return v ? { slope: v[0], sss: v[1], half: false } : null;
  }
  function cardHoles(cid, opt) {
    var c = COURSES[cid];
    return c.loops ? opt.loops.length * 9 : c.holes.length;
  }
  function hcpCalc() {
    var c = COURSES[setup.cid];
    var rc = resolveCourse(setup.cid, setup.opt), n = rc.holes.length;
    var par = rc.holes.reduce(function (s, h) { return s + h.p; }, 0);
    var card = cardRating(setup.cid, setup.opt, setup.tee), rt = null;
    if (card && card.mine) {
      var cn = cardHoles(setup.cid, setup.opt);
      rt = { slope: card.slope, sss: card.sss * n / cn, half: n < cn, mine: true };
    } else {
      rt = officialRating(setup.cid, setup.opt, setup.tee, n);
      if (rt) rt.ffg = true;
      else if (card) { var cn2 = cardHoles(setup.cid, setup.opt); rt = { slope: card.slope, sss: card.sss * n / cn2, half: n < cn2, est: card.est }; }
    }
    var out = { card: rt, idx: profile.index, value: null, par: par, n: n };
    if (!rt) return out;
    out.sss = Math.round(rt.sss * 10) / 10;
    if (profile.index == null || profile.index === "") return out;
    var v = profile.index * (rt.half ? 0.5 : 1) * rt.slope / 113 + (rt.sss - par);
    out.raw = v;
    out.value = Math.max(0, Math.round(v));
    return out;
  }
  function hcpLine() {
    var calc = hcpCalc(), c = COURSES[setup.cid];
    var fix = ' <button class="link-btn" id="hSlope">' + (calc.card ? "Modifier slope / SSS" : "Saisir slope / SSS") + "</button>";
    if (!calc.card) return "Slope et SSS de ce départ inconnus : ils sont imprimés sur la carte de score." + fix;
    var src = calc.card.ffg ? " Valeurs officielles ffgolf" + (calc.n === 9 && !calc.card.half ? " (étalonnage 9 trous)" : "") + "." :
      calc.card.mine ? " Valeurs saisies par toi." : calc.card.est ? " Slope et SSS à vérifier sur la carte de score." : "";
    var vals = "slope " + calc.card.slope + ", SSS " + String(calc.sss).replace(".", ",") + ", par " + calc.par + ".";
    if (calc.value == null) return "Renseigne ton index dans Réglages pour le calcul automatique. " + vals + src + fix;
    var f = "Index " + String(profile.index).replace(".", ",") + (calc.card.half ? " ÷ 2" : "") + " × " + calc.card.slope + "/113 + (" +
      String(calc.sss).replace(".", ",") + " − " + calc.par + ") = " + String(Math.round(calc.raw * 10) / 10).replace(".", ",") + " → " + calc.value;
    return f + "." + src + (setup.hcpTouched ? " Tu l'as ajusté à la main." : "") + fix;
  }
  function slopeSheet() {
    var c = COURSES[setup.cid], key = slopeKey(setup.cid, setup.opt, setup.tee), card = cardRating(setup.cid, setup.opt, setup.tee);
    var cn = cardHoles(setup.cid, setup.opt), t = teeOf(c, setup.tee);
    var what = (c.loops ? setup.opt.loops.map(function (l) { return c.loops[l].name; }).join(" + ") : c.short) + ", départs " + t.label.toLowerCase();
    openSheet("<h3>Slope et SSS</h3><p>" + esc(what) + ". Recopie les valeurs de la carte de score pour " + cn + " trous (on les appelle aussi « Slope » et « SSS » ou « CR »).</p>" +
      '<div class="row"><div class="field"><label>Slope</label><input class="input" id="slS" inputmode="numeric" placeholder="Ex. 132" value="' + (card ? card.slope : "") + '" /></div>' +
      '<div class="field"><label>SSS</label><input class="input" id="slR" inputmode="decimal" placeholder="Ex. 70,2" value="' + (card ? String(card.sss).replace(".", ",") : "") + '" /></div></div>' +
      '<button class="btn" id="slOk">Enregistrer</button>' + (slopes[key] ? '<button class="btn ghost" id="slDel">Revenir aux valeurs d\'origine</button>' : ""), function () {
      on("slOk", "click", function () {
        var sl = parseInt($("#slS").value, 10), ss = parseFloat($("#slR").value.replace(",", "."));
        if (isNaN(sl) || sl < 55 || sl > 155) { toast("Le slope est entre 55 et 155"); return; }
        var lo = cn === 9 ? 25 : 55, hi = cn === 9 ? 45 : 85;
        if (isNaN(ss) || ss < lo || ss > hi) { toast("SSS pour " + cn + " trous : entre " + lo + " et " + hi); return; }
        slopes[key] = { slope: sl, sss: Math.round(ss * 10) / 10 }; persist("slopes");
        setup.hcpTouched = false; closeSheet(); show(current);
      });
      on("slDel", "click", function () { delete slopes[key]; persist("slopes"); setup.hcpTouched = false; closeSheet(); show(current); });
    });
  }
  VIEWS.newround = function () {
    if (!setup) setup = defaultSetup();
    normalizeSetup();
    var c = COURSES[setup.cid];
    function seg(id, items, val) {
      return '<div class="seg" id="' + id + '">' + items.map(function (it) {
        return '<button data-v="' + it.v + '" class="' + (String(it.v) === String(val) ? "on" : "") + '">' + it.l + "</button>";
      }).join("") + "</div>";
    }
    var courses = COURSE_IDS.map(function (id) {
      var cc = COURSES[id];
      var placed = allKeys(id).filter(function (k) { return holeGeo(id, k).c; }).length;
      var info = (cc.loops ? "3 boucles de 9 trous" : cc.holes.length + " trous") + (placed ? " · carte GPS" : "");
      return '<button class="list-btn ' + (id === setup.cid ? "on" : "") + '" data-c="' + esc(id) + '"><span class="ic">' + ic("flag") + '</span><span><span class="t">' + esc(cc.short) +
        '</span><span class="s">' + esc(info) + "</span></span>" + (id === setup.cid ? '<span class="go" style="color:var(--primary)">' + ic("check") + "</span>" : "") + "</button>";
    }).join("");
    var opts = "";
    if (c.loops) {
      var ids = Object.keys(c.loops);
      opts += '<div class="field"><label>' + (setup.n === 9 ? "Boucle" : "Aller") + '</label><div class="chips" id="nLoop0">' + ids.map(function (l) {
        return '<button class="chip ' + (setup.opt.loops[0] === l ? "on" : "") + '" data-v="' + l + '">' + esc(c.loops[l].name) + "</button>";
      }).join("") + "</div></div>";
      if (setup.n === 18) opts += '<div class="field"><label>Retour</label><div class="chips" id="nLoop1">' + ids.filter(function (l) { return l !== setup.opt.loops[0]; }).map(function (l) {
        return '<button class="chip ' + (setup.opt.loops[1] === l ? "on" : "") + '" data-v="' + l + '">' + esc(c.loops[l].name) + "</button>";
      }).join("") + "</div></div>";
    } else if (c.holes.length === 18 && setup.n === 9) {
      opts += '<div class="field"><label>Quels 9 trous ?</label>' + seg("nPart", [{ v: "out", l: "Aller (1-9)" }, { v: "in", l: "Retour (10-18)" }], setup.opt.part) + "</div>";
    }
    if (c.tees.length > 1) opts += '<div class="field"><label>Départs</label><div class="chips" id="nTee">' + c.tees.map(function (t) {
      return '<button class="chip ' + (t.id === setup.tee ? "on" : "") + '" data-v="' + t.id + '">' + esc(t.label) + "</button>";
    }).join("") + "</div></div>";
    page(topbar("Nouvelle partie") +
      '<div class="card"><div class="field"><label>Type de partie</label>' + seg("nType", [{ v: "entrainement", l: "Entraînement" }, { v: "competition", l: "Compétition" }], setup.type) + "</div>" +
      '<div class="field"><label>Formule</label>' + seg("nFormat", [{ v: "stroke", l: "Stroke play" }, { v: "stableford", l: "Stableford" }], setup.format) + "</div>" +
      '<div class="field" style="margin-bottom:0"><label>Nombre de trous</label>' + seg("nHoles", [{ v: 9, l: "9 trous" }, { v: 18, l: "18 trous" }], setup.n) + "</div></div>" +
      '<h2 style="font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:20px 4px 12px">Parcours</h2>' + courses +
      '<button class="btn line" data-go="carnet" style="margin-bottom:14px">' + ic("plus") + "Ajouter un parcours</button>" +
      '<div class="card">' + opts + '<div class="line-row" style="padding-top:0"><div><div class="t">Handicap de jeu</div><div class="s">' + hcpLine() +
      '</div></div><div class="stepper"><button id="hM">−</button><span class="v num" id="hV">' + setup.hcp + '</span><button id="hP">+</button></div></div></div>' +
      '<button class="btn gold" id="nStart">' + ic("flag") + "Démarrer la partie</button>");
    function bindSeg(id, key, num) {
      $$("#" + id + " button").forEach(function (b) {
        b.addEventListener("click", function () {
          var v = b.getAttribute("data-v");
          setup[key] = num ? +v : v;
          if (key === "n") setup.hcpTouched = false;
          show(current);
        });
      });
    }
    bindSeg("nType", "type"); bindSeg("nFormat", "format"); bindSeg("nHoles", "n", true);
    $$("[data-c]").forEach(function (b) {
      b.addEventListener("click", function () { setup.cid = b.getAttribute("data-c"); setup.opt = null; setup.tee = null; setup.hcpTouched = false; show(current); });
    });
    $$("#nLoop0 .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-v");
        if (setup.opt.loops[1] === v) setup.opt.loops[1] = setup.opt.loops[0];
        setup.opt.loops[0] = v; setup.hcpTouched = false; show(current);
      });
    });
    $$("#nLoop1 .chip").forEach(function (b) { b.addEventListener("click", function () { setup.opt.loops[1] = b.getAttribute("data-v"); setup.hcpTouched = false; show(current); }); });
    $$("#nPart button").forEach(function (b) { b.addEventListener("click", function () { setup.opt.part = b.getAttribute("data-v"); setup.hcpTouched = false; show(current); }); });
    $$("#nTee .chip").forEach(function (b) { b.addEventListener("click", function () { setup.tee = b.getAttribute("data-v"); setup.hcpTouched = false; show(current); }); });
    on("hSlope", "click", slopeSheet);
    on("hM", "click", function () { setup.hcp = Math.max(0, setup.hcp - 1); setup.hcpTouched = true; $("#hV").textContent = setup.hcp; });
    on("hP", "click", function () { setup.hcp = Math.min(54, setup.hcp + 1); setup.hcpTouched = true; $("#hV").textContent = setup.hcp; });
    on("nStart", "click", function () {
      var startIt = function () {
        var rc = resolveCourse(setup.cid, setup.opt);
        round = {
          date: new Date().toISOString(), holeIndex: 0, type: setup.type, format: setup.format,
          course: { id: setup.cid, tee: setup.tee, hcp: setup.hcp, opt: clone(setup.opt) },
          holes: rc.holes.map(function (h) { return { par: h.p, score: h.p, fairway: h.p === 3 ? "na" : null, gir: null, putts: 2, upDown: null }; }),
          shots: []
        };
        persist("round");
        go("play", { tab: "map" }, true);
      };
      if (round) confirmSheet("Remplacer la partie en cours ?", "Elle n'a pas été enregistrée.", "Démarrer quand même", startIt, true);
      else startIt();
    });
  };

  // =====================================================================
  // Partie en cours
  // =====================================================================
  var map = null, layers = null, target = null, editMode = false, editPoint = "tee", lastFitKey = "", wakeLock = null, isFull = false, bubble = null;
  // Retour sur l'appli (écran rallumé) : on reprend l'écran allumé et on recale la carte
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "visible" || !round || !map) return;
    if ("wakeLock" in navigator && !wakeLock) navigator.wakeLock.request("screen").then(function (w) { wakeLock = w; w.addEventListener("release", function () { wakeLock = null; }); }).catch(function () {});
    setTimeout(function () { if (map) map.invalidateSize(); }, 150);
  });
  var POINTS = [
    { k: "tee", label: "Départ", color: "#f4f1e4", text: "#1c2318", short: "D" },
    { k: "f", label: "Avant green", color: "#35b872", text: "#fff", short: "A" },
    { k: "c", label: "Centre green", color: "#d0452e", text: "#fff", short: "C" },
    { k: "b", label: "Fond green", color: "#1f5d8c", text: "#fff", short: "F" }
  ];

  function strokesFor(si, hcp, n) {
    n = n || 18;
    if (!si) return Math.floor(hcp / n);
    return Math.floor(hcp / n) + (si <= hcp % n ? 1 : 0);
  }
  function holePoints(idx) {
    var c = roundCourse();
    if (!c) return null;
    var h = round.holes[idx];
    return Math.max(0, h.par + strokesFor(c.holes[idx].i, round.course.hcp, round.holes.length) + 2 - h.score);
  }
  function totals(r) {
    var o = { score: 0, par: 0, fwHit: 0, fwCount: 0, girHit: 0, girCount: 0, putts: 0, udHit: 0, udCount: 0, pen: 0 };
    r.holes.forEach(function (h) {
      o.score += h.score; o.par += h.par; o.putts += h.putts; o.pen += h.pen || 0;
      if (h.fairway === "oui" || h.fairway === "non") { o.fwCount++; if (h.fairway === "oui") o.fwHit++; }
      if (h.gir === "oui" || h.gir === "non") { o.girCount++; if (h.gir === "oui") o.girHit++; }
      if (h.upDown === "oui" || h.upDown === "non") { o.udCount++; if (h.upDown === "oui") o.udHit++; }
    });
    return o;
  }
  function totalPoints(all) { var s = 0, n = all ? round.holes.length : round.holeIndex + 1; for (var k = 0; k < n; k++) s += holePoints(k); return s; }
  function playedTotals() {
    // score « vs par » sur les trous déjà joués (jusqu'au trou en cours inclus)
    var s = 0, p = 0;
    for (var k = 0; k <= round.holeIndex; k++) { s += round.holes[k].score; p += round.holes[k].par; }
    return { s: s, p: p };
  }

  VIEWS.play = function (prm) {
    if (!round || !roundCourse()) { go("newround", {}, true); return; }
    var tab = prm.tab || "map";
    page('<div class="play-head"><button class="icon-btn" id="pHome" aria-label="Accueil">' + ic("back") + '</button><div class="hole-badge num" id="pNum"></div>' +
      '<div class="play-info"><div class="a" id="pA"></div><div class="b" id="pB"></div></div>' +
      '<div class="play-tabs" id="pTabs"><button data-t="map" aria-label="GPS">' + ic("map") + '</button><button data-t="score" aria-label="Score du trou">' + ic("edit") + '</button><button data-t="card" aria-label="Carte de score">' + ic("list") + "</button></div>" +
      '<button class="icon-btn stop-btn" id="pStop" aria-label="Arrêter la partie">' + ic("close") + "</button></div>" +
      '<div id="pBody"></div>' +
      '<div class="play-bar"><div class="inner"><button id="pPrev">' + ic("back") + 'Trou</button><button class="main" id="pNext">Trou suivant' + ic("next") + "</button></div></div>", "has-bar play-v");
    document.body.classList.toggle("pm", tab === "map");
    $$("#pTabs button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-t") === tab);
      b.addEventListener("click", function () { go("play", { tab: b.getAttribute("data-t") }, true); });
    });
    on("pHome", "click", function () { go("home", {}, false); });
    on("pStop", "click", stopSheet);
    on("pPrev", "click", function () { moveHole(-1); });
    on("pNext", "click", nextHole);
    renderPlayHead();
    // GPS actif sur tout l'écran de jeu : distance marchée, arrivée sur le green
    startWatch();
    gpsListeners = [function () {
      trackWalk();
      checkGreen();
      if ((current.params.tab || "map") === "map") renderMapContent(false);
    }];
    if ("wakeLock" in navigator) navigator.wakeLock.request("screen").then(function (w) { wakeLock = w; w.addEventListener("release", function () { wakeLock = null; }); }).catch(function () {});
    if (tab === "map") renderMapTab();
    else if (tab === "score") renderScoreTab();
    else renderCardTab();
    leaveHook = function () {
      stopWatch();
      stopCompass();
      setFull(false, true);
      gpsListeners = [];
      if (wakeLock) { try { wakeLock.release(); } catch (e) {} wakeLock = null; }
      if (map) { map.remove(); map = null; }
      document.body.classList.remove("pm");
      bubble = null;
    };
  };
  function nextHole() {
    if (!curHole().done) { openValidation(); return; }
    afterHole();
  }
  function afterHole() {
    var idx = round.holeIndex, n = round.holes.length;
    if (idx >= n - 1) { finishSheet(); return; }
    if (n === 18 && idx === 8 && !round.midShown) {
      round.midShown = true;
      moveHole(1);
      midRecap();
      return;
    }
    moveHole(1);
  }
  function moveHole(d) {
    var n = round.holeIndex + d;
    if (n < 0 || n >= round.holes.length) return;
    closeOpenShot("keep");
    round.holeIndex = n;
    target = null;
    persist("round");
    renderPlayHead();
    var tab = current.params.tab || "map";
    if (tab === "map") renderMapContent(true);
    else if (tab === "score") renderScoreTab();
    else renderCardTab();
    window.scrollTo(0, 0);
  }
  function renderPlayHead() {
    var c = roundCourse();
    var hd = c.holes[round.holeIndex];
    var h = curHole();
    $("#pNum").textContent = round.holeIndex + 1;
    var len = hd[round.course.tee];
    $("#pA").textContent = "Par " + h.par + (len ? " · " + len + " m" : "");
    var pt = playedTotals();
    var extra = round.format === "stableford" ? totalPoints() + " pts" : signed(pt.s - pt.p);
    $("#pB").textContent = (hd.i ? "Idx " + hd.i + " · " : "") + extra + " · " + c.short + (hd.loopName ? " · " + hd.loopName : "");
    $("#pPrev").disabled = round.holeIndex === 0;
    $("#pNext").innerHTML = !h.done ? ic("edit") + "Valider le trou" : round.holeIndex >= round.holes.length - 1 ? ic("check") + "Terminer" : "Trou suivant" + ic("next");
  }

  // ---------- Distance marchée, chrono, arrivée sur le green ----------
  function trackWalk() {
    if (!round || !me || !round.t0 || me.acc > 25) return;
    var p = me.pos, lp = round.wk;
    if (!lp) { round.wk = { p: r6(p), t: me.t }; persist("round"); return; }
    var d = distM(lp.p, p);
    if (d < 10) return;
    var dt = Math.max(1, (me.t - lp.t) / 1000);
    if (d / dt <= 3.5 && d < 1500) round.walk = (round.walk || 0) + d;
    round.wk = { p: r6(p), t: me.t };
    persist("round");
  }
  function onGreen(g) {
    if (!me || !g.c || me.acc > 25) return false;
    var r = g.f && g.b ? Math.max(12, distM(g.f, g.b) / 2 + 5) : 16;
    if (g.est) r += 6;
    return distM(me.pos, g.c) <= r;
  }
  var greenSeen = {};
  function checkGreen() {
    if (!round) return;
    var idx = round.holeIndex, h = curHole();
    var on_ = onGreen(holeGeo(round.course.id, curKey()));
    if (!on_ || h.done || greenSeen[round.date + ":" + idx]) return;
    greenSeen[round.date + ":" + idx] = true;
    var s = closeOpenShot(true);
    if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
    toast(s && s.d ? "Sur le green · " + (clubById(s.club) || {}).name + " : " + s.d + " m" : "Sur le green : touche le crayon pour valider le trou");
  }
  function holeShots(idx) { return (round.shots || []).filter(function (s) { return s.hole === idx; }); }
  function fmtDur(ms) {
    var m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60);
    return h ? h + " h " + ("0" + (m % 60)).slice(-2) : m + " min";
  }

  // ---------- Validation du trou (façon montre) ----------
  function openValidation() {
    var idx = round.holeIndex, h = curHole();
    var shots = holeShots(idx).length;
    var v = {
      score: h.done ? h.score : (shots ? shots + 2 : h.score),
      putts: h.done ? h.putts : null,
      pen: h.done ? (h.pen || 0) : 0,
      fw: h.fwDir || (h.fairway === "oui" ? "hit" : null)
    };
    var steps = ["score", "putts", "pen"];
    if (h.par > 3) steps.push("fw");
    var k = 0;
    function defPutts() {
      if (v.putts != null) return;
      v.putts = shots ? Math.max(0, v.score - shots) : Math.min(2, Math.max(0, v.score - 1));
      v.putts = Math.min(v.putts, v.score);
    }
    function scoreName(d) { return d <= -3 ? "Albatros" : d === -2 ? "Eagle" : d === -1 ? "Birdie" : d === 0 ? "Par" : d === 1 ? "Bogey" : d === 2 ? "Double bogey" : "+" + d; }
    function render() {
      var st = steps[k], body, lbl = "", q;
      if (st === "score") { q = "Combien de coups sur ce trou ?"; lbl = scoreName(v.score - h.par); body = v.score; }
      if (st === "putts") { defPutts(); q = "Combien de putts ?"; lbl = (v.score - v.putts) + " coup" + (v.score - v.putts > 1 ? "s" : "") + " pour toucher le green"; body = v.putts; }
      if (st === "fw") q = "Fairway au départ ?";
      if (st === "pen") { q = "Des pénalités ?"; lbl = v.pen ? "Comptées dans ton score de " + v.score : "Aucune pénalité"; body = v.pen; }
      var dots = '<div class="wz-dots">' + steps.map(function (s, i) { return '<span class="' + (i <= k ? "on" : "") + '"></span>'; }).join("") + "</div>";
      var head = "<h3>Trou " + (idx + 1) + " · par " + h.par + "</h3>" + dots + '<p class="wz-q">' + q + "</p>";
      var html;
      if (st === "fw") {
        html = head + '<div class="fw-pick">' +
          '<button data-v="left" class="' + (v.fw === "left" ? "on" : "") + '"><span class="ar">←</span>Gauche</button>' +
          '<button data-v="hit" class="hit ' + (v.fw === "hit" ? "on" : "") + '"><span class="ar">' + ic("check") + "</span>Touché</button>" +
          '<button data-v="right" class="' + (v.fw === "right" ? "on" : "") + '"><span class="ar">→</span>Droite</button></div>' +
          '<div class="row" style="margin-top:14px"><button class="btn ghost" id="wzBack">Retour</button><button class="btn ghost" id="wzSkip">Je ne sais plus</button></div>';
      } else {
        var last = k === steps.length - 1;
        html = head + '<div class="score-big"><button id="wzM">−</button><span class="v num">' + body + '</span><button id="wzP">+</button></div>' +
          '<div class="score-lbl">' + esc(lbl) + "</div>" +
          (st === "score" && shots ? '<p class="muted small wz-hint">' + shots + " coup" + (shots > 1 ? "s" : "") + " enregistré" + (shots > 1 ? "s" : "") + " + 2 putts</p>" : "") +
          '<div class="row" style="margin-top:14px">' + (k ? '<button class="btn ghost" id="wzBack">Retour</button>' : "") +
          '<button class="btn" id="wzNext">' + (last ? ic("check") + "Valider" : "Suivant" + ic("next")) + "</button></div>";
      }
      openSheet(html, function () {
        on("wzM", "click", function () { bump(-1); });
        on("wzP", "click", function () { bump(1); });
        on("wzNext", "click", function () { if (k < steps.length - 1) { k++; render(); } else finish(); });
        on("wzBack", "click", function () { k--; render(); });
        on("wzSkip", "click", function () { v.fw = null; finish(); });
        $$(".fw-pick button").forEach(function (b) { b.addEventListener("click", function () { v.fw = b.getAttribute("data-v"); finish(); }); });
      });
    }
    function bump(d) {
      var st = steps[k];
      if (st === "score") { v.score = Math.max(1, Math.min(15, v.score + d)); v.putts = null; v.pen = Math.min(v.pen, v.score - 1); }
      if (st === "putts") v.putts = Math.max(0, Math.min(v.score, v.putts + d));
      if (st === "pen") v.pen = Math.max(0, Math.min(Math.max(0, v.score - v.putts - 1), v.pen + d));
      render();
    }
    function finish() {
      defPutts();
      h.score = v.score; h.putts = v.putts; h.pen = v.pen;
      if (h.par > 3) { h.fwDir = v.fw; h.fairway = v.fw === "hit" ? "oui" : v.fw ? "non" : null; }
      h.gir = v.score - v.putts <= h.par - 2 ? "oui" : "non";
      h.upDown = h.gir === "non" ? (v.score <= h.par ? "oui" : "non") : null;
      h.done = true;
      if (!round.t0) round.t0 = Date.now();
      persist("round");
      closeSheet();
      renderPlayHead();
      afterHole();
    }
    render();
  }
  function midRecap() {
    var hs = round.holes.slice(0, 9), t = totals({ holes: hs });
    var pts = 0; for (var k = 0; k < 9; k++) pts += holePoints(k);
    var time = round.t0 ? fmtDur(Date.now() - round.t0) : "—";
    var km = round.walk ? (round.walk / 1000).toFixed(1).replace(".", ",") : "—";
    openSheet("<h3>Mi-parcours</h3><p>Les 9 premiers trous, pour te situer dans ton plan de jeu.</p>" +
      '<div class="stat-grid">' +
      stat(t.score, "Score", "(" + signed(t.score - t.par) + ")") +
      (round.format === "stableford" ? stat(pts, "Points stableford") : stat(t.putts, "Putts")) +
      stat(t.girHit + "/" + hs.length, "Greens en régul.") +
      stat(t.fwCount ? t.fwHit + "/" + t.fwCount : "—", "Fairways touchés") +
      (round.format === "stableford" ? stat(t.putts, "Putts") : stat(r1(t.putts / 9).toString().replace(".", ","), "Putts par trou")) +
      stat(t.pen, "Pénalités") +
      stat(time, "Temps de jeu") +
      stat(km, "Distance", round.walk ? "km" : "") +
      "</div>" +
      '<button class="btn" id="mrGo" style="margin-top:14px">' + ic("flag") + "Reprendre le parcours</button>", function () {
      on("mrGo", "click", closeSheet);
    });
  }

  // ---------- Onglet carte ----------
  function renderMapTab() {
    bubble = null;
    $("#pBody").innerHTML =
      '<div class="map-wrap" id="mapWrap"><div id="map"></div>' +
      '<div class="ov-top"><div class="ov-d"><div class="c num"><span id="dC">—</span><small>m</small></div><span class="lbl">centre</span>' +
      '<div class="fb"><span>Fond <b class="num" id="dB">—</b></span><span>Avant <b class="num" id="dF">—</b></span></div></div>' +
      '<div class="ov-sub"><span id="caddie"></span><span class="haz" id="haz"></span></div></div>' +
      '<div class="ov-badges" id="ovBadges"></div><div class="ov-bubble" id="ovBubble"></div>' +
      '<div class="fs-top" id="fsTop"></div>' +
      '<div class="map-tools"><button class="map-tool" id="mFull" aria-label="Plein écran">' + ic("expand") + '</button><button class="map-tool" id="mCompass" aria-label="Boussole">' + ic("compass") + "</button>" +
      '<button class="map-tool" id="mRecenter" aria-label="Recentrer">' + ic("locate") + '</button><button class="map-tool" id="mEdit" aria-label="Placer les points">' + ic("pin") + "</button>" +
      '<button class="map-tool" id="mClear" aria-label="Effacer la cible">' + ic("target") + "</button></div>" +
      '<button class="fs-exit" id="fsExit">' + ic("shrink") + "Quitter</button>" +
      '<div class="fs-bottom" id="fsBottom"></div></div>' +
      '<div id="shotZone"></div>' +
      '<div id="editZone"></div>';
    if (typeof L !== "undefined") {
      var canRotate = !!L.Map.prototype.setBearing;
      map = L.map("map", { zoomControl: false, attributionControl: true, maxZoom: 20, doubleClickZoom: false,
        rotate: canRotate, bearing: 0, touchRotate: false, shiftKeyRotate: false, rotateControl: false, compassBearing: false });
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 20, maxNativeZoom: 19, attribution: "© Esri · © OpenStreetMap"
      }).addTo(map);
      map.attributionControl.setPrefix(false);
      layers = L.layerGroup().addTo(map);
      map.on("click", onMapClick);
      map.on("dblclick", function () { if (editMode) return; clearTimeout(tapTimer); tapTimer = null; setFull(!isFull); });
      var cc = roundCourse();
      map.setView(cc.center || [46.6, 2.4], cc.center ? 15 : 6);
    } else {
      $("#map").innerHTML = '<div class="empty" style="color:#fff">Carte indisponible sans connexion au premier lancement. Les distances restent affichées.</div>';
    }
    on("mFull", "click", function () { setFull(true); });
    on("fsExit", "click", function () { setFull(false); });
    on("mCompass", "click", toggleCompass);
    on("mRecenter", "click", function () { fitHole(holeGeo(round.course.id, curKey())); });
    on("mClear", "click", function () { target = null; renderMapContent(false); });
    on("mEdit", "click", function () {
      editMode = true; target = null; bubble = null;
      if (isFull) setFull(false);
      var g = holeGeo(round.course.id, curKey());
      editPoint = !g.tee ? "tee" : (!g.c ? "c" : "f");
      renderMapContent(false);
    });
    lastFitKey = "";
    renderMapContent(true);
  }
  function setFull(v, silent) {
    isFull = v;
    document.body.classList.toggle("map-fs", v);
    if (silent || !map) return;
    renderMapContent(false);
    setTimeout(function () { if (map) { map.invalidateSize(); fitHole(holeGeo(round.course.id, curKey())); } }, 60);
  }
  function origin(g) {
    var ref = g.c || g.tee;
    if (me && ref && distM(me.pos, ref) < 1000) return { pos: me.pos, kind: "me" };
    if (g.tee) return { pos: g.tee, kind: "tee" };
    return null;
  }
  // point de départ de la mesure vers la cible : ta position dès que le GPS te situe sur le parcours
  function targetFrom(g) {
    var ref = g.c || g.tee;
    if (me && (!ref || distM(me.pos, ref) < 3000)) return { pos: me.pos, kind: "me" };
    return origin(g);
  }
  function renderMapContent(refit) {
    if (!$("#dC")) return;
    var c = roundCourse(), cid = round.course.id, key = curKey();
    var g = holeGeo(cid, key), o = origin(g);
    var dC = o && g.c ? distM(o.pos, g.c) : null, dF = o && g.f ? distM(o.pos, g.f) : null, dB = o && g.b ? distM(o.pos, g.b) : null;
    var ap = g.est ? "≈" : "";
    var tC = dC == null ? "—" : Math.round(dC), tF = dF == null ? "—" : ap + Math.round(dF), tB = dB == null ? "—" : ap + Math.round(dB);
    $("#dC").textContent = tC;
    $("#dF").textContent = tF;
    $("#dB").textContent = tB;
    document.body.classList.toggle("pm", !editMode);
    // Précision du GPS et alertes : petites icônes sur la carte, détail dans une bulle
    var gpsCls = gpsError === "refus" || !me ? "bad" : me.acc <= 15 ? "ok" : "warn";
    var gpsTxt = gpsError === "refus" ? "Localisation refusée : autorise la position pour l'appli dans les réglages du téléphone." :
      !me ? "Recherche du GPS…" : "GPS ± " + Math.round(me.acc) + " m" + (me.acc > 15 ? " : précision moyenne, les distances peuvent varier." : ".");
    if (o) gpsTxt += "<br>Distances mesurées " + (o.kind === "me" ? "depuis ta position." : "depuis le départ.");
    var alerts = [];
    if (gpsError === "refus") alerts.push("Localisation refusée : les distances partent du départ.");
    if (!g.c) alerts.push("Le green de ce trou n'est pas encore placé. Touche le bouton " + ic("pin") + " sur la carte pour placer les points.");
    if (bubble === "alert" && !alerts.length) bubble = null;
    $("#ovBadges").innerHTML = editMode ? "" : '<button class="ov-badge gps ' + gpsCls + (bubble === "gps" ? " on" : "") + '" id="bGps" aria-label="Précision du GPS">' + ic("sat") + "<i></i></button>" +
      (alerts.length ? '<button class="ov-badge alert' + (bubble === "alert" ? " on" : "") + '" id="bAlert" aria-label="Alertes">' + ic("alert") + "</button>" : "");
    var bb = $("#ovBubble");
    bb.innerHTML = editMode || !bubble ? "" : (bubble === "gps" ? gpsTxt : alerts.join("<hr>"));
    bb.classList.toggle("on", !!bb.innerHTML);
    on("bGps", "click", function () { bubble = bubble === "gps" ? null : "gps"; renderMapContent(false); });
    on("bAlert", "click", function () { bubble = bubble === "alert" ? null : "alert"; renderMapContent(false); });
    bb.onclick = function () { bubble = null; renderMapContent(false); };
    $("#mClear").style.display = target && !editMode ? "" : "none";
    // Caddie
    var tf = targetFrom(g);
    var sug = suggestClub(target && tf ? distM(tf.pos, target) : dC);
    $("#caddie").innerHTML = sug && !editMode ? '<span class="chip-ov cad">' + ic("club") + "<b>" + esc(sug.c.name) + "</b>" + sug.d + " m" + (target ? " (cible)" : "") + "</span>" : "";
    renderHazards(holeHazards(cid, key), o, g);
    // Plein écran : distances en haut, actions en bas
    var green = onGreen(g) && !curHole().done;
    $("#fsTop").innerHTML = '<div class="fs-hole"><b class="num">' + (round.holeIndex + 1) + "</b><span>Par " + curHole().par + "</span></div>" +
      '<div class="fs-d"><div class="c num">' + tC + "<small>m</small></div><div class=\"fb\"><span>F <b class=\"num\">" + tB + "</b></span><span>A <b class=\"num\">" + tF + "</b></span></div></div>";
    $("#fsBottom").innerHTML = editMode ? "" : (green ? '<button class="btn gold" id="fsVal">' + ic("edit") + "Valider le trou</button>" :
      '<button class="btn" id="fsShot">' + ic("swing") + "Je tape d'ici</button>");
    on("fsShot", "click", shotHere);
    on("fsVal", "click", openValidation);
    $("#mCompass").classList.toggle("on", compassOn);
    renderShotZone(green);
    renderEditZone();
    if (!map) return;
    drawLayers(g, o, cid, key);
    var fk = cid + ":" + key;
    var didFit = refit || fk !== lastFitKey;
    map.invalidateSize();
    if (didFit) { fitHole(g); lastFitKey = fk; }
    setTimeout(function () { if (map) { map.invalidateSize(); if (didFit && lastFitKey === fk) fitHole(holeGeo(cid, curKey())); } }, 90);
  }
  var HZ_IC = {
    s: '<svg class="hz-ic" viewBox="0 0 30 20" aria-hidden="true"><path d="M2 16C3.6 9.4 8.6 5 15 5s11.4 4.4 13 11c-3.4 2.7-22.6 2.7-26 0z" fill="#e6c77f" stroke="#b48a33" stroke-width="1.3"/>' +
      '<circle cx="9.5" cy="12.5" r="1.1" fill="#b48a33"/><circle cx="15" cy="9.6" r="1.1" fill="#b48a33"/><circle cx="20" cy="13" r="1.1" fill="#b48a33"/><circle cx="14" cy="14.6" r="1" fill="#b48a33"/></svg>',
    w: '<svg class="hz-ic" viewBox="0 0 30 20" aria-hidden="true"><path d="M3 10.5C3 6 8.4 3 15 3s12 3 12 7.5S21.6 18 15 18 3 15 3 10.5z" fill="#3d8bd9"/>' +
      '<path d="M8 9.6c1.7-1.3 3.4-1.3 5.1 0s3.4 1.3 5.1 0 3.4-1.3 4.6 0" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M10 13.6c1.5-1.1 3-1.1 4.5 0s3 1.1 4.5 0" fill="none" stroke="#cfe4f7" stroke-width="1.4" stroke-linecap="round"/></svg>'
  };
  function renderHazards(hz, o, g) {
    var box = $("#haz");
    box.innerHTML = "";
    if (!hz.length || !o || !g.c || editMode) return;
    var dir = toXY(o.pos, g.c), len = Math.hypot(dir[0], dir[1]);
    if (!len) return;
    var u = [dir[0] / len, dir[1] / len];
    var rows = hz.filter(function (z) { return z.f && z.b; }).map(function (z) {
      var vb = toXY(o.pos, z.b);
      return { z: z, ahead: vb[0] * u[0] + vb[1] * u[1], df: distM(o.pos, z.f), db: distM(o.pos, z.b) };
    }).filter(function (r) { return r.ahead > 0; }).sort(function (a, b) { return a.df - b.df; }).slice(0, 4);
    box.innerHTML = rows.slice(0, 3).map(function (r) {
      return '<span class="chip-ov" title="' + (r.z.t === "w" ? "Eau" : "Bunker") + (r.z.s ? " " + esc(r.z.s) : "") + ' : pour l\'atteindre / pour le passer">' + (r.z.t === "w" ? HZ_IC.w : HZ_IC.s) +
        '<span class="num">' + Math.round(r.df) + "<small>/</small>" + Math.round(r.db) + "</span></span>";
    }).join("");
  }
  function drawLayers(g, o, cid, key) {
    layers.clearLayers();
    holeHazards(cid, key).forEach(function (z) {
      if (!z.p || z.p.length < 3) return;
      var col = z.t === "w" ? "#3d8bd9" : "#e3c27a";
      L.polygon(z.p, { color: col, weight: 1.5, opacity: 0.95, fillColor: col, fillOpacity: 0.18, interactive: false }).addTo(layers);
    });
    // coups joués sur ce trou
    holeShots(round.holeIndex).forEach(function (s) {
      if (s.end) L.polyline([s.pos, s.end], { color: "#f2b134", weight: 3, opacity: 0.9, interactive: false }).addTo(layers);
      L.circleMarker(s.pos, { radius: 5, color: "#fff", weight: 2, fillColor: "#f2b134", fillOpacity: 1, interactive: false }).addTo(layers);
    });
    var tf = targetFrom(g);
    if (!editMode && g.c && (o || (target && tf))) {
      var line = target && tf ? [tf.pos, target, g.c] : [o.pos, g.c];
      L.polyline(line, { color: "#fff", weight: 2.5, opacity: 0.9, dashArray: "6 6", interactive: false }).addTo(layers);
    }
    if (target && tf && !editMode) {
      var html = Math.round(distM(tf.pos, target)) + " m <small>" + (tf.kind === "me" ? "depuis toi" : "depuis le départ") + "</small>";
      if (g.c) html += "<br><small>reste " + Math.round(distM(target, g.c)) + " m au centre</small>";
      L.circleMarker(target, { radius: 7, color: "#fff", weight: 3, fillColor: "#f2b134", fillOpacity: 1, interactive: false }).addTo(layers)
        .bindTooltip(html, { permanent: true, direction: "top", offset: [0, -8], className: "dist-tip" });
    }
    POINTS.forEach(function (p) {
      if (!g[p.k]) return;
      if (!editMode) {
        if (p.k === "c") L.circleMarker(g.c, { radius: 8, color: "#fff", weight: 3, fillColor: "#d0452e", fillOpacity: 1, interactive: false }).addTo(layers);
        else if (p.k === "tee") L.circleMarker(g.tee, { radius: 6, color: "#1c2318", weight: 2, fillColor: "#f4f1e4", fillOpacity: 1, interactive: false }).addTo(layers);
        else L.circleMarker(g[p.k], { radius: 4, color: "#fff", weight: 1.5, fillColor: p.color, fillOpacity: 1, interactive: false }).addTo(layers);
        return;
      }
      var mk = L.marker(g[p.k], { icon: L.divIcon({ className: "pt-label", html: p.short, iconSize: [28, 28] }), draggable: true }).addTo(layers);
      setTimeout(function () { var el = mk.getElement(); if (el) { el.style.background = p.color; el.style.color = p.text; } }, 0);
      mk.on("dragend", function () { var ll = mk.getLatLng(); setGeoPoint(p.k, [ll.lat, ll.lng]); });
    });
    if (me) {
      L.circle(me.pos, { radius: me.acc, color: "#2f7cf6", weight: 1, fillOpacity: 0.12, interactive: false }).addTo(layers);
      L.marker(me.pos, { icon: L.divIcon({ className: "me-dot", iconSize: [18, 18] }), interactive: false }).addTo(layers);
    }
  }
  // cap (en degrés depuis le nord, sens horaire) pour aller de a vers b
  function headingTo(a, b) { var v = toXY(a, b); return (Math.atan2(v[0], v[1]) * 180 / Math.PI + 360) % 360; }
  function fitHole(g) {
    if (!map) return;
    var from = me && g.c && distM(me.pos, g.c) < 1000 && !onGreen(g) ? me.pos : g.tee;
    var to = g.b || g.c;
    if (from && to && g.c && map.setBearing) {
      // trou vers le haut : départ (ou ta position) en bas, green en haut
      if (!compassOn) map.setBearing(-headingTo(from, g.c));
      var L_ = Math.max(60, distM(from, to));
      var sz = map.getSize(), h = Math.max(150, sz.y - (isFull ? 230 : editMode ? 50 : 150));
      var mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
      var z = Math.log(156543.03 * Math.cos(mid[0] * Math.PI / 180) * h / (L_ * 1.12)) / Math.LN2;
      z = Math.max(14, Math.min(19, Math.floor(z * 4) / 4));
      if (isFull || !editMode) {
        // laisse la place au bandeau des distances en haut
        var shift = (isFull ? 90 : 55) * 156543.03 * Math.cos(mid[0] * Math.PI / 180) / Math.pow(2, z);
        var u = toXY(from, to), n = Math.hypot(u[0], u[1]) || 1;
        mid = fromXY(mid, [u[0] / n * shift, u[1] / n * shift]);
      }
      map.setView(mid, z, { animate: false });
      return;
    }
    var pts = [];
    if (g.tee) pts.push(g.tee);
    if (g.c) pts.push(g.c);
    if (g.b) pts.push(g.b);
    if (me && g.c && distM(me.pos, g.c) < 1000) pts.push(me.pos);
    if (pts.length >= 2) map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 19 });
    else if (pts.length === 1) map.setView(pts[0], 17);
    else {
      var c = roundCourse(), near = null;
      for (var d = 1; d < round.holes.length && !near; d++) {
        var a = holeGeo(round.course.id, curKey((round.holeIndex - d + round.holes.length) % round.holes.length));
        if (a.c) near = a.c;
      }
      var center = near || c.center || (me && me.pos);
      if (center) map.setView(center, 16);
    }
  }
  // ---------- Boussole : la carte suit le téléphone ----------
  var compassOn = false, headS = null, lastBearing = null, lastTurn = 0, compassEvt = null, compassCheck = null;
  function onOrient(e) {
    var hd = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.alpha == null ? null : 360 - e.alpha);
    if (hd == null || (compassEvt === "deviceorientation" && e.webkitCompassHeading == null && !e.absolute)) return;
    var so = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    hd = (hd + so + 360) % 360;
    if (headS == null) headS = hd;
    var diff = ((hd - headS + 540) % 360) - 180;
    headS = (headS + diff * 0.25 + 360) % 360;
    var now = Date.now();
    if (!map || !map.setBearing || now - lastTurn < 80) return;
    if (lastBearing != null && Math.abs(((headS - lastBearing + 540) % 360) - 180) < 1.5) return;
    lastTurn = now; lastBearing = headS;
    map.setBearing(-headS);
  }
  function startCompass() {
    compassEvt = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    headS = null; lastBearing = null;
    window.addEventListener(compassEvt, onOrient);
    compassCheck = setTimeout(function () {
      if (compassOn && headS == null) { toast("Boussole indisponible sur ce téléphone"); toggleCompass(); }
    }, 2500);
  }
  function stopCompass() {
    if (compassEvt) window.removeEventListener(compassEvt, onOrient);
    compassEvt = null; clearTimeout(compassCheck);
  }
  function toggleCompass() {
    if (!map || !map.setBearing) { toast("Rotation de la carte indisponible hors connexion"); return; }
    if (compassOn) {
      compassOn = false; stopCompass();
      toast("Trou vers le haut");
      fitHole(holeGeo(round.course.id, curKey()));
    } else {
      var go_ = function () {
        compassOn = true; startCompass();
        toast("Boussole : la carte suit ton téléphone");
        if (me) map.panTo(me.pos);
      };
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") {
        DeviceOrientationEvent.requestPermission().then(function (r) { if (r === "granted") go_(); else toast("Boussole refusée"); }).catch(function () { toast("Boussole indisponible"); });
      } else go_();
    }
    var b = $("#mCompass"); if (b) b.classList.toggle("on", compassOn);
  }
  var tapTimer = null;
  function onMapClick(e) {
    var p = [e.latlng.lat, e.latlng.lng];
    bubble = null;
    if (editMode) {
      setGeoPoint(editPoint, p);
      var i = POINTS.map(function (x) { return x.k; }).indexOf(editPoint);
      if (i < POINTS.length - 1) editPoint = POINTS[i + 1].k;
      renderMapContent(false);
      return;
    }
    // on attend un peu : un double tap ouvre/ferme le plein écran au lieu de poser une cible
    clearTimeout(tapTimer);
    tapTimer = setTimeout(function () { tapTimer = null; target = p; renderMapContent(false); }, 280);
  }
  function setGeoPoint(k, p) {
    var cid = round.course.id, key = curKey();
    geoOver[cid] = geoOver[cid] || {};
    var o = geoOver[cid][key] = geoOver[cid][key] || {};
    o[k] = p ? r6(p) : null;
    if (k !== "tee") o.est = 0;
    if (p && userCourses[cid] && !userCourses[cid].center) { userCourses[cid].center = r6(p); persist("courses"); }
    persist("geo");
    renderMapContent(false);
  }

  // ---------- Suivi des coups ----------
  function openShot() {
    var s = (round.shots || [])[round.shots.length - 1];
    return s && !s.end && s.hole === round.holeIndex ? s : null;
  }
  function closeOpenShot(withPos) {
    var s = openShot();
    if (!s) return null;
    if (withPos === true && me) {
      s.end = r6(me.pos);
      s.d = Math.round(distM(s.pos, s.end));
      var club = clubById(s.club);
      if (club && !club.putter && s.d >= 15 && s.d <= 400) {
        clubs.shots[s.club] = clubs.shots[s.club] || [];
        clubs.shots[s.club].push({ d: s.d, date: new Date().toISOString() });
        persist("clubs");
      }
    } else if (withPos) {
      // pas de GPS : le coup reste compté, sans distance
      s.end = s.pos; s.d = null;
    } else {
      round.shots.pop();
    }
    persist("round");
    return s;
  }
  function shotHere() {
    if (!me) { toast(gpsError === "refus" ? "Autorise la localisation pour mesurer tes coups" : "GPS pas encore prêt, patiente un instant"); return; }
    if (me.acc > 30) toast("GPS peu précis (± " + Math.round(me.acc) + " m), la distance sera approximative");
    var g = holeGeo(round.course.id, curKey()), o = origin(g), tf = targetFrom(g);
    var dist = target && tf ? distM(tf.pos, target) : (o && g.c ? distM(o.pos, g.c) : null);
    var sug = suggestClub(dist);
    var list = clubs.list.filter(function (cl) { return !cl.putter; });
    if (sug) list = [sug.c].concat(list.filter(function (cl) { return cl.id !== sug.c.id; }));
    openSheet("<h3>Quel club ?</h3><p>" + (dist ? "Il te reste " + Math.round(dist) + " m." : "Choisis le club de ce coup.") + " Un seul toucher suffit.</p>" +
      '<div class="club-pick">' + list.map(function (cl) {
        var cd = clubDistance(cl).d, isSug = sug && sug.c.id === cl.id;
        return '<button data-c="' + esc(cl.id) + '" class="' + (isSug ? "sug" : "") + '">' + esc(cl.name) + "<small>" + (isSug ? "Conseillé" + (cd ? " · " + cd + " m" : "") : cd ? cd + " m" : "&nbsp;") + "</small></button>";
      }).join("") + "</div>", function () {
      $$(".club-pick button").forEach(function (b) {
        b.addEventListener("click", function () {
          var prev = closeOpenShot(true);
          round.shots = round.shots || [];
          round.shots.push({ hole: round.holeIndex, club: b.getAttribute("data-c"), pos: r6(me.pos), t: Date.now() });
          if (!round.t0) round.t0 = Date.now();
          target = null;
          persist("round");
          closeSheet();
          var n = holeShots(round.holeIndex).length;
          toast((prev && prev.d ? (clubById(prev.club) || {}).name + " : " + prev.d + " m · " : "") + "Coup " + n + " enregistré");
          renderMapContent(false);
        });
      });
    });
  }
  function renderShotZone(green) {
    var z = $("#shotZone");
    if (!z) return;
    if (editMode) { z.innerHTML = ""; return; }
    var s = openShot();
    var all = holeShots(round.holeIndex);
    var done = all.filter(function (x) { return x.end && x.d; });
    var info = all.length ? "<b>" + all.length + " coup" + (all.length > 1 ? "s" : "") + "</b>" +
      (done.length ? " · " + done.map(function (x) { return esc((clubById(x.club) || {}).name || "?") + " " + x.d + " m"; }).join(" · ") : "") +
      (s ? " · " + esc((clubById(s.club) || {}).name || "?") + " en cours" : "") : "Avant chaque coup, touche « Je tape d'ici » et choisis ton club.";
    z.innerHTML = '<div class="shot-info">' + info + (s ? ' <button class="link-btn" id="shotUndo">Annuler</button>' : "") + "</div>" +
      '<div class="shot-acts' + (green ? " two" : "") + '">' + (green ? '<button class="btn gold big-act" id="valHere">' + ic("edit") + "Valider</button>" : "") +
      '<button class="btn big-act' + (green ? " ghost" : "") + '" id="shotHere">' + ic("swing") + "Je tape d'ici</button></div>";
    on("shotHere", "click", shotHere);
    on("valHere", "click", openValidation);
    on("shotUndo", "click", function () { closeOpenShot(false); toast("Coup annulé"); renderMapContent(false); });
  }
  function renderEditZone() {
    var z = $("#editZone");
    if (!z) return;
    if (!editMode) { z.innerHTML = ""; return; }
    var g = holeGeo(round.course.id, curKey());
    z.innerHTML = '<div class="card" style="margin-top:10px"><h3>Placer les points · trou ' + (round.holeIndex + 1) + "</h3>" +
      '<p class="muted small" style="margin:0 0 10px;line-height:1.45">Touche la carte pour placer : <b>' + pointDef(editPoint).label.toLowerCase() +
      "</b>. Tu peux faire glisser les repères. Change de trou avec la barre du bas.</p>" +
      '<div class="chips" id="ePts">' + POINTS.map(function (p) { return '<button class="chip ' + (p.k === editPoint ? "on" : "") + '" data-k="' + p.k + '">' + (g[p.k] ? "✓ " : "") + p.label + "</button>"; }).join("") + "</div>" +
      '<div class="row" style="margin-top:12px"><button class="btn ghost sm" id="eHere">' + ic("locate") + 'À ma position</button><button class="btn ghost sm" id="eDel">' + ic("trash") + "Effacer</button></div>" +
      '<div class="row" style="margin-top:10px"><input class="input" id="eQ" placeholder="Aller à un lieu" /><button class="btn ghost sm" id="eGo" style="flex:0 0 auto">Aller</button></div><div id="eRes"></div>' +
      '<button class="btn" id="eDone" style="margin-top:12px">Terminé</button></div>';
    $$("#ePts .chip").forEach(function (b) { b.addEventListener("click", function () { editPoint = b.getAttribute("data-k"); renderMapContent(false); }); });
    on("eHere", "click", function () { if (!me) { toast("Pas encore de position GPS"); return; } setGeoPoint(editPoint, me.pos); });
    on("eDel", "click", function () { setGeoPoint(editPoint, null); });
    on("eDone", "click", function () { editMode = false; renderMapContent(false); });
    on("eGo", "click", function () {
      var q = $("#eQ").value.trim();
      if (!q) return;
      $("#eRes").innerHTML = '<p class="muted small">Recherche…</p>';
      nominatim(q).then(function (res) {
        $("#eRes").innerHTML = res.length ? "" : '<p class="muted small">Aucun lieu trouvé.</p>';
        res.forEach(function (r) {
          var b = document.createElement("button");
          b.className = "result-btn";
          b.textContent = r.display_name.split(",").slice(0, 2).join(",");
          b.addEventListener("click", function () { if (map) map.setView([+r.lat, +r.lon], 17); $("#eRes").innerHTML = ""; });
          $("#eRes").appendChild(b);
        });
      }).catch(function () { $("#eRes").innerHTML = '<p class="muted small">Recherche impossible (pas de réseau ?).</p>'; });
    });
  }
  function pointDef(k) { return POINTS.filter(function (p) { return p.k === k; })[0]; }
  function nominatim(q) {
    return fetch("https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=fr&q=" + encodeURIComponent(q)).then(function (r) { return r.json(); });
  }

  // ---------- Onglet score ----------
  function renderScoreTab() {
    var h = curHole(), c = roundCourse(), idx = round.holeIndex;
    function yn(id, val, opts) {
      return '<div class="seg" id="' + id + '" style="max-width:220px;flex:none;width:100%">' + opts.map(function (o) {
        return '<button data-v="' + o[0] + '" class="' + (val === o[0] ? "on" : "") + '">' + o[1] + "</button>";
      }).join("") + "</div>";
    }
    var diff = h.score - h.par;
    var name = diff <= -2 ? "Eagle" : diff === -1 ? "Birdie" : diff === 0 ? "Par" : diff === 1 ? "Bogey" : diff === 2 ? "Double bogey" : "+" + diff;
    var pts = holePoints(idx);
    var key = curKey();
    $("#pBody").innerHTML =
      '<div class="card"><div class="score-big"><button id="scM">−</button><span class="v num" id="scV">' + h.score + '</span><button id="scP">+</button></div>' +
      '<div class="score-lbl"><b>' + name + "</b>" + (round.format === "stableford" || pts != null ? " · " + pts + " point" + (pts > 1 ? "s" : "") : "") + "</div></div>" +
      '<div class="card">' +
      '<div class="line-row"><span class="t">Par</span>' + yn("sPar", h.par, [[3, "3"], [4, "4"], [5, "5"]]) + "</div>" +
      (h.par > 3 ? '<div class="line-row"><span class="t">Fairway</span>' + yn("sFw", h.fairway, [["oui", "Touché"], ["non", "Raté"]]) + "</div>" : "") +
      '<div class="line-row"><span class="t">Green en régul.</span>' + yn("sGir", h.gir, [["oui", "Oui"], ["non", "Non"]]) + "</div>" +
      '<div class="line-row"><span class="t">Putts</span><div class="stepper"><button id="puM">−</button><span class="v num">' + h.putts + '</span><button id="puP">+</button></div></div>' +
      '<div class="line-row"><span class="t">Pénalités</span><div class="stepper"><button id="peM">−</button><span class="v num">' + (h.pen || 0) + '</span><button id="peP">+</button></div></div>' +
      (h.gir === "non" ? '<div class="line-row"><span class="t">Up &amp; down</span>' + yn("sUd", h.upDown, [["oui", "Réussi"], ["non", "Raté"]]) + "</div>" : "") +
      "</div>" +
      '<div class="card"><h2>Ma note sur ce trou</h2><textarea class="input" id="sNote" placeholder="Danger, club, plan de jeu… Elle reviendra à chaque partie ici.">' +
      esc(getNote(round.course.id, key)) + '</textarea><div class="muted small" style="margin-top:8px">Enregistrée automatiquement dans ton carnet de parcours.</div></div>';
    function setv(k, v) { h[k] = v; h.done = true; if (!round.t0) round.t0 = Date.now(); persist("round"); renderScoreTab(); renderPlayHead(); }
    on("scM", "click", function () { setv("score", Math.max(1, h.score - 1)); });
    on("scP", "click", function () { setv("score", h.score + 1); });
    on("puM", "click", function () { setv("putts", Math.max(0, h.putts - 1)); });
    on("puP", "click", function () { setv("putts", h.putts + 1); });
    on("peM", "click", function () { setv("pen", Math.max(0, (h.pen || 0) - 1)); });
    on("peP", "click", function () { setv("pen", (h.pen || 0) + 1); });
    $$("#sPar button").forEach(function (b) { b.addEventListener("click", function () { var v = +b.getAttribute("data-v"); h.fairway = v === 3 ? "na" : (h.fairway === "na" ? null : h.fairway); setv("par", v); }); });
    [["sFw", "fairway"], ["sGir", "gir"], ["sUd", "upDown"]].forEach(function (x) {
      $$("#" + x[0] + " button").forEach(function (b) { b.addEventListener("click", function () { setv(x[1], b.getAttribute("data-v")); }); });
    });
    on("sNote", "input", function () {
      notes[round.course.id] = notes[round.course.id] || {};
      notes[round.course.id][key] = $("#sNote").value;
      persist("notes");
    });
  }
  function defaultNote(cid, key) {
    var h = rawHole(cid, key);
    if (!h) return "";
    var parts = [];
    if (h.danger) parts.push("Danger : " + h.danger);
    if (h.plan) parts.push("Plan : " + h.plan);
    if (h.club) parts.push("Clubs : " + h.club);
    return parts.join("\n");
  }
  function getNote(cid, key) {
    if (notes[cid] && notes[cid][key] != null) return notes[cid][key];
    return defaultNote(cid, key);
  }

  // ---------- Onglet carte de score ----------
  function renderCardTab() {
    var c = roundCourse(), t = totals({ holes: round.holes.slice(0, round.holeIndex + 1) });
    function block(a, b) {
      var hs = "", ps = "", ss = "", pt = "";
      for (var k = a; k < b; k++) {
        var h = round.holes[k], d = h.score - h.par;
        var cls = (k === round.holeIndex ? "cur " : "") + (d < 0 ? "bird" : d === 1 ? "bog" : d >= 2 ? "dbl" : "");
        hs += "<td>" + (k + 1) + "</td>"; ps += "<td>" + h.par + "</td>";
        ss += '<td class="' + cls + '" data-h="' + k + '">' + (k <= round.holeIndex ? h.score : "·") + "</td>";
        pt += "<td>" + (k <= round.holeIndex ? holePoints(k) : "·") + "</td>";
      }
      return '<div class="card-scroll"><table class="sc num"><tr><th>Trou</th>' + hs + "</tr><tr><th>Par</th>" + ps + "</tr><tr><th>Score</th>" + ss + "</tr>" +
        (round.format === "stableford" ? "<tr><th>Points</th>" + pt + "</tr>" : "") + "</table></div>";
    }
    var n = round.holes.length;
    var pl = playedTotals();
    $("#pBody").innerHTML = '<div class="card">' + block(0, Math.min(9, n)) + (n > 9 ? '<div class="spacer"></div>' + block(9, n) : "") +
      '<div class="muted small" style="margin-top:8px">Touche un score pour aller sur ce trou.</div></div>' +
      '<div class="card"><div class="stat-grid">' +
      stat(pl.s, "Score (" + (round.holeIndex + 1) + " trous)", "(" + signed(pl.s - pl.p) + ")") +
      stat(totalPoints(), "Points stableford") +
      stat(t.putts, "Putts") +
      stat(t.girCount ? Math.round(t.girHit / t.girCount * 100) + "%" : "—", "Greens en régul.") +
      "</div></div>" +
      '<div class="card"><div class="line-row" style="padding-top:0"><span class="t">Type</span><span class="pill ' + (round.type === "competition" ? "gold" : "") + '">' +
      (round.type === "competition" ? "Compétition" : "Entraînement") + '</span></div><div class="line-row"><span class="t">Formule</span><span class="pill">' +
      (round.format === "stableford" ? "Stableford" : "Stroke play") + "</span></div></div>" +
      '<button class="btn gold" id="cFinish">' + ic("check") + "Terminer et enregistrer</button>" +
      '<button class="btn danger" id="cAbandon">Abandonner la partie</button>';
    $$("table.sc td[data-h]").forEach(function (td) {
      td.addEventListener("click", function () { round.holeIndex = +td.getAttribute("data-h"); persist("round"); go("play", { tab: "score" }, true); });
    });
    on("cFinish", "click", finishSheet);
    on("cAbandon", "click", function () {
      confirmSheet("Abandonner la partie ?", "Elle ne sera pas enregistrée dans tes statistiques.", "Abandonner", function () { round = null; persist("round"); go("home", {}, true); }, true);
    });
  }
  function stat(n, l, small) {
    return '<div class="stat"><div class="n num">' + n + (small ? " <small>" + esc(small) + "</small>" : "") + '</div><div class="l">' + esc(l) + "</div></div>";
  }
  function finishSheet() {
    var played = round.holeIndex + 1, n = round.holes.length;
    confirmSheet("Terminer la partie ?", played < n ? "Tu es au trou " + played + " sur " + n + ". Les trous suivants seront comptés au score du par." : "La partie sera enregistrée dans tes statistiques.", "Enregistrer la partie", finishRound);
  }
  function playedCount() { return round.holeIndex + (curHole().done ? 1 : 0); }
  function stopSheet() {
    var n = playedCount(), N = round.holes.length;
    openSheet("<h3>Arrêter la partie ?</h3><p>" + (n ? n + " trou" + (n > 1 ? "s" : "") + " joué" + (n > 1 ? "s" : "") + " sur " + N + ". " +
      "Tu peux garder ce qui est déjà saisi dans tes statistiques, ou tout effacer." : "Aucun trou n'est encore validé.") + "</p>" +
      (n ? '<button class="btn" id="stSave">' + ic("check") + "Enregistrer les " + n + " trou" + (n > 1 ? "s" : "") + " joué" + (n > 1 ? "s" : "") + "</button>" : "") +
      '<button class="btn danger" id="stDel">' + ic("trash") + "Supprimer complètement</button>" +
      '<button class="btn ghost" id="stNo">Continuer à jouer</button>', function () {
      on("stSave", "click", function () { closeSheet(); finishRound(n); });
      on("stDel", "click", function () { deleteRoundSheet(function () { go("home", {}, true); }); });
      on("stNo", "click", closeSheet);
    });
  }
  function finishRound(upTo) {
    closeOpenShot(true);
    var all = upTo == null || upTo >= round.holes.length;
    if (!all) round.holes = round.holes.slice(0, upTo);
    var c = roundCourse(), t = totals(round);
    var entry = {
      date: round.date, course: c.fullName, courseId: round.course.id, type: round.type, format: round.format,
      countsForIndex: round.type === "competition", totalScore: t.score, totalPar: t.par, putts: t.putts,
      avgPutts: (t.putts / round.holes.length).toFixed(1), fwHit: t.fwHit, fwCount: t.fwCount, girHit: t.girHit, girCount: t.girCount,
      udHit: t.udHit, udCount: t.udCount, stablefordPoints: totalPoints(true), hcp: round.course.hcp, penalties: t.pen,
      durationMin: round.t0 ? Math.round((Date.now() - round.t0) / 60000) : null, walkKm: round.walk ? r1(round.walk / 1000) : null,
      holes: round.holes.map(function (h, k) { return { hole: k + 1, score: h.score, par: h.par }; })
    };
    history.push(entry);
    persist("history");
    round = null;
    persist("round");
    toast(all ? "Partie enregistrée" : upTo + " trous enregistrés");
    go("stats", {}, true);
  }

  // =====================================================================
  // Mes clubs
  // =====================================================================
  VIEWS.clubs = function () {
    var max = 0;
    clubs.list.forEach(function (c) { var d = clubDistance(c).d; if (d > max) max = d; });
    var rows = clubs.list.map(function (c) {
      var cd = clubDistance(c), st = clubStats(c.id);
      var info = c.putter ? "Pas de distance" : st.n ? (st.n >= 3 ? "Moyenne de " + st.n + " coups mesurés" : st.n + " coup" + (st.n > 1 ? "s" : "") + " mesuré" + (st.n > 1 ? "s" : "") + ", moyenne dès 3") +
        (st.max ? " · max " + st.max + " m" : "") : "Saisie manuelle";
      return '<div class="club" data-id="' + esc(c.id) + '"><div class="top"><div><div class="nm">' + esc(c.name) + '</div><div class="info">' + info + "</div></div>" +
        '<div class="dist num">' + (cd.d ? cd.d + " <small>m</small>" : "—") + "</div></div>" +
        (cd.d ? '<div class="club-bar"><div style="width:' + Math.round(cd.d / max * 100) + '%"></div></div>' : "") + "</div>";
    }).join("");
    page(topbar("Mes clubs", '<button class="icon-btn" id="clAdd" aria-label="Ajouter un club">' + ic("plus") + "</button>") +
      '<p class="lead">Touche un club pour corriger sa distance. Pendant une partie, « Je tape d\'ici » mesure tes coups : dès 3 coups, la moyenne remplace ta saisie.</p>' +
      '<div class="card">' + rows + "</div>");
    $$(".club").forEach(function (row) { row.addEventListener("click", function () { clubSheet(clubById(row.getAttribute("data-id"))); }); });
    on("clAdd", "click", function () { clubSheet(null); });
  }
  function clubSheet(c) {
    var isNew = !c;
    c = c || { id: "c_" + Date.now().toString(36), name: "", manual: null };
    var st = clubStats(c.id);
    openSheet("<h3>" + (isNew ? "Nouveau club" : esc(c.name)) + "</h3>" +
      '<div class="field"><label>Nom</label><input class="input" id="cN" value="' + esc(c.name) + '" placeholder="Ex. Hybride 4" /></div>' +
      (c.putter ? "" : '<div class="field"><label>Ma distance (mètres)</label><input class="input" id="cD" type="number" inputmode="numeric" value="' + (c.manual || "") + '" /></div>') +
      (st.n ? '<p>' + st.n + " coups mesurés, moyenne " + (st.avg || "—") + " m.</p>" : "") +
      '<button class="btn" id="cSave">Enregistrer</button>' +
      (st.n ? '<button class="btn ghost" id="cReset">Effacer les coups mesurés</button>' : "") +
      (!isNew ? '<button class="btn danger" id="cDel">Retirer ce club du sac</button>' : ""), function () {
      on("cSave", "click", function () {
        var n = $("#cN").value.trim();
        if (!n) return;
        c.name = n;
        if ($("#cD")) { var d = parseInt($("#cD").value, 10); c.manual = isNaN(d) ? null : d; }
        if (isNew) clubs.list.push(c);
        clubs.list.sort(function (a, b) { if (a.putter) return 1; if (b.putter) return -1; return (clubDistance(b).d || 0) - (clubDistance(a).d || 0); });
        persist("clubs"); closeSheet(); show(current);
      });
      on("cReset", "click", function () { delete clubs.shots[c.id]; persist("clubs"); closeSheet(); show(current); });
      on("cDel", "click", function () { clubs.list = clubs.list.filter(function (x) { return x.id !== c.id; }); persist("clubs"); closeSheet(); show(current); });
    });
  }

  // =====================================================================
  // Carnet de parcours
  // =====================================================================
  VIEWS.carnet = function () {
    var list = COURSE_IDS.map(function (id) {
      var c = COURSES[id];
      var nNotes = notes[id] ? Object.keys(notes[id]).filter(function (k) { return notes[id][k]; }).length : 0;
      var nDef = allKeys(id).filter(function (k) { return defaultNote(id, k); }).length;
      var placed = allKeys(id).filter(function (k) { return holeGeo(id, k).c; }).length;
      var total = allKeys(id).length;
      return '<button class="list-btn" data-go="course" data-p=\'{"id":"' + esc(id) + '"}\'><span class="ic">' + ic("flag") + '</span><span><span class="t">' + esc(c.name) +
        '</span><span class="s">' + (c.loops ? "3 boucles · " : total + " trous · ") + (Math.max(nNotes, nDef) ? Math.max(nNotes, nDef) + " notes · " : "") +
        (placed === total ? "carte GPS complète" : placed + "/" + total + " greens placés") + '</span></span><span class="go">' + ic("next") + "</span></button>";
    }).join("");
    page(topbar("Carnet de parcours") + '<p class="lead">Tes parcours et tes notes trou par trou.</p>' + list +
      '<div class="card" style="margin-top:6px"><h2>Ajouter un parcours</h2>' +
      '<button class="btn ghost" data-go="osm">' + ic("map") + "Depuis la carte (OpenStreetMap)</button>" +
      '<button class="btn ghost" id="kFile">' + ic("upload") + "Fichier reçu d'un ami</button>" +
      '<button class="btn ghost" id="kNew">' + ic("edit") + "Créer à la main</button>" +
      '<input type="file" id="kInput" accept="application/json,.json" hidden /></div>');
    on("kFile", "click", function () { $("#kInput").click(); });
    on("kInput", "change", function (e) {
      readJsonFile(e.target, function (d) {
        if (d.app !== "carnet-golf" || d.type !== "course") { toast("Ce fichier n'est pas un parcours du carnet"); return; }
        importCourseData(d);
      });
    });
    on("kNew", "click", function () {
      var hs = []; for (var k = 0; k < 18; k++) hs.push({ p: 4, i: null });
      openEditor({ id: null, name: "", hcp: 16, holes: hs });
    });
  };

  VIEWS.course = function (prm) {
    var id = prm.id, c = COURSES[id];
    if (!c) { go("carnet", {}, true); return; }
    var groups = [];
    if (c.loops) Object.keys(c.loops).forEach(function (l) {
      groups.push({ title: c.loops[l].name, holes: c.loops[l].holes.map(function (h, n) { return { key: l + "-" + (n + 1), num: n + 1, p: h.p, i: h.r ? "rang " + h.r : "" }; }) });
    });
    else groups.push({ title: "", holes: c.holes.map(function (h, k) { return { key: k, num: k + 1, p: h.p, i: h.i ? "index " + h.i : "" }; }) });
    var html = groups.map(function (g) {
      return '<div class="card">' + (g.title ? "<h2>" + esc(g.title) + "</h2>" : "") + g.holes.map(function (h) {
        return '<div class="note-hole"><div class="h"><b>Trou ' + h.num + '</b><span>Par ' + h.p + (h.i ? " · " + h.i : "") + "</span></div>" +
          '<textarea class="input" data-k="' + h.key + '" placeholder="Ta note : danger, club, plan de jeu…">' + esc(getNote(id, h.key)) + "</textarea></div>";
      }).join("") + "</div>";
    }).join("");
    var isUser = !!userCourses[id];
    page(topbar(c.short, '<button class="icon-btn" id="coMenu" aria-label="Options">' + ic("list") + "</button>") +
      '<p class="lead">' + esc(c.name) + (c.hcpNote ? " · " + esc(c.hcpNote) : "") + "</p>" + html);
    $$("textarea[data-k]").forEach(function (t) {
      t.addEventListener("input", function () {
        notes[id] = notes[id] || {};
        notes[id][t.getAttribute("data-k")] = t.value;
        persist("notes");
      });
    });
    on("coMenu", "click", function () {
      openSheet("<h3>" + esc(c.name) + '</h3><p>Partage-le à un ami : il recevra les pars, les points GPS et tes notes.</p>' +
        '<button class="btn ghost" id="coShare">' + ic("share") + "Partager ce parcours</button>" +
        (isUser ? '<button class="btn ghost" id="coEdit">' + ic("edit") + "Modifier pars et index</button>" : "") +
        (isUser ? '<button class="btn danger" id="coDel">' + ic("trash") + "Supprimer ce parcours</button>" : ""), function () {
        on("coShare", "click", function () { closeSheet(); shareFile("parcours-" + String(id).replace(/^u_/, "") + ".json", courseExport(id), c.name); });
        on("coEdit", "click", function () {
          closeSheet();
          openEditor({ id: id, name: c.name, hcp: c.tees[0].hcp, center: c.center, holes: c.holes.map(function (h) { return { p: h.p, i: h.i }; }) });
        });
        on("coDel", "click", function () {
          confirmSheet("Supprimer " + c.name + " ?", "Ses points sur la carte et ses notes seront effacés. Tes parties restent dans l'historique.", "Supprimer", function () {
            delete userCourses[id]; delete geoOver[id]; delete notes[id];
            persist("courses"); persist("geo"); persist("notes");
            if (round && round.course.id === id) { round = null; persist("round"); }
            go("carnet", {}, true);
          }, true);
        });
      });
    });
  };

  function courseExport(cid) {
    var c = COURSES[cid], geo = {};
    allKeys(cid).forEach(function (k) { var g = holeGeo(cid, k); if (Object.keys(g).length) geo[k] = g; });
    return {
      app: "carnet-golf", type: "course", version: 2, id: cid,
      course: { name: c.name, short: c.short, center: c.center || null, tees: c.tees, hcpNote: c.hcpNote || "",
        holes: c.holes ? c.holes.map(function (h) { return { p: h.p, i: h.i || null }; }) : null },
      geo: geo, notes: notes[cid] || {}
    };
  }
  function slug(s) {
    return "u_" + s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);
  }
  function shortName(name) {
    return name.replace(/^(golf club|golf)\s+(de la |de l'|du |des |de |d')?/i, "").trim() || name;
  }
  function importCourseData(data) {
    var c = data.course;
    if (!c || (!BUILTIN[data.id] && (!Array.isArray(c.holes) || (c.holes.length !== 18 && c.holes.length !== 9)))) { toast("Parcours incomplet"); return; }
    var id = BUILTIN[data.id] ? data.id : (data.id && String(data.id).indexOf("u_") === 0 ? data.id : slug(c.name));
    var doIt = function () {
      if (!BUILTIN[id]) {
        userCourses[id] = { name: c.name, short: c.short || shortName(c.name), user: true, center: c.center || null,
          tees: [{ id: "std", label: "Habituels", hcp: (c.tees && c.tees[0] && c.tees[0].hcp) || 16 }], hcpNote: "",
          holes: c.holes.map(function (h) { return { p: h.p, i: h.i || null }; }) };
        persist("courses");
      }
      if (data.geo) { geoOver[id] = Object.assign({}, geoOver[id] || {}, data.geo); persist("geo"); }
      if (data.notes && Object.keys(data.notes).length) { notes[id] = Object.assign({}, notes[id] || {}, data.notes); persist("notes"); }
      toast("Parcours " + c.name + " importé");
      go("course", { id: id }, true);
    };
    if (BUILTIN[id]) confirmSheet("Mettre à jour " + BUILTIN[id].short + " ?", "Les points GPS et notes reçus seront ajoutés aux tiens.", "Mettre à jour", doIt);
    else if (userCourses[id]) confirmSheet("Remplacer " + c.name + " ?", "Ce parcours existe déjà dans ton carnet.", "Remplacer", doIt);
    else doIt();
  }

  // ---------- Éditeur de parcours ----------
  var ce = null;
  function openEditor(data) { ce = data; go("editor"); }
  VIEWS.editor = function () {
    if (!ce) { go("carnet", {}, true); return; }
    var isEdit = ce.id && userCourses[ce.id];
    var rows = ce.holes.map(function (h, k) {
      return '<div class="hole-edit"><span class="n num">' + (k + 1) + '</span><div class="chips">' + [3, 4, 5].map(function (p) {
        return '<button class="chip ' + (h.p === p ? "on" : "") + '" data-h="' + k + '" data-p="' + p + '">' + p + "</button>";
      }).join("") + '</div><input class="input num" type="number" inputmode="numeric" min="1" max="' + ce.holes.length + '" data-i="' + k + '" value="' + (h.i || "") + '" placeholder="idx" /></div>';
    }).join("");
    var par = ce.holes.reduce(function (s, h) { return s + h.p; }, 0);
    page(topbar(isEdit ? "Modifier le parcours" : "Nouveau parcours") +
      '<div class="card"><div class="field"><label>Nom</label><input class="input" id="eN" value="' + esc(ce.name) + '" placeholder="Ex. Golf du Sart" /></div>' +
      '<div class="field"><label>Nombre de trous</label><div class="seg" id="eCount"><button data-v="9" class="' + (ce.holes.length === 9 ? "on" : "") + '">9 trous</button><button data-v="18" class="' + (ce.holes.length === 18 ? "on" : "") + '">18 trous</button></div></div>' +
      '<div class="line-row" style="padding-bottom:0;border:none"><div><div class="t">Ton handicap de jeu ici</div><div class="s">Modifiable à chaque partie</div></div><input class="input num" id="eH" type="number" inputmode="numeric" style="width:80px;text-align:center" value="' + (ce.hcp || 16) + '" /></div>' +
      (ce.note ? '<p class="muted small" style="margin:12px 0 0;line-height:1.45">' + esc(ce.note) + "</p>" : "") + "</div>" +
      '<div class="card"><h2>Par ' + par + " · par et index de chaque trou</h2>" + rows + '<div class="warn" id="eW"></div></div>' +
      '<button class="btn" id="eSave">Enregistrer le parcours</button>');
    function sync() { ce.name = $("#eN").value; ce.hcp = parseInt($("#eH").value, 10); }
    $$("#eCount button").forEach(function (b) {
      b.addEventListener("click", function () {
        sync();
        var v = +b.getAttribute("data-v");
        if (v === 9) ce.holes = ce.holes.slice(0, 9); else while (ce.holes.length < 18) ce.holes.push({ p: 4, i: null });
        show(current);
      });
    });
    $$(".hole-edit .chip").forEach(function (b) { b.addEventListener("click", function () { sync(); ce.holes[+b.getAttribute("data-h")].p = +b.getAttribute("data-p"); show(current); }); });
    $$("input[data-i]").forEach(function (inp) {
      inp.addEventListener("input", function () { ce.holes[+inp.getAttribute("data-i")].i = inp.value ? parseInt(inp.value, 10) : null; check(); });
    });
    function check() {
      var idx = ce.holes.map(function (h) { return h.i; }).filter(Boolean);
      var miss = ce.holes.length - idx.length;
      var dup = idx.filter(function (v, k) { return idx.indexOf(v) !== k; });
      $("#eW").textContent = dup.length ? "Index en double : " + dup.join(", ") : miss ? miss + " index manquant" + (miss > 1 ? "s" : "") + " : le stableford sera approximatif." : "";
    }
    check();
    on("eSave", "click", function () {
      sync();
      var name = (ce.name || "").trim();
      if (!name) { toast("Donne un nom au parcours"); return; }
      var id = ce.id || slug(name);
      if (!ce.id && (userCourses[id] || BUILTIN[id])) id += "-" + Date.now().toString(36).slice(-4);
      userCourses[id] = { name: name, short: shortName(name), user: true, tees: [{ id: "std", label: "Habituels", hcp: isNaN(ce.hcp) ? 16 : ce.hcp }], hcpNote: "",
        center: ce.center || (userCourses[id] && userCourses[id].center) || null, holes: ce.holes.map(function (h) { return { p: h.p, i: h.i || null }; }) };
      if (ce.geo) { geoOver[id] = Object.assign({}, geoOver[id] || {}, ce.geo); persist("geo"); }
      persist("courses");
      ce = null;
      toast("Parcours enregistré");
      go("course", { id: id }, true);
    });
  };

  // ---------- Import OpenStreetMap ----------
  var OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
  function overpass(q) {
    var i = 0;
    function attempt() {
      return fetch(OVERPASS[i % OVERPASS.length], { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" } })
        .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
        .catch(function (err) { i++; if (i < OVERPASS.length * 2) return new Promise(function (ok) { setTimeout(ok, 1500 * i); }).then(attempt); throw err; });
    }
    return attempt();
  }
  var osmPending = null;
  VIEWS.osm = function () {
    page(topbar("Importer un golf") + '<p class="lead">Beaucoup de golfs sont dessinés sur OpenStreetMap avec leurs trous et leurs greens. Sinon, tu placeras les points toi-même sur la carte.</p>' +
      '<div class="card"><button class="btn" id="oNear">' + ic("locate") + "Golfs autour de moi</button>" +
      '<div class="row" style="margin-top:10px"><input class="input" id="oQ" placeholder="Ou une ville (ex. Brignoles)" /><button class="btn ghost sm" id="oS" style="flex:0 0 auto">Chercher</button></div>' +
      '<p class="muted small" id="oSt" style="margin:12px 0 0"></p><div id="oRes"></div></div><div id="oLoops"></div>' +
      '<p class="muted small" style="text-align:center">Données © contributeurs OpenStreetMap (ODbL)</p>');
    on("oNear", "click", function () {
      $("#oSt").textContent = "Localisation…";
      oncePosition(function (pos) { if (pos) findGolfs(pos); else $("#oSt").textContent = "Position introuvable. Cherche plutôt par ville."; });
    });
    on("oS", "click", function () {
      var q = $("#oQ").value.trim();
      if (!q) return;
      $("#oSt").textContent = "Recherche de " + q + "…";
      nominatim(q).then(function (res) {
        if (!res.length) { $("#oSt").textContent = "Lieu introuvable."; return; }
        findGolfs([+res[0].lat, +res[0].lon]);
      }).catch(function () { $("#oSt").textContent = "Recherche impossible (pas de réseau ?)."; });
    });
  };
  function findGolfs(pos) {
    $("#oSt").textContent = "Recherche des golfs dans un rayon de 25 km… (jusqu'à 20 s)";
    $("#oRes").innerHTML = "";
    overpass('[out:json][timeout:40];nwr["leisure"="golf_course"](around:25000,' + pos[0] + "," + pos[1] + ");out tags center;").then(function (d) {
      var list = d.elements.filter(function (e) { return e.tags && e.tags.name; }).map(function (e) {
        var c = e.center || { lat: e.lat, lon: e.lon };
        return { type: e.type, id: e.id, name: e.tags.name, pos: [c.lat, c.lon], d: distM(pos, [c.lat, c.lon]) };
      }).sort(function (a, b) { return a.d - b.d; });
      if (!list.length) { $("#oSt").textContent = "Aucun golf trouvé autour."; return; }
      $("#oSt").textContent = "Choisis ton golf :";
      list.slice(0, 15).forEach(function (g) {
        var b = document.createElement("button");
        b.className = "result-btn";
        b.innerHTML = esc(g.name) + "<span>" + (g.d / 1000).toFixed(1) + " km</span>";
        b.addEventListener("click", function () { loadGolf(g); });
        $("#oRes").appendChild(b);
      });
    }).catch(function () { $("#oSt").textContent = "Le serveur de cartes ne répond pas, réessaie dans une minute."; });
  }
  function loadGolf(gc) {
    $("#oRes").innerHTML = "";
    $("#oSt").textContent = "Lecture des trous de " + gc.name + "…";
    var sel = (gc.type === "relation" ? "rel" : gc.type) + "(" + gc.id + ")";
    overpass("[out:json][timeout:60];" + sel + ";map_to_area->.a;" + '(way(area.a)["golf"="hole"];nwr(area.a)["golf"="green"];node(area.a)["golf"="pin"];);out tags geom;')
      .then(function (d) { parseGolf(gc, d); })
      .catch(function () { $("#oSt").textContent = "Le serveur de cartes ne répond pas, réessaie dans une minute."; });
  }
  function polyOf(e) {
    if (e.geometry) return e.geometry.map(function (p) { return [p.lat, p.lon]; });
    if (e.members) { var o = e.members.filter(function (m) { return m.role === "outer" && m.geometry; })[0]; if (o) return o.geometry.map(function (p) { return [p.lat, p.lon]; }); }
    return null;
  }
  function inPoly(pt, poly) {
    var x = pt[1], y = pt[0], ins = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][1], yi = poly[i][0], xj = poly[j][1], yj = poly[j][0];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function holeFromWay(line, greens, pins) {
    var tee = line[0], last = line[line.length - 1], pin = null, best = 25;
    pins.forEach(function (p) { var d = distM(last, p); if (d < best) { best = d; pin = p; } });
    var green = null;
    greens.forEach(function (poly) { if (!green && inPoly(pin || last, poly)) green = poly; });
    if (!green) {
      var bd = 40;
      greens.forEach(function (poly) {
        var cx = poly.reduce(function (s, p) { return [s[0] + p[0] / poly.length, s[1] + p[1] / poly.length]; }, [0, 0]);
        var d = distM(last, cx); if (d < bd) { bd = d; green = poly; }
      });
    }
    var c = pin || last, g = { tee: r6(tee) };
    var prev = line.length > 1 ? line[line.length - 2] : tee;
    var dir = toXY(prev, c), len = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / len, dir[1] / len];
    if (green) {
      var gc = green.reduce(function (s, p) { return [s[0] + p[0] / green.length, s[1] + p[1] / green.length]; }, [0, 0]);
      if (!pin) c = gc;
      var mn = 0, mx = 0;
      green.forEach(function (p) {
        var v = toXY(c, p), proj = v[0] * u[0] + v[1] * u[1], lat = Math.abs(-v[0] * u[1] + v[1] * u[0]);
        if (lat < 6) { mn = Math.min(mn, proj); mx = Math.max(mx, proj); }
      });
      if (mn === 0 || mx === 0) green.forEach(function (p) { var v = toXY(c, p), proj = v[0] * u[0] + v[1] * u[1]; mn = Math.min(mn, proj); mx = Math.max(mx, proj); });
      g.c = r6(c); g.f = r6(fromXY(c, [u[0] * mn, u[1] * mn])); g.b = r6(fromXY(c, [u[0] * mx, u[1] * mx])); g.est = 0;
    } else {
      g.c = r6(c); g.f = r6(fromXY(c, [-u[0] * 12, -u[1] * 12])); g.b = r6(fromXY(c, [u[0] * 12, u[1] * 12])); g.est = 1;
    }
    return g;
  }
  function parseGolf(gc, d) {
    var greens = [], pins = [], holes = [];
    d.elements.forEach(function (e) {
      var t = e.tags || {};
      if (t.golf === "green") { var p = polyOf(e); if (p && p.length > 2) greens.push(p); }
      else if (t.golf === "pin") pins.push([e.lat, e.lon]);
      else if (t.golf === "hole" && e.geometry && e.geometry.length > 1) {
        var m = String(t.ref || t.name || "").match(/^(.*?)[\s\-–:#]*(\d+)\s*$/);
        if (!m) return;
        holes.push({ loop: m[1].trim(), n: parseInt(m[2], 10), par: parseInt(t.par, 10) || null, hcp: parseInt(t.handicap, 10) || null, line: e.geometry.map(function (p) { return [p.lat, p.lon]; }) });
      }
    });
    if (!holes.length) {
      $("#oSt").textContent = "Ce golf n'a pas de trous dessinés sur la carte. Crée-le à la main, puis place les greens pendant ta partie.";
      var b = document.createElement("button");
      b.className = "btn"; b.style.marginTop = "12px"; b.textContent = "Créer " + gc.name;
      b.addEventListener("click", function () { var hs = []; for (var k = 0; k < 18; k++) hs.push({ p: 4, i: null }); openEditor({ id: null, name: gc.name, hcp: 16, holes: hs, center: r6(gc.pos) }); });
      $("#oRes").appendChild(b);
      return;
    }
    var loops = {};
    holes.forEach(function (h) { (loops[h.loop] = loops[h.loop] || {})[h.n] = h; });
    var names = Object.keys(loops);
    var full = names.filter(function (k) { return Object.keys(loops[k]).length >= 18; });
    var nines = names.filter(function (k) { var n = Object.keys(loops[k]).length; return n >= 9 && n < 18; });
    osmPending = { gc: gc, greens: greens, pins: pins, loops: loops };
    if (full.length) buildFromOsm([[full[0], 1, 18]]);
    else if (nines.length >= 2) {
      $("#oSt").textContent = "";
      var outSel = nines[0], inSel = nines[1];
      var draw = function () {
        $("#oLoops").innerHTML = '<div class="card"><h3>Plusieurs boucles de 9 trous</h3><p class="muted small" style="margin:0 0 12px">Choisis l\'aller et le retour que tu joues.</p>' +
          '<div class="field"><label>Aller</label><div class="chips" id="olA">' + nines.map(function (n) { return '<button class="chip ' + (n === outSel ? "on" : "") + '" data-v="' + esc(n) + '">' + esc(n || "Sans nom") + "</button>"; }).join("") + "</div></div>" +
          '<div class="field"><label>Retour</label><div class="chips" id="olB">' + nines.map(function (n) { return '<button class="chip ' + (n === inSel ? "on" : "") + '" data-v="' + esc(n) + '">' + esc(n || "Sans nom") + "</button>"; }).join("") + "</div></div>" +
          '<button class="btn" id="olOk">Continuer</button></div>';
        $$("#olA .chip").forEach(function (b) { b.addEventListener("click", function () { outSel = b.getAttribute("data-v"); draw(); }); });
        $$("#olB .chip").forEach(function (b) { b.addEventListener("click", function () { inSel = b.getAttribute("data-v"); draw(); }); });
        on("olOk", "click", function () { buildFromOsm([[outSel, 1, 9], [inSel, 1, 9]]); });
      };
      draw();
    } else if (nines.length === 1) buildFromOsm([[nines[0], 1, 9]]);
    else $("#oSt").textContent = "Trous incomplets sur la carte (" + holes.length + " trouvés). Crée le parcours à la main.";
  }
  function buildFromOsm(segments) {
    var p = osmPending, hs = [], geo = {}, k = 0, missing = 0;
    segments.forEach(function (seg) {
      for (var n = seg[1]; n <= seg[2]; n++) {
        var h = p.loops[seg[0]][n];
        if (!h) { hs.push({ p: 4, i: null }); missing++; k++; continue; }
        var len = 0; for (var q = 1; q < h.line.length; q++) len += distM(h.line[q - 1], h.line[q]);
        hs.push({ p: h.par || (len < 230 ? 3 : (len > 430 ? 5 : 4)), i: h.hcp && h.hcp <= 18 ? h.hcp : null });
        geo[k] = holeFromWay(h.line, p.greens, p.pins);
        k++;
      }
    });
    var name = p.gc.name + (segments.length === 2 && segments[0][0] && segments[0][0] !== segments[1][0] ? " (" + segments[0][0] + " + " + segments[1][0] + ")" : "");
    openEditor({ id: null, name: name, hcp: 16, holes: hs, geo: geo, center: r6(p.gc.pos),
      note: (hs.length - missing) + " trous récupérés sur la carte. Vérifie les pars (devinés d'après la longueur s'ils manquent) et recopie les index de la carte de score." });
  }

  // =====================================================================
  // Statistiques
  // =====================================================================
  var statsF = { course: "all", type: "all", metric: "vspar" };
  function entryCourseId(r) {
    if (r.courseId) return r.courseId;
    for (var k = 0; k < COURSE_IDS.length; k++) {
      var c = COURSES[COURSE_IDS[k]];
      if (r.course && (r.course === c.name || r.course.toLowerCase().indexOf(c.short.toLowerCase()) >= 0)) return COURSE_IDS[k];
    }
    return r.course ? "other" : null;
  }
  function entryType(r) { return r.type || (r.countsForIndex ? "competition" : "entrainement"); }
  VIEWS.stats = function () {
    var all = history.map(function (r, idx) { return { r: r, idx: idx }; }).sort(function (a, b) { return new Date(a.r.date) - new Date(b.r.date); });
    var list = all.filter(function (x) {
      return (statsF.course === "all" || entryCourseId(x.r) === statsF.course) && (statsF.type === "all" || entryType(x.r) === statsF.type);
    });
    var rs = list.map(function (x) { return x.r; });
    var full = rs.filter(function (r) { return !r.holes || r.holes.length === 18; });
    function ratio(h, c) { var a = 0, b = 0; rs.forEach(function (r) { if (r[h] != null && r[c]) { a += r[h]; b += r[c]; } }); return b ? Math.round(a / b * 100) + "%" : "—"; }
    var scores = full.map(function (r) { return r.totalScore; }), vs = full.map(function (r) { return r.totalScore - r.totalPar; });
    var stb = full.filter(function (r) { return r.stablefordPoints != null; }).map(function (r) { return r.stablefordPoints; });
    var putts = full.filter(function (r) { return r.putts != null; }).map(function (r) { return r.putts; });
    var courseChips = [{ v: "all", l: "Tous" }].concat(COURSE_IDS.filter(function (id) { return history.some(function (r) { return entryCourseId(r) === id; }); })
      .map(function (id) { return { v: id, l: COURSES[id].short }; }));
    function chips(id, items, val) { return '<div class="chips" id="' + id + '">' + items.map(function (i) { return '<button class="chip ' + (i.v === val ? "on" : "") + '" data-v="' + esc(i.v) + '">' + esc(i.l) + "</button>"; }).join("") + "</div>"; }
    var fn = {
      vspar: function (r) { return (!r.holes || r.holes.length === 18) ? r.totalScore - r.totalPar : null; },
      stb: function (r) { return (!r.holes || r.holes.length === 18) && r.stablefordPoints != null ? r.stablefordPoints : null; },
      putts: function (r) { return (!r.holes || r.holes.length === 18) && r.putts != null ? r.putts : null; }
    }[statsF.metric];
    var pts = rs.map(function (r) { return { r: r, v: fn(r) }; }).filter(function (p) { return p.v != null; }).slice(-10);
    var chart = "";
    if (pts.length >= 2) {
      var vals = pts.map(function (p) { return p.v; }), lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), base = Math.min(0, lo);
      chart = '<div class="bars">' + pts.map(function (p, k) {
        var h = hi === base ? 60 : 12 + 78 * (p.v - base) / (hi - base);
        return '<div class="bar-col"><div class="bar-v num">' + (statsF.metric === "vspar" ? signed(p.v) : p.v) + '</div><div class="bar ' + (k === pts.length - 1 ? "last" : "") +
          '" style="height:' + h + '%"></div><div class="bar-x">' + fmtShort(p.r.date) + "</div></div>";
      }).join("") + '</div><p class="muted small" style="margin:10px 0 0">' + (statsF.metric === "stb" ? "Plus c'est haut, mieux c'est." : "Plus c'est bas, mieux c'est.") + " La plus récente en vert.</p>";
    } else chart = '<div class="empty">' + (pts.length ? "La courbe apparaîtra dès ta deuxième partie de 18 trous." : "Pas encore de partie de 18 trous ici.") + "</div>";
    var hist = list.slice().reverse().map(function (x) {
      var r = x.r;
      return '<div class="hist"><div class="top"><span>' + esc(fmtDate(r.date)) + '</span><span class="num">' + r.totalScore + " (" + signed(r.totalScore - r.totalPar) + ")</span></div>" +
        '<div class="muted small" style="font-weight:600;margin-top:3px">' + esc(r.course || "Sans parcours") + "</div>" +
        '<div class="sub"><span><span class="pill ' + (entryType(r) === "competition" ? "gold" : "") + '">' + (entryType(r) === "competition" ? "Compétition" : "Entraînement") + "</span>" +
        (r.holes && r.holes.length !== 18 ? '<span class="pill">' + r.holes.length + " trous</span>" : "") +
        (r.stablefordPoints != null ? r.stablefordPoints + " pts" : "") + (r.putts != null ? " · " + r.putts + " putts" : "") + '</span><button class="link" data-del="' + x.idx + '">Supprimer</button></div></div>';
    }).join("");
    page(topbar("Statistiques") +
      '<div class="card">' + chips("fType", [{ v: "all", l: "Toutes" }, { v: "competition", l: "Compétitions" }, { v: "entrainement", l: "Entraînements" }], statsF.type) +
      '<div class="spacer"></div><div class="spacer"></div>' + chips("fCourse", courseChips, statsF.course) + "</div>" +
      '<div class="card"><div class="stat-grid">' +
      stat(rs.length, "Parties") +
      stat(scores.length ? r1(avg(scores)) : "—", "Score moyen", vs.length ? "(" + signed(Math.round(avg(vs))) + ")" : "") +
      stat(scores.length ? Math.min.apply(null, scores) : "—", "Meilleur score") +
      stat(stb.length ? r1(avg(stb)) : "—", "Stableford moyen", stb.length ? "(max " + Math.max.apply(null, stb) + ")" : "") +
      stat(putts.length ? r1(avg(putts)) : "—", "Putts / partie") +
      stat(ratio("fwHit", "fwCount"), "Fairways") +
      stat(ratio("girHit", "girCount"), "Greens en régul.") +
      stat(ratio("udHit", "udCount"), "Up & down") +
      "</div></div>" +
      '<div class="card"><h2>Évolution</h2>' + chips("fMetric", [{ v: "vspar", l: "Vs par" }, { v: "stb", l: "Stableford" }, { v: "putts", l: "Putts" }], statsF.metric) +
      '<div class="spacer"></div><div class="spacer"></div>' + chart + "</div>" +
      '<div class="card"><h2>Historique</h2>' + (hist || '<div class="empty">Aucune partie pour l\'instant.</div>') + "</div>" +
      '<button class="btn ghost" data-go="addround">' + ic("plus") + "Ajouter une partie jouée (carte papier)</button>");
    [["fType", "type"], ["fCourse", "course"], ["fMetric", "metric"]].forEach(function (x) {
      $$("#" + x[0] + " .chip").forEach(function (b) { b.addEventListener("click", function () { statsF[x[1]] = b.getAttribute("data-v"); show(current); }); });
    });
    $$("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.getAttribute("data-del");
        confirmSheet("Supprimer cette partie ?", fmtDate(history[i].date) + " · " + (history[i].course || ""), "Supprimer", function () { history.splice(i, 1); persist("history"); show(current); }, true);
      });
    });
  };

  // ---------- Saisie d'une partie passée ----------
  var addF = { type: "competition", format: "stableford" };
  VIEWS.addround = function () {
    function seg(id, items, val) { return '<div class="seg" id="' + id + '">' + items.map(function (i) { return '<button data-v="' + i.v + '" class="' + (i.v === val ? "on" : "") + '">' + i.l + "</button>"; }).join("") + "</div>"; }
    function pair(id, label) {
      return '<div class="line-row"><span class="t">' + label + '</span><span class="row" style="flex:0 0 auto;align-items:center;gap:6px"><input class="input num" id="' + id + 'H" type="number" inputmode="numeric" style="width:64px;text-align:center" />' +
        '<b class="muted">/</b><input class="input num" id="' + id + 'C" type="number" inputmode="numeric" style="width:64px;text-align:center" /></span></div>';
    }
    page(topbar("Partie jouée") + '<p class="lead">Pour ajouter une partie notée sur une carte papier.</p>' +
      '<div class="card"><div class="field"><label>Parcours</label><input class="input" id="aC" placeholder="Ex. Golf de Mérignies" /></div>' +
      '<div class="field"><label>Date</label><input class="input" id="aD" type="date" value="' + new Date().toISOString().slice(0, 10) + '" /></div>' +
      '<div class="field"><label>Type</label>' + seg("aT", [{ v: "entrainement", l: "Entraînement" }, { v: "competition", l: "Compétition" }], addF.type) + "</div>" +
      '<div class="field" style="margin-bottom:0"><label>Formule</label>' + seg("aF", [{ v: "stroke", l: "Stroke play" }, { v: "stableford", l: "Stableford" }], addF.format) + "</div></div>" +
      '<div class="card"><h2>Trou par trou</h2><p class="muted small" style="margin:0 0 10px">Format « trou: score/par », ex. 1: 4/4 2: 5/4 3: 3/3</p>' +
      '<textarea class="input" id="aH" placeholder="1: 4/4  2: 5/4  3: 3/3 …"></textarea><p class="muted small" id="aP" style="margin:8px 0 0"></p></div>' +
      '<div class="card"><h2>Statistiques (facultatif)</h2>' +
      '<div class="line-row"><span class="t">Putts au total</span><input class="input num" id="aPu" type="number" inputmode="numeric" style="width:80px;text-align:center" /></div>' +
      pair("aFw", "Fairways touchés") + pair("aGir", "Greens en régul.") + pair("aUd", "Up & down") +
      '<div class="line-row"><span class="t">Points stableford</span><input class="input num" id="aSt" type="number" inputmode="numeric" style="width:80px;text-align:center" /></div></div>' +
      '<button class="btn" id="aSave">Enregistrer la partie</button>');
    [["aT", "type"], ["aF", "format"]].forEach(function (x) {
      $$("#" + x[0] + " button").forEach(function (b) { b.addEventListener("click", function () { addF[x[1]] = b.getAttribute("data-v"); $$("#" + x[0] + " button").forEach(function (y) { y.classList.toggle("on", y === b); }); }); });
    });
    function parse() {
      var re = /(\d+)\s*:\s*(\d+)\s*\/\s*(\d+)/g, out = [], m;
      while ((m = re.exec($("#aH").value)) !== null) out.push({ hole: +m[1], score: +m[2], par: +m[3] });
      out.sort(function (a, b) { return a.hole - b.hole; });
      return out;
    }
    on("aH", "input", function () {
      var h = parse();
      if (!h.length) { $("#aP").textContent = ""; return; }
      var s = h.reduce(function (a, x) { return a + x.score; }, 0), p = h.reduce(function (a, x) { return a + x.par; }, 0);
      $("#aP").textContent = h.length + " trous reconnus · " + s + " coups, par " + p + " (" + signed(s - p) + ")";
    });
    function num(id) { var e = $("#" + id); return e && e.value !== "" ? parseInt(e.value, 10) : null; }
    on("aSave", "click", function () {
      var h = parse();
      if (!h.length) { toast("Renseigne le détail trou par trou"); return; }
      var d = $("#aD").value;
      if (!d) { toast("Renseigne la date"); return; }
      var s = h.reduce(function (a, x) { return a + x.score; }, 0), p = h.reduce(function (a, x) { return a + x.par; }, 0);
      var e = { date: new Date(d + "T12:00:00").toISOString(), course: $("#aC").value.trim() || null, type: addF.type, format: addF.format,
        countsForIndex: addF.type === "competition", totalScore: s, totalPar: p, holes: h, putts: num("aPu"),
        avgPutts: num("aPu") != null ? (num("aPu") / h.length).toFixed(1) : null,
        fwHit: num("aFwH"), fwCount: num("aFwC"), girHit: num("aGirH"), girCount: num("aGirC"), udHit: num("aUdH"), udCount: num("aUdC"), stablefordPoints: num("aSt") };
      var cid = entryCourseId(e);
      if (cid && cid !== "other") e.courseId = cid;
      history.push(e);
      persist("history");
      toast("Partie enregistrée");
      go("stats", {}, true);
    });
  };

  // =====================================================================
  // Démarrage
  // =====================================================================
  var start = { name: "home", params: {} };
  history_replace(start);
  show(start);
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    // Mise à jour : on vérifie à chaque retour sur l'appli, et on recharge dès qu'une nouvelle version prend la main
    // (pas pendant une partie : on attend que tu quittes l'écran de jeu)
    var hadCtrl = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) {
      document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") reg.update().catch(function () {}); });
    }).catch(function () {});
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!hadCtrl) return;
      hadCtrl = false;
      if (current.name !== "play") location.reload();
      else updateWaiting = true;
    });
  }
})();
