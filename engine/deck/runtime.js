/* Shared composition runtime for the deck. build.mjs inlines this file before the slide scripts. Plain ES5 so the
   page needs no build step. Tokens in double underscores are replaced by build.mjs from slide/src/deck.json.
   Sources: references/deck/click-timing.md (beats) and references/deck/live-motion.md (playthrough). */
window.__timelines = window.__timelines || {};
window.__holds = {};
window.__errors = [];

var live = (function () {
  try { return window.top !== window && !!window.top.document.querySelector("hyperframes-slideshow"); } catch (e) { return false; }
})();
if (live) document.documentElement.classList.add("live");

// Beats: a slide script declares one beat per click; the holds are measured from where each beat's last tween ends.
function beats(id, tl) {
  var marks = [tl.getChildren(false, true, true).length], n = 1;
  function beat(k) {
    if (k === 1 && n === 1) return;
    if (k !== n + 1) throw new Error(id + ": beat(" + k + ") follows beat(" + n + ")");
    marks.push(tl.getChildren(false, true, true).length); n = k;
  }
  beat.done = function (expected) {
    var kids = tl.getChildren(false, true, true), holds = [], prev = 0;
    marks.forEach(function (m, i) {
      var group = kids.slice(m, i + 1 < marks.length ? marks[i + 1] : kids.length)
        .filter(function (c) { return c.totalDuration() < 60; });
      if (!group.length) throw new Error(id + ": beat " + (i + 1) + " has no tween");
      if (i > 0) {
        var first = Math.min.apply(null, group.map(function (c) { return c.startTime(); }));
        group.forEach(function (c) { c.startTime(c.startTime() + prev - first); });
      }
      var end = Math.max.apply(null, group.map(function (c) { return c.startTime() + c.totalDuration(); }));
      prev = Math.round((Math.max(end, prev) + 0.05) * 1000) / 1000;
      holds.push(prev);
    });
    if (expected && JSON.stringify(expected) !== JSON.stringify(holds)) console.warn("[holds] " + id + " is stale: rebuild");
    return { holds: holds, duration: Math.ceil((prev + 0.4) * 8) / 8 };  // eighths add up exactly
  };
  return beat;
}

// Playthrough: in the presented deck a stand-in clock replays each beat at real speed; stills and checks stay seek-only.
var ENTRY_SPEED = __ENTRY_SPEED__, STEP_SPEED = __STEP_SPEED__;
function motionWindow(tl, from, t) {
  var a = t, b = from;
  tl.getChildren(false, true, true).forEach(function (c) {
    var s = c.startTime(), d = c.totalDuration(), e = s + d;
    if (s <= 0.001 && d >= tl.duration() * 0.9) return;
    if (e <= from || s >= t) return;
    a = Math.min(a, Math.max(s, from));
    b = Math.max(b, Math.min(e, t));
  });
  return a < b ? [a, b] : null;
}
var current = null;
window.__live = { tl: {}, current: function () { return current; } };
function follow(id, tl, t, dur) {
  if (t <= 0.0005 || t >= dur - 0.0005) { gsap.killTweensOf(tl); tl.time(t); return; }
  var entering = current !== id;
  var back = entering && current !== null &&
    +document.getElementById(id).dataset.start < +document.getElementById(current).dataset.start;
  current = id;
  gsap.killTweensOf(tl);
  var from = entering ? 0 : tl.time();
  if (back || t <= from) { tl.time(t); return; }
  var w = motionWindow(tl, from, t);
  if (!w) { tl.time(t); return; }
  tl.time(w[0]);
  gsap.to(tl, { time: w[1], duration: (w[1] - w[0]) / (entering ? ENTRY_SPEED : STEP_SPEED), ease: "none",
    onComplete: function () { tl.time(t); } });
}
function register(id, tl, dur) {
  window.__live.tl[id] = tl;
  if (!live) { window.__timelines[id] = tl; return; }
  var clock = gsap.timeline({ paused: true });
  clock.to({}, { duration: dur });
  var seek = clock.totalTime;
  clock.totalTime = function (t) {
    var r = seek.apply(clock, arguments);
    if (arguments.length) follow(id, tl, clock.time(), clock.duration());
    return r;
  };
  window.__timelines[id] = clock;
}

// Label k of a slide (the numbered note, legend item or label of the text column, id "<slide>-lab<k>"): lands with its beat.
// Call it in the beat that explains the label: lab(tl, id, 2); an optional position works like any tween position.
function lab(tl, id, k, pos) {
  return tl.fromTo("#" + id + "-lab" + k, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, pos);
}

// One slide: build its timeline from the slide's own script. A script that throws is reported (window.__errors) and
// the slide still registers an empty timeline, so one broken slide never stops the others.
function slide(id, script, expected) {
  var tl = gsap.timeline({ paused: true }), dur = 1;
  try {
    var beat = beats(id, tl);
    // The header entrance is part of beat 1, so beat 1 cannot end before it has landed.
    tl.fromTo("#" + id + " .pq-head, #" + id + " .pq-key", { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0);
    script(tl, beat, id);
    var m = beat.done(expected);
    window.__holds[id] = m;
    dur = m.duration;
  } catch (e) {
    window.__errors.push(id + ": " + (e && e.message || e));
    console.error("[slide " + id + "]", e);
    tl.fromTo("#" + id + " .pq-head, #" + id + " .pq-key", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0);
  }
  tl.to({}, { duration: dur }, 0);  // length spacer: the timeline is as long as the slide
  register(id, tl, dur);
}
