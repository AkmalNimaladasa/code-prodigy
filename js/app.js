// Code Prodigy — game engine (no build step, no server, $0)
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return d.toLocaleDateString('en-CA'); };
const today = () => dayKey(0);
const daysBetween = (a, b) => { const p = s => { const [y, m, d] = String(s).split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); };

// ---------- state ----------
const KEY = 'codeprodigy.v1';
const DEFAULTS = () => ({ xp: 0, gems: 0, streak: 0, lastDay: null, done: {}, daily: {}, best: 0, sound: true, wrong: [], badges: [], perfect: 0, codeSolved: 0, freeze: 0, hat: null, hats: [], chests: [], chestDay: null, q: null, labPaid: [] });
// merge a saved/restored object onto defaults, fixing wrong types so a bad save can't brick the app
function normalize(o) {
  const d = DEFAULTS(), r = Object.assign(d, o && typeof o === 'object' && !Array.isArray(o) ? o : {});
  ['xp', 'gems', 'streak', 'best', 'perfect', 'codeSolved', 'freeze'].forEach(k => { r[k] = Math.max(0, Math.floor(Number(r[k]))) || 0; });
  ['wrong', 'badges', 'hats', 'chests', 'labPaid'].forEach(k => { if (!Array.isArray(r[k])) r[k] = []; });
  ['done', 'daily'].forEach(k => { if (!r[k] || typeof r[k] !== 'object' || Array.isArray(r[k])) r[k] = {}; });
  if (r.q && (typeof r.q !== 'object' || !Array.isArray(r.q.claimed) || !Array.isArray(r.q.pick))) r.q = null;
  r.sound = r.sound !== false;
  Object.keys(r).forEach(k => { if (k.startsWith('lab_') && Array.isArray(r[k])) r[k].forEach(i => { const pk = k + ':' + i; if (!r.labPaid.includes(pk)) r.labPaid.push(pk); }); });
  return r;
}
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
const S = normalize(saved);
const Cloud = window.Cloud || null;
let lastJ = '';
// save locally every time; when logged in, also queue a cloud sync (only if something changed)
const save = () => { const j = JSON.stringify(S); if (j === lastJ) return; lastJ = j; localStorage.setItem(KEY, j); if (Cloud && Cloud.user) Cloud.queue(S); };
const replaceState = o => { const n = normalize(o); Object.keys(S).forEach(k => delete S[k]); Object.assign(S, n); lastJ = JSON.stringify(S); localStorage.setItem(KEY, lastJ); };
const lvlOf = xp => Math.floor(Math.sqrt(xp / 40)) + 1;
const lvlXp = l => 40 * (l - 1) * (l - 1);
const RANKS = [[1, 'Newbie 🐣'], [3, 'Script Kiddie 🧒'], [6, 'Junior Dev 💻'], [10, 'Developer ⚙️'], [15, 'Senior Engineer 🛠️'], [21, 'Staff Engineer 🏛️'], [28, 'AI Engineer 🤖'], [36, 'Principal 🧠'], [45, 'Prodigy ⚡'], [60, 'Legend 👑']];
const rankOf = l => RANKS.filter(r => l >= r[0]).pop()[1];
const DAILY_GOAL = 50;

// on open: if days were missed, spend one freeze per missed day or break the streak
function checkStreak() {
  if (!S.lastDay || !S.streak) return;
  const gap = daysBetween(S.lastDay, today()); if (!(gap > 1)) return;
  const missed = gap - 1;
  if (S.freeze >= missed) { S.freeze -= missed; S.lastDay = dayKey(-1); toast(`🧊 Streak freeze used${missed > 1 ? ' ×' + missed : ''}!`); }
  else S.streak = 0;
}
// on activity (finishing a lesson): extend the streak
function touchStreak() {
  const t = today(); if (S.lastDay === t) return;
  S.streak = S.lastDay === dayKey(-1) ? S.streak + 1 : 1;
  S.lastDay = t; S.best = Math.max(S.best, S.streak);
}

// ---------- sound (Web Audio synth — no files) ----------
let AC;
function tone(freq, dur, type = 'sine', vol = .15, when = 0, slide) {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur);
  } catch (e) {}
}
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const SFX = {
  tap: () => tone(600, .05, 'triangle', .08),
  pop: () => tone(420, .09, 'sine', .12, 0, 900),
  correct: () => { tone(660, .12, 'sine', .18); tone(990, .2, 'sine', .18, .09); buzz(20); },
  wrong: () => { tone(220, .25, 'sawtooth', .1, 0, 110); buzz([40, 40, 40]); },
  combo: n => { [0, 1, 2].forEach(i => tone(520 * Math.pow(1.26, i + Math.min(n, 6) / 2), .1, 'square', .07, i * .06)); },
  complete: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .16, i * .11)); buzz([30, 50, 30, 50, 80]); },
  levelup: () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .22, 'square', .09, i * .08)); buzz(200); },
  coin: () => { tone(988, .07, 'square', .08); tone(1319, .25, 'square', .08, .07); },
  chest: () => { tone(200, .3, 'triangle', .15, 0, 500); [784, 988, 1319, 1568].forEach((f, i) => tone(f, .25, 'square', .07, .3 + i * .07)); buzz([20, 30, 60]); },
  run: () => tone(300, .15, 'sine', .08, 0, 600),
  badge: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .3, 'sine', .12, i * .1)); },
};

// ---------- fx ----------
function confetti(n = 120) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
  const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#58cc02', '#1cb0f6', '#ff9600', '#ff4b4b', '#ce82ff', '#ffc800'];
  const P = Array.from({ length: n }, () => ({ x: c.width / 2, y: c.height / 3, vx: (Math.random() - .5) * 16, vy: Math.random() * -15 - 4, s: Math.random() * 8 + 5, c: cols[Math.random() * 6 | 0], r: Math.random() * 6, round: Math.random() < .3 }));
  let f = 0; (function loop() {
    x.clearRect(0, 0, c.width, c.height);
    P.forEach(p => { p.vy += .38; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; if (p.round) { x.beginPath(); x.arc(0, 0, p.s / 2.5, 0, 7); x.fill(); } else x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
    if (++f < 150) requestAnimationFrame(loop); else c.remove();
  })();
}
function toast(msg) {
  let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg; box.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 2800);
}
function flyXP(txt) { const f = document.createElement('div'); f.className = 'fly'; f.textContent = txt; document.body.appendChild(f); setTimeout(() => f.remove(), 1200); }
function banner(txt) { const b = document.createElement('div'); b.className = 'banner'; b.innerHTML = txt; document.body.appendChild(b); setTimeout(() => b.remove(), 1300); }
function flash(kind) { document.body.classList.remove('flash-good', 'flash-bad'); void document.body.offsetWidth; document.body.classList.add('flash-' + kind); setTimeout(() => document.body.classList.remove('flash-' + kind), 600); }
function countUp(el, to, ms = 900) { const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / ms); el.textContent = '+' + Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }

// ---------- Bit, the mascot ----------
const HATS = [['cap', '🧢', 'Cap', 40], ['phones', '🎧', 'Headphones', 60], ['grad', '🎓', 'Grad cap', 90], ['top', '🎩', 'Top hat', 120], ['party', '🥳', 'Party mode', 150], ['crown', '👑', 'Crown', 250]];
const BOT_BODY = '<line x1="50" y1="19" x2="50" y2="8" stroke="#3f9a00" stroke-width="4" stroke-linecap="round"/><circle class="ant" cx="50" cy="7" r="5.5" fill="#ffc800"/>' +
  '<rect x="3" y="45" width="12" height="24" rx="6" fill="#3f9a00"/><rect x="85" y="45" width="12" height="24" rx="6" fill="#3f9a00"/>' +
  '<rect x="11" y="17" width="78" height="72" rx="32" fill="#58cc02"/><path d="M14 64c4 18 18 25 36 25s32-7 36-25c-6 12-18 18-36 18S20 76 14 64z" fill="#46a302"/>' +
  '<ellipse cx="31" cy="27" rx="13" ry="5.5" fill="#fff" opacity=".35" transform="rotate(-20 31 27)"/><rect x="21" y="33" width="58" height="41" rx="19" fill="#0e1b33"/>';
const FACES = {
  idle: '<g class="eyes f"><ellipse cx="39" cy="51" rx="5" ry="7"/><ellipse cx="61" cy="51" rx="5" ry="7"/></g><path class="ln" d="M44 63q6 5 12 0"/>',
  happy: '<path class="ln eyes" d="M33 54q6-9 12 0M55 54q6-9 12 0"/><path class="f" d="M40 60q10 11 20 0z"/>',
  sad: '<g class="f"><ellipse cx="39" cy="54" rx="4.5" ry="5"/><ellipse cx="61" cy="54" rx="4.5" ry="5"/></g><path class="ln" d="M32 44l10 3M68 44l-10 3M44 67q6-5 12 0"/>',
  wow: '<g class="eyes f"><circle cx="39" cy="50" r="7"/><circle cx="61" cy="50" r="7"/></g><g fill="#0e1b33"><circle cx="41" cy="48" r="2.4"/><circle cx="63" cy="48" r="2.4"/></g><ellipse class="f" cx="50" cy="65" rx="4" ry="4.5"/>',
};
function bot(mood = 'idle', size = 88) {
  const h = HATS.find(x => x[0] === S.hat);
  return `<span class="bot m-${mood}" style="--s:${size}px"><span class="bi">${h ? `<i class="hat hat-${h[0]}">${h[1]}</i>` : ''}<svg viewBox="0 0 100 100" aria-hidden="true">${BOT_BODY}${FACES[mood]}</svg></span></span>`;
}
const ring = (pct, size, stroke, color, inner) => `<span class="ring" style="--sz:${size}px"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="${stroke}"/><circle cx="20" cy="20" r="16" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${Math.max(0, Math.min(100, pct)) * 1.0053} 101" transform="rotate(-90 20 20)"/></svg><b>${inner}</b></span>`;

// ---------- daily quests ----------
const QUESTS = [
  ['xp', '⚡', 'Earn 60 XP', 60, q => S.daily[q.day] || 0],
  ['lessons', '📚', 'Finish 2 lessons', 2, q => q.lessons],
  ['combo', '🔥', 'Hit a 5x combo', 5, q => q.combo],
  ['correct', '✅', 'Get 15 answers right', 15, q => q.correct],
  ['perfect', '💎', 'Finish a lesson with no mistakes', 1, q => q.perfect],
  ['code', '⌨️', 'Solve 2 code challenges', 2, q => q.code],
];
function Q() {
  const t = today();
  if (!S.q || S.q.day !== t) {
    const seed = Math.abs([...t].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7));
    const rest = [1, 2, 3, 4, 5].sort((a, b) => ((a * 7919 + seed) % 101) - ((b * 7919 + seed) % 101));
    S.q = { day: t, lessons: 0, combo: 0, correct: 0, perfect: 0, code: 0, claimed: [], pick: [0, rest[0], rest[1]] };
  }
  return S.q;
}
function qInc(k, n = 1) { const q = Q(); if (k === 'combo') q.combo = Math.max(q.combo, n); else q[k] += n; }
function questList() { const q = Q(); return q.pick.map(i => { const [id, ic, name, goal, f] = QUESTS[i]; const v = Math.min(goal, f(q)); return { id, ic, name, goal, v, done: v >= goal, claimed: q.claimed.includes(id) }; }); }
function payQuests(delay = 1400) {
  const q = Q(); let n = 0;
  questList().forEach(x => {
    if (x.done && !x.claimed) { q.claimed.push(x.id); S.gems += 15; const d = delay + n++ * 900; setTimeout(() => { SFX.coin(); toast(`<b>${x.ic} Quest complete!</b><br>${esc(x.name)} · +15 💎`); }, d); }
  });
  if (n && q.claimed.length === q.pick.length && !q.allPaid) { q.allPaid = 1; S.gems += 30; setTimeout(() => { SFX.badge(); confetti(90); toast('<b>🏆 All daily quests done!</b><br>Bonus +30 💎'); }, delay + n * 900); }
  save();
}

// ---------- achievements ----------
const BADGES = [
  ['first', '👶', 'Hello World', 'Finish your first lesson', () => Object.keys(S.done).length >= 1],
  ['l10', '📚', 'Bookworm', 'Finish 10 lessons', () => Object.keys(S.done).length >= 10],
  ['l30', '🎓', 'Graduate', 'Finish 30 lessons', () => Object.keys(S.done).length >= 30],
  ['s3', '🔥', 'On Fire', '3-day streak', () => S.streak >= 3],
  ['s7', '🌋', 'Unstoppable', '7-day streak', () => S.streak >= 7],
  ['s30', '☄️', 'Machine', '30-day streak', () => S.streak >= 30],
  ['code10', '⌨️', 'Coder', 'Solve 10 coding challenges', () => S.codeSolved >= 10],
  ['code40', '🧙', 'Code Wizard', 'Solve 40 coding challenges', () => S.codeSolved >= 40],
  ['perf', '💎', 'Flawless', 'Finish a lesson with no mistakes', () => S.perfect >= 1],
  ['perf10', '🏆', 'Perfectionist', '10 flawless lessons', () => S.perfect >= 10],
  ['py', '🐍', 'Pythonista', 'Complete the Python track', () => trackDone('py')],
  ['js', '⚡', 'JS Ninja', 'Complete JavaScript', () => trackDone('js')],
  ['java', '☕', 'Java Jedi', 'Complete Java', () => trackDone('java')],
  ['ts', '🛡️', 'Type Safe', 'Complete TypeScript', () => trackDone('ts')],
  ['ml', '🧠', 'ML Engineer', 'Complete Machine Learning', () => trackDone('ml')],
  ['ai', '🤖', 'AI Engineer', 'Complete AI Engineering', () => trackDone('ai')],
  ['fde', '🎯', 'Forward Deployed', 'Complete Forward Deployed', () => trackDone('fde')],
  ['lv10', '⭐', 'Level 10', 'Reach level 10', () => lvlOf(S.xp) >= 10],
  ['all', '👑', 'Software Prodigy', 'Complete EVERY track', () => COURSE.tracks.every(t => trackDone(t.id))],
];
const trackDone = id => { const t = COURSE.tracks.find(x => x.id === id); return t && t.lessons.every(l => S.done[l.id]); };
function checkBadges() {
  BADGES.forEach(([id, ic, name]) => {
    if (!S.badges.includes(id) && BADGES.find(b => b[0] === id)[4]()) {
      S.badges.push(id); S.gems += 25; save();
      setTimeout(() => { SFX.badge(); toast(`<b>${ic} Badge unlocked!</b><br>${name} · +25 💎`); }, 900);
    }
  });
}

// ---------- runtimes (loaded lazily from CDN, cached offline by the SW) ----------
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not download ' + src + ' — check your internet (only needed once).')); document.head.appendChild(s); });
let pyP, sqlP, babelP;
function getPy() {
  return pyP = pyP || loadScript('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js').then(() => loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' })).catch(e => { pyP = null; throw e; });
}
async function runPy(code, tests) {
  const py = await getPy();
  let out = '';
  py.setStdout({ batched: s => out += s + '\n' }); py.setStderr({ batched: s => out += s + '\n' });
  try {
    py.globals.set('__src', code + (tests ? '\n\n' + tests : ''));
    await py.runPythonAsync('__g = {"__name__": "__main__"}\nexec(__src, __g)');
    return { out: out.trimEnd(), ok: true };
  } catch (e) {
    const msg = String(e.message || e).trim().split('\n');
    const i = msg.findIndex(l => l.includes('File "<string>"'));
    return { out: out.trimEnd(), ok: false, err: (i >= 0 ? msg.slice(i) : msg.slice(-3)).join('\n').replace(/File "<string>", /g, '') };
  }
}
async function runJs(code, tests, ts) {
  let src = code + (tests ? '\n;' + tests : '');
  if (ts) {
    babelP = babelP || loadScript('https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.4/babel.min.js').catch(e => { babelP = null; throw e; });
    await babelP;
    try { src = Babel.transform(src, { presets: ['typescript'], filename: 'main.ts' }).code; }
    catch (e) { return { ok: false, out: '', err: e.message.split('\n')[0] }; }
  }
  const logs = [];
  const fmt = a => typeof a === 'string' ? a : (() => { try { return JSON.stringify(a); } catch (e) { return String(a); } })();
  const con = { log: (...a) => logs.push(a.map(fmt).join(' ')), error: (...a) => logs.push(a.map(fmt).join(' ')), warn: (...a) => logs.push(a.map(fmt).join(' ')) };
  const assert = (c, m) => { if (!c) throw new Error('Test failed: ' + (m || '')); };
  try {
    const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
    await Promise.race([new AsyncFn('console', 'assert', src)(con, assert), new Promise((_, no) => setTimeout(() => no(new Error('Timed out (infinite loop?)')), 4000))]);
    return { ok: true, out: logs.join('\n') };
  } catch (e) { return { ok: false, out: logs.join('\n'), err: (e && e.name && e.name !== 'Error' ? e.name + ': ' : '') + (e && e.message || e) }; }
}
async function runSql(code, setup) {
  sqlP = sqlP || loadScript('https://cdn.jsdelivr.net/npm/sql.js@1.11.0/dist/sql-wasm.js').then(() => initSqlJs({ locateFile: f => 'https://cdn.jsdelivr.net/npm/sql.js@1.11.0/dist/' + f })).catch(e => { sqlP = null; throw e; });
  const SQL = await sqlP, db = new SQL.Database();
  try {
    db.run(setup); const r = db.exec(code); const last = r[r.length - 1];
    const rows = last ? last.values : [];
    const table = last ? '<table class="sqlt"><tr>' + last.columns.map(c => `<th>${esc(c)}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map(v => `<td>${esc(v)}</td>`).join('') + '</tr>').join('') + '</table>' : '(no rows)';
    return { ok: true, rows, html: table };
  } catch (e) { return { ok: false, err: e.message }; } finally { db.close(); }
}

// ---------- routing ----------
let tab = 'learn';
function render() {
  checkStreak(); Q(); save();
  document.body.classList.remove('in-player');
  const h = location.hash.slice(1);
  if (h.startsWith('track/')) return renderTrack(h.slice(6));
  if (h.startsWith('play/')) return startLesson(h.slice(5));
  if (h === 'review') return startReview();
  if (h === 'account' || h.startsWith('account?')) { tab = 'profile'; return renderAccount(); }
  tab = ['profile', 'badges', 'shop'].includes(h) ? h : 'learn';
  ({ learn: renderHome, profile: renderProfile, badges: renderBadges, shop: renderShop })[tab]();
}
addEventListener('hashchange', render);
const go = h => { location.hash = h; };

function topbar() {
  const l = lvlOf(S.xp), d = S.daily[today()] || 0, hot = d > 0;
  return `<header class="top">
    <a class="brand" href="#">${bot('idle', 34)}<b>Code<span>Prodigy</span></b></a>
    <div class="chips">
      <span class="chip-s streak ${hot ? 'hot' : ''}" title="Day streak">🔥<b>${S.streak}</b></span>
      <span class="chip-s gem" title="Gems">💎<b>${S.gems}</b></span>
      <span class="chip-s lv" title="Level">⭐<b>${l}</b></span>
      <button class="chip-s ico" id="snd" aria-label="Sound">${S.sound ? '🔊' : '🔇'}</button>
    </div>
  </header>`;
}
function nav() {
  const i = (id, ic, lb) => `<a href="#${id === 'learn' ? '' : id}" class="${tab === id ? 'on' : ''}"><span>${ic}</span>${lb}</a>`;
  return `<nav class="nav">${i('learn', '🗺️', 'Learn')}${i('badges', '🏅', 'Badges')}${i('shop', '🛍️', 'Shop')}${i('profile', '🤖', 'Me')}</nav>`;
}
function shell(inner) {
  const d = document.createElement('div'); d.id = 'app'; d.innerHTML = topbar() + `<main class="page">${inner}</main>` + nav();
  $('#app').replaceWith(d);
  $('#snd').onclick = () => { S.sound = !S.sound; save(); SFX.tap(); render(); };
  return d;
}

// ---------- home ----------
function trackProgress(t) { const n = t.lessons.filter(l => S.done[l.id]).length; return [n, t.lessons.length]; }
function greeting() {
  const h = new Date().getHours(), d = S.daily[today()] || 0, n = Object.keys(S.done).length;
  if (!n) return "Hi, I'm <b>Bit</b>! 👋 I'll be your coding buddy. Tap the green button and let's write your first line of code.";
  if (d >= DAILY_GOAL) return pick(["Daily goal smashed! 🎯 Anything more today is bonus brain power.", "You're on fire today. Want to grab a quest bonus too? 💎"]);
  if (S.streak >= 3) return `🔥 <b>${S.streak}-day streak!</b> Don't let it die — one quick lesson keeps it alive.`;
  return pick([`Good ${h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'}! ${DAILY_GOAL - d} XP to hit today's goal. Let's go!`, "Fun fact: every expert was once a beginner who didn't quit. 💪", "Ready for a quick 3-minute lesson? I'll cheer. Loudly. 📣"]);
}
function renderHome() {
  const l = lvlOf(S.xp), pct = (S.xp - lvlXp(l)) / (lvlXp(l + 1) - lvlXp(l)) * 100;
  const next = COURSE.tracks.map(t => [t, t.lessons.find(x => !S.done[x.id])]).find(x => x[1]);
  const d = S.daily[today()] || 0, wrongN = S.wrong.length;
  const qs = questList(), qDone = qs.filter(x => x.done).length;
  const root = shell(`
    <section class="hero" style="--c:${next ? next[0].color : '#ffc800'}">
      <div class="hero-top">
        <div class="mascot-wrap">${bot(Object.keys(S.done).length ? 'happy' : 'wow', 96)}</div>
        <div class="bubble">${greeting()}</div>
      </div>
      <div class="hero-stats">
        ${ring(d / DAILY_GOAL * 100, 64, 5, d >= DAILY_GOAL ? '#58cc02' : '#ffc800', d >= DAILY_GOAL ? '✓' : `${Math.min(d, DAILY_GOAL)}`)}
        <div class="hs-txt"><small>Daily goal · ${Math.min(d, DAILY_GOAL)}/${DAILY_GOAL} XP</small>
          <b>${rankOf(l)}</b>
          <div class="bar xpbar"><i style="width:${pct}%"></i></div>
          <small>Level ${l} · ${lvlXp(l + 1) - S.xp} XP to level ${l + 1}</small></div>
      </div>
      ${next ? `<button class="btn primary wide cta" id="cont"><span class="cta-ic">${next[0].icon}</span><span class="cta-t"><small>${next[0].name === 'Start Here' && !Object.keys(S.done).length ? 'START YOUR JOURNEY' : 'CONTINUE'}</small>${esc(next[1].name)}</span><span class="cta-go">▶</span></button>` : '<div class="crown">👑 You finished everything. Legend.</div>'}
      ${wrongN ? `<button class="btn ghost wide" data-h="review">🔁 Fix your mistakes <span class="pill">${wrongN}</span></button>` : ''}
    </section>
    <section class="card quests">
      <div class="sec-h"><h2>Daily quests</h2><span class="muted">${qDone}/3 · +15 💎 each</span></div>
      ${qs.map(x => `<div class="quest ${x.done ? 'done' : ''}"><span class="qi">${x.ic}</span><div class="qt"><b>${esc(x.name)}</b><div class="bar"><i style="width:${x.v / x.goal * 100}%"></i></div></div><span class="qv">${x.done ? '✅' : `${x.v}/${x.goal}`}</span></div>`).join('')}
    </section>
    <div class="sec-h"><h2>Your path to Prodigy</h2><span class="muted">${COURSE.tracks.length} worlds</span></div>
    <div class="tracks">${COURSE.tracks.map((t, i) => { const [n, m] = trackProgress(t); const cur = next && next[0] === t; return `
      <button class="track ${n === m ? 'full' : ''} ${cur ? 'cur' : ''}" data-h="track/${t.id}" style="--c:${t.color};--d:${i * 40}ms">
        ${cur ? '<span class="here">YOU ARE HERE</span>' : ''}
        <span class="tw">WORLD ${i + 1}</span>
        <span class="ti">${t.icon}</span>
        <b>${esc(t.name)}</b><small>${esc(t.desc)}</small>
        <span class="tp"><span class="bar"><i style="width:${n / m * 100}%"></i></span><em>${n === m ? '👑' : n + '/' + m}</em></span>
      </button>`; }).join('')}</div>
    <p class="tip">🖥️ = best on a PC. Everything else works on your phone.</p>`);
  root.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) { SFX.tap(); go(b.dataset.h); } });
  const c = $('#cont', root); if (c) c.onclick = () => { SFX.pop(); go('play/' + next[1].id); };
  $('.mascot-wrap', root).onclick = () => { SFX.pop(); const b = $('.bubble', root); b.innerHTML = greeting(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); $('.bot', root).classList.add('jump'); setTimeout(() => $('.bot', root) && $('.bot', root).classList.remove('jump'), 600); };
}

function renderTrack(id) {
  const t = COURSE.tracks.find(x => x.id === id); if (!t) return go('');
  let unlocked = true, nodes = '';
  const [n, m] = trackProgress(t);
  t.lessons.forEach((l, i) => {
    const done = S.done[l.id], open = unlocked; if (!done) unlocked = false;
    const cur = open && !done, hasLab = l.items.some(x => x.t === 'lab');
    const x = Math.sin(i * 1.15) * 78;
    nodes += `<div class="node-wrap" style="--x:${x}px">
      ${cur ? `<div class="start-tag">START</div>` : ''}
      <button class="node ${done ? 'done' : open ? 'open' : 'locked'}" data-l="${l.id}" ${open || done ? '' : 'data-locked="1"'}>
        <span class="dot">${done ? (done.perfect ? '💎' : '⭐') : open ? t.icon : '🔒'}</span></button>
      <span class="nl">${esc(l.name)}${hasLab ? ' 🖥️' : ''}</span>
      ${cur ? `<div class="side-bot" style="${x > 0 ? 'right:auto;left:-96px' : ''}">${bot('happy', 64)}</div>` : ''}
    </div>`;
    if ((i + 1) % 3 === 0 && i < t.lessons.length - 1) {
      const cid = t.id + ':' + i, ready = t.lessons.slice(0, i + 1).every(x => S.done[x.id]), got = S.chests.includes(cid);
      nodes += `<div class="node-wrap" style="--x:${Math.sin((i + .5) * 1.15) * -60}px"><button class="chest ${got ? 'got' : ready ? 'ready' : ''}" data-c="${cid}" ${ready && !got ? '' : 'data-cl="1"'}>${got ? '📭' : '🎁'}</button></div>`;
    }
  });
  const root = shell(`
    <button class="back" data-h="">← All worlds</button>
    <div class="thead" style="--c:${t.color}">
      <span class="th-ic">${t.icon}</span><div><h1>${esc(t.name)}</h1><p>${esc(t.desc)}</p>
      <div class="bar"><i style="width:${n / m * 100}%"></i></div><small>${n}/${m} lessons ${n === m ? '· 👑 COMPLETE' : ''}</small></div>
    </div>
    <div class="path" style="--c:${t.color}">${nodes}<div class="node-wrap"><div class="goalflag ${n === m ? 'won' : ''}">🏆</div><span class="nl">${n === m ? 'World conquered!' : 'Finish line'}</span></div></div>`);
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-h]'); if (b) { SFX.tap(); return go(b.dataset.h); }
    const c = e.target.closest('[data-c]');
    if (c) { if (c.dataset.cl) { SFX.wrong(); return toast(S.chests.includes(c.dataset.c) ? 'Already opened 📭' : '🎁 Finish the 3 lessons above to unlock this chest'); } return openChest(c.dataset.c); }
    const nd = e.target.closest('[data-l]'); if (!nd) return;
    if (nd.dataset.locked) { SFX.wrong(); nd.classList.add('shake'); setTimeout(() => nd.classList.remove('shake'), 400); return toast('🔒 Finish the previous lesson first'); }
    SFX.pop(); go('play/' + nd.dataset.l);
  });
  const cur = $('.start-tag', root); if (cur) setTimeout(() => cur.parentElement.scrollIntoView({ block: 'center', behavior: 'smooth' }), 250);
}
function openChest(cid) {
  if (S.chests.includes(cid)) return;
  const g = pick([15, 20, 25, 30, 40, 50]), xp = pick([0, 0, 20, 30]);
  S.chests.push(cid); S.gems += g; if (xp) { S.xp += xp; S.daily[today()] = (S.daily[today()] || 0) + xp; } save();
  const o = document.createElement('div'); o.className = 'modal';
  o.innerHTML = `<div class="mbox"><div class="chest-big">🎁</div><h2>Treasure chest!</h2><div class="loot"><span>+${g} 💎</span>${xp ? `<span>+${xp} XP</span>` : ''}</div><button class="btn primary wide">Sweet!</button></div>`;
  document.body.appendChild(o); SFX.chest(); setTimeout(() => { $('.chest-big', o).textContent = '💰'; confetti(110); }, 600);
  $('button', o).onclick = () => { SFX.tap(); o.remove(); render(); };
}

// ---------- lesson player ----------
let P = null;
function findLesson(id) { for (const t of COURSE.tracks) for (const l of t.lessons) if (l.id === id) return [t, l]; return []; }
function startLesson(id) {
  const [t, l] = findLesson(id); if (!l) return go('');
  P = { t, l, items: l.items.map((it, i) => Object.assign({ _k: id + ':' + i }, it)), i: 0, combo: 0, maxCombo: 0, mistakes: 0, right: 0, xp: 0, retry: [], t0: Date.now() };
  playItem();
}
function startReview() {
  const items = [];
  S.wrong = S.wrong.filter(k => { const [lid, i] = String(k).split(':'); const l = findLesson(lid)[1]; return l && l.items[i] && l.items[i].t !== 'learn' && l.items[i].t !== 'lab'; }); save();
  S.wrong.slice(-15).forEach(k => { const [lid, i] = k.split(':'); const [t, l] = findLesson(lid); if (l && l.items[i]) items.push(Object.assign({ _k: k, _t: t }, l.items[i])); });
  if (!items.length) return go('');
  P = { t: { name: 'Review', color: '#ce82ff', lang: 'py', id: 'review' }, l: { id: 'review', name: 'Mistake review' }, items: shuffle(items), i: 0, combo: 0, maxCombo: 0, mistakes: 0, right: 0, xp: 0, retry: [], review: true, t0: Date.now() };
  playItem();
}
function playerShell(body, foot, mood = 'idle') {
  const pct = P.i / (P.items.length) * 100;
  const d = document.createElement('div'); d.id = 'app'; d.className = 'player'; d.style.setProperty('--c', P.t.color);
  document.body.classList.add('in-player');
  d.innerHTML = `<header class="ptop"><button class="ico" id="quit" aria-label="Quit">✕</button><div class="bar big pbar"><i style="width:${Math.max(4, pct)}%"></i></div>
    <span class="combo ${P.combo >= 2 ? 'on' : ''} ${P.combo >= 5 ? 'hot' : ''}">🔥<b>${P.combo}</b></span></header>
    <main class="pbody">${body}</main><footer class="pfoot" id="foot">${foot || ''}</footer>`;
  $('#app').replaceWith(d);
  $('#quit').onclick = () => { if (P.i === 0 || confirm('Quit this lesson? Progress in it will be lost.')) { SFX.tap(); go(P.review ? '' : 'track/' + P.t.id); } };
  return d;
}
const codeBlock = (code, lang) => code ? `<pre class="code"><code>${hl(code, lang)}</code></pre>` : '';
function hl(code, lang) {
  let s = esc(code);
  if (lang === 'html') return s.replace(/(&lt;\/?)([a-z0-9]+)/g, '$1<span class="k">$2</span>');
  const kw = 'def|return|if|elif|else|for|while|in|import|from|as|class|try|except|True|False|None|and|or|not|const|let|var|function|async|await|new|public|static|void|int|double|String|boolean|interface|type|extends|SELECT|FROM|WHERE|JOIN|ON|ORDER|BY|INSERT|INTO|VALUES|UPDATE|SET|DELETE|COUNT|DESC|this|self|print|lambda|pass';
  const cm = lang === 'sql' ? '--[^\\n]*' : lang === 'py' ? '#[^\\n]*' : '\\/\\/[^\\n]*';
  const re = new RegExp('(' + cm + ')|(&quot;.*?&quot;|`[^`]*`|\'[^\'\\n]*\')|\\b(\\d+(?:\\.\\d+)?)\\b|\\b(' + kw + ')\\b', 'g');
  return s.replace(re,
    (m, c, str, n, k) => c ? `<span class="c">${c}</span>` : str ? `<span class="s">${str}</span>` : n ? `<span class="n">${n}</span>` : `<span class="k">${k}</span>`);
}
function playItem() {
  if (P.i >= P.items.length) {
    if (P.retry.length) { P.items.push(...P.retry); P.retry = []; toast('🔁 Boss round: the ones you missed!'); }
    else return finishLesson();
  }
  const it = P.items[P.i];
  ({ learn: pLearn, mc: pMC, fill: pFill, order: pOrder, code: pCode, lab: pLab })[it.t](it);
  window.scrollTo(0, 0);
}
function next() { P.i++; playItem(); }
const tagHtml = (ic, txt) => `<div class="tag"><span>${ic}</span>${txt}</div>`;
const asker = (q, mood = 'idle') => `<div class="ask">${bot(mood, 58)}<h2 class="say">${q}</h2></div>`;

function pLearn(it) {
  const r = playerShell(`<div class="card learn pop">${tagHtml('💡', 'NEW CONCEPT')}<h2>${esc(it.h)}</h2><div class="txt">${it.b}</div>${codeBlock(it.code, P.t.lang)}</div>`, `<button class="btn primary wide" id="nx">Got it! →</button>`);
  $('#nx', r).onclick = () => { SFX.tap(); next(); };
}
const PRAISE = ['Nice!', 'Awesome!', 'Correct!', "You're a natural!", 'Big brain!', 'Prodigy move!', 'Clean!', 'Nailed it!', 'Chef\'s kiss 🤌', 'Too easy!'];
const OOPS = ['Not quite', 'So close!', 'Oops — almost', 'Plot twist!'];
function feedback(ok, it, extraHtml) {
  const f = $('#foot');
  if (ok) {
    P.combo++; P.right++; P.maxCombo = Math.max(P.maxCombo, P.combo); qInc('correct'); qInc('combo', P.combo);
    const gain = 10 + Math.min(P.combo - 1, 5) * 2; P.xp += gain;
    SFX.correct(); flash('good'); flyXP(`+${gain} XP`);
    if (P.combo >= 3) setTimeout(() => SFX.combo(P.combo), 180);
    if ([3, 5, 8, 12].includes(P.combo)) setTimeout(() => banner(`🔥 ${P.combo}x COMBO!<small>${{ 3: 'Heating up', 5: 'ON FIRE', 8: 'UNSTOPPABLE', 12: 'GODLIKE' }[P.combo]}</small>`), 150);
    if (P.review) S.wrong = S.wrong.filter(k => k !== it._k);
    f.className = 'pfoot good';
    f.innerHTML = `<div class="fb">${bot('happy', 56)}<div><b>${pick(PRAISE)}</b> <span class="xpgain">+${gain} XP${P.combo >= 3 ? ' · 🔥' + P.combo : ''}</span>${it.e ? `<p>${esc(it.e)}</p>` : ''}${extraHtml || ''}</div></div><button class="btn primary wide" id="nx">Continue →</button>`;
    const cb = $('.combo'); if (cb) { cb.querySelector('b').textContent = P.combo; cb.classList.toggle('on', P.combo >= 2); cb.classList.toggle('hot', P.combo >= 5); cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); }
  } else {
    if (P.combo >= 3) toast(`💔 ${P.combo}x combo lost`);
    P.combo = 0; P.mistakes++; SFX.wrong(); flash('bad');
    if (!S.wrong.includes(it._k)) S.wrong.push(it._k);
    if (!P.retry.includes(it) && !P.review) P.retry.push(it);
    f.className = 'pfoot bad';
    f.innerHTML = `<div class="fb">${bot('sad', 56)}<div><b>${pick(OOPS)}</b> <span class="muted">— no hearts lost, you'll see it again</span>${it.e ? `<p>${esc(it.e)}</p>` : ''}${extraHtml || ''}</div></div><button class="btn danger wide" id="nx">Got it →</button>`;
    $('.pbody').classList.add('shake'); setTimeout(() => $('.pbody') && $('.pbody').classList.remove('shake'), 400);
    const cb = $('.combo'); if (cb) cb.classList.remove('on', 'hot');
  }
  save();
  $('#nx').onclick = () => { SFX.tap(); next(); };
}
function pMC(it) {
  const order = shuffle(it.o.map((o, i) => i));
  const r = playerShell(`<div class="card pop">${tagHtml('❓', 'QUIZ')}${asker(esc(it.q))}${codeBlock(it.code, (it._t || P.t).lang)}
    <div class="opts">${order.map((i, n) => `<button class="opt" data-i="${i}" style="--d:${n * 50}ms"><kbd>${n + 1}</kbd><span>${esc(it.o[i])}</span></button>`).join('')}</div></div>`,
    `<button class="btn primary wide" id="chk" disabled>Check</button>`);
  let sel = null;
  r.querySelectorAll('.opt').forEach(b => b.onclick = () => { if (r.dataset.done) return; SFX.tap(); r.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = +b.dataset.i; $('#chk').disabled = false; });
  $('#chk').onclick = () => {
    r.dataset.done = 1; const ok = sel === it.a; $('.opts', r).classList.add('checked');
    r.querySelectorAll('.opt').forEach(b => { if (+b.dataset.i === it.a) b.classList.add('right'); else if (b.classList.contains('sel')) b.classList.add('wrongo'); });
    feedback(ok, it, ok ? '' : `<p>Answer: <b>${esc(it.o[it.a])}</b></p>`);
  };
  keyHandler = e => { const n = +e.key; if (n >= 1 && n <= order.length) r.querySelectorAll('.opt')[n - 1].click(); };
}
function pFill(it) {
  const bank = shuffle(it.a.concat(it.extra));
  const parts = it.code.split('___');
  const filled = Array(it.a.length).fill(null);
  const r = playerShell(`<div class="card pop">${tagHtml('🧩', 'FILL THE BLANKS')}${asker(esc(it.q))}<pre class="code" id="fc"></pre><div class="bank" id="bank"></div></div>`, `<button class="btn primary wide" id="chk" disabled>Check</button>`);
  const draw = () => {
    $('#fc', r).innerHTML = parts.map((p, i) => esc(p) + (i < it.a.length ? `<button class="blank ${filled[i] != null ? 'full' : ''}" data-b="${i}">${filled[i] != null ? esc(bank[filled[i]]) : '&nbsp;&nbsp;&nbsp;'}</button>` : '')).join('');
    $('#bank', r).innerHTML = bank.map((w, i) => `<button class="chip ${filled.includes(i) ? 'used' : ''}" data-w="${i}">${esc(w)}</button>`).join('');
    $('#chk').disabled = filled.includes(null);
  };
  r.addEventListener('click', e => {
    if (r.dataset.done) return;
    const w = e.target.closest('[data-w]'), b = e.target.closest('[data-b]');
    if (w && !filled.includes(+w.dataset.w)) { const s = filled.indexOf(null); if (s >= 0) { filled[s] = +w.dataset.w; SFX.pop(); draw(); } }
    if (b && filled[b.dataset.b] != null) { filled[b.dataset.b] = null; SFX.tap(); draw(); }
  });
  draw();
  $('#chk').onclick = () => { r.dataset.done = 1; const ok = filled.every((f, i) => bank[f] === it.a[i]); feedback(ok, it, ok ? '' : `<pre class="code">${esc(parts.map((p, i) => p + (i < it.a.length ? it.a[i] : '')).join(''))}</pre>`); };
}
function pOrder(it) {
  let pool = shuffle(it.lines.map((l, i) => i)); if (pool.every((v, i) => v === i) && pool.length > 1) pool.reverse();
  const picked = [];
  const r = playerShell(`<div class="card pop">${tagHtml('🔀', 'PUT IN ORDER')}${asker(esc(it.q))}<div class="olist" id="ol"></div><div class="bank col" id="op"></div></div>`, `<button class="btn primary wide" id="chk" disabled>Check</button>`);
  const draw = () => {
    $('#ol', r).innerHTML = picked.map((i, n) => `<button class="oline" data-p="${n}"><span>${n + 1}</span><code>${esc(it.lines[i])}</code></button>`).join('') || '<div class="muted ph">Tap the lines below in the right order</div>';
    $('#op', r).innerHTML = pool.map(i => `<button class="chip line" data-o="${i}"><code>${esc(it.lines[i])}</code></button>`).join('');
    $('#chk').disabled = pool.length > 0;
  };
  r.addEventListener('click', e => {
    if (r.dataset.done) return;
    const o = e.target.closest('[data-o]'), p = e.target.closest('[data-p]');
    if (o) { pool = pool.filter(x => x !== +o.dataset.o); picked.push(+o.dataset.o); SFX.pop(); draw(); }
    if (p) { pool.push(picked.splice(+p.dataset.p, 1)[0]); SFX.tap(); draw(); }
  });
  draw();
  $('#chk').onclick = () => { r.dataset.done = 1; const ok = picked.every((v, i) => v === i); feedback(ok, it, ok ? '' : `<pre class="code">${esc(it.lines.join('\n'))}</pre>`); };
}
function pLab(it) {
  const r = playerShell(`<div class="card pop lab">${tagHtml('🖥️', 'REAL-WORLD MISSION')}<h2>${esc(it.h)}</h2><div class="txt">${it.b}</div>
    <div class="links">${it.links.map(([n, u]) => `<a class="btn ghost" href="${u}" target="_blank" rel="noopener">${esc(n)} <span>↗</span></a>`).join('')}</div>
    <h3>Mission checklist <small class="muted">+2 💎 per step</small></h3><div class="steps">${it.steps.map((s, i) => `<label class="step"><input type="checkbox" data-s="${i}" ${(S['lab_' + it._k] || []).includes(i) ? 'checked' : ''}><span>${esc(s)}</span></label>`).join('')}</div>
    <p class="muted">You can finish this lesson now and come back to the mission any time — ticks are saved.</p></div>`, `<button class="btn primary wide" id="nx">Continue →</button>`);
  r.querySelectorAll('[data-s]').forEach(c => c.onchange = () => { const k = 'lab_' + it._k; S[k] = [...r.querySelectorAll('[data-s]:checked')].map(x => +x.dataset.s); const pk = k + ':' + c.dataset.s; if (c.checked && !S.labPaid.includes(pk)) { S.labPaid.push(pk); SFX.coin(); S.gems += 2; flyXP('+2 💎'); } save(); });
  $('#nx', r).onclick = () => { SFX.tap(); next(); };
}

// ---- code challenge ----
const KEYS = { py: ['Tab', '(', ')', ':', '"', '=', '[', ']', '{', '}', '+', '*', '_', '.', ',', '#', '<', '>', '%'], js: ['Tab', '(', ')', '{', '}', ';', '"', '`', '$', '=', '=>', '[', ']', '.', ',', '+', '<', '>', '!'], sql: ['*', ',', ';', "'", '(', ')', '=', '>', '<', '.', 'SELECT ', 'FROM ', 'WHERE '], html: ['<', '>', '/', '"', '=', '{', '}', ':', ';', '(', ')', '.', '#', 'Tab'] };
KEYS.ts = KEYS.js.concat([':']); KEYS.java = KEYS.js;
function pCode(it) {
  const lang = it.lang, label = { py: 'Python', js: 'JavaScript', ts: 'TypeScript', sql: 'SQL', html: 'HTML preview' }[lang];
  const draft = S['draft_' + it._k];
  const r = playerShell(`<div class="card pop">${tagHtml('⌨️', 'CODE CHALLENGE · ' + label)}${asker(it.q, 'wow')}
    <div class="editor"><div class="etop"><span>${label}</span><button class="mini" id="reset">↺ Reset</button></div>
    <textarea id="ed" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off">${esc(draft != null ? draft : it.start)}</textarea>
    <div class="keys">${KEYS[lang].map(k => `<button data-k="${esc(k)}">${k === 'Tab' ? '⇥' : esc(k.trim())}</button>`).join('')}</div></div>
    ${lang === 'html' ? '<iframe id="pv" sandbox="allow-scripts allow-same-origin"></iframe>' : ''}
    <div class="console" id="con"><span class="muted">&gt;_ Output appears here. Tap ▶ Run to test, Submit to check.</span></div>
    <div class="row"><button class="btn ghost" id="hint">💡 Hint</button><button class="btn ghost" id="sol" hidden>👀 Solution</button></div></div>`,
    `<div class="row"><button class="btn ghost" id="run">▶ Run</button><button class="btn primary grow" id="sub">Submit</button></div>`);
  const ed = $('#ed', r), con = $('#con', r);
  const fit = () => { ed.style.height = 'auto'; ed.style.height = Math.max(140, ed.scrollHeight + 4) + 'px'; };
  fit(); ed.addEventListener('input', () => { fit(); S['draft_' + it._k] = ed.value; save(); });
  const insert = txt => {
    const s = ed.selectionStart, e = ed.selectionEnd, v = ed.value;
    ed.value = v.slice(0, s) + txt + v.slice(e); ed.selectionStart = ed.selectionEnd = s + txt.length; ed.focus(); fit();
    S['draft_' + it._k] = ed.value; save();
  };
  ed.addEventListener('keydown', e => {
    if (e.key === 'Tab') { e.preventDefault(); insert('    '); }
    if (e.key === 'Enter') {
      e.preventDefault(); const v = ed.value, s = ed.selectionStart, line = v.slice(v.lastIndexOf('\n', s - 1) + 1, s);
      let ind = line.match(/^\s*/)[0]; if (/[:{(\[]\s*$/.test(line)) ind += '    '; insert('\n' + ind);
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); $('#sub').click(); }
  });
  r.querySelectorAll('[data-k]').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  r.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { SFX.tap(); insert(b.dataset.k === 'Tab' ? '    ' : b.dataset.k); });
  $('#reset', r).onclick = () => { ed.value = it.start; delete S['draft_' + it._k]; save(); fit(); };
  let fails = 0;
  $('#hint', r).onclick = () => { SFX.tap(); con.innerHTML = `<span class="hint">💡 ${esc(it.hint || 'Read the question again, step by step.')}</span>`; };
  $('#sol', r).onclick = () => { SFX.tap(); if (confirm('Show the solution? (You can study it, then type it yourself.)')) { ed.value = it.sol; fit(); con.innerHTML = '<span class="hint">Study it, then tap Submit. Try to retype it from memory next time!</span>'; } };
  const loading = msg => { con.innerHTML = `<span class="muted spin">⏳ ${msg}</span>`; };
  let busy = false;
  async function exec(submit) {
    if (busy || r.dataset.done) return; busy = true;
    SFX.run(); const code = ed.value;
    try {
      if (lang === 'py') {
        if (!window.loadPyodide) loading('Loading Python engine (first time only, ~10 MB)…'); else loading('Running…');
        const res = await runPy(code, submit ? it.tests : null);
        let out = res.out ? `<pre>${esc(res.out)}</pre>` : '';
        if (!res.ok) return show(false, out + `<pre class="err">${esc(res.err)}</pre>`, submit);
        if (!submit) return show(null, out || '<span class="muted">(ran with no output — use print() to see things)</span>');
        if (it.out != null && res.out.trim() !== it.out) return show(false, out + `<pre class="err">Expected output:\n${esc(it.out)}</pre>`, true);
        return show(true, out + (it.tests ? '<pre class="okk">✓ All tests passed</pre>' : ''), true);
      }
      if (lang === 'js' || lang === 'ts') {
        loading(lang === 'ts' && !window.Babel ? 'Loading TypeScript compiler (first time only)…' : 'Running…');
        const res = await runJs(code, submit ? it.tests : null, lang === 'ts');
        const out = res.out ? `<pre>${esc(res.out)}</pre>` : '';
        if (!res.ok) return show(false, out + `<pre class="err">${esc(res.err)}</pre>`, submit);
        if (!submit) return show(null, out || '<span class="muted">(no output — use console.log())</span>');
        if (it.out != null && res.out.trim() !== it.out) return show(false, out + `<pre class="err">Expected output:\n${esc(it.out)}</pre>`, true);
        return show(true, out + (it.tests ? '<pre class="okk">✓ All tests passed</pre>' : ''), true);
      }
      if (lang === 'sql') {
        loading('Running SQL…');
        const res = await runSql(code, it.sql);
        if (!res.ok) return show(false, `<pre class="err">${esc(res.err)}</pre>`, submit);
        if (!submit) return show(null, res.html);
        const ok = JSON.stringify(res.rows) === JSON.stringify(it.expect);
        return show(ok, res.html + (ok ? '' : `<pre class="err">Expected rows: ${esc(JSON.stringify(it.expect))}</pre>`), true);
      }
      if (lang === 'html') {
        const pv = $('#pv', r);
        await new Promise(ok => { pv.onload = ok; pv.srcdoc = '<style>body{font-family:sans-serif;color:#111;background:#fff}</style>' + code; });
        if (!submit) return show(null, '<span class="muted">Preview updated ↑ (tap things in it!)</span>');
        const d = pv.contentDocument, w = pv.contentWindow; const errs = [];
        for (const tst of it.tests) {
          const el = d.querySelector(tst[1]);
          if (tst[0] === 'exists' && !el) errs.push(`Missing ${tst[1]}`);
          if (tst[0] === 'click') el ? el.click() : errs.push(`Missing ${tst[1]}`);
          if (tst[0] === 'text' && (!el || el.textContent.trim() !== tst[2])) errs.push(`${tst[1]} should say "${tst[2]}"`);
          if (tst[0] === 'style' && (!el || w.getComputedStyle(el)[tst[2]] !== tst[3])) errs.push(`${tst[1]} ${tst[2]} isn't right yet`);
        }
        return show(!errs.length, errs.length ? `<pre class="err">${esc(errs.join('\n'))}</pre>` : '<pre class="okk">✓ Looks perfect</pre>', true);
      }
    } catch (e) { show(null, `<pre class="err">${esc(e.message)}</pre>`); } finally { busy = false; }
  }
  function show(ok, html, submit) {
    if (!r.isConnected) return; // user navigated away while it was running
    con.innerHTML = html;
    if (!submit || ok === null) return;
    if (ok) { r.dataset.done = 1; S.codeSolved++; qInc('code'); delete S['draft_' + it._k]; save(); r.querySelectorAll('#run,#sub').forEach(b => b.disabled = true); feedback(true, it); }
    else {
      fails++; SFX.wrong(); flash('bad'); P.combo = 0; const cb = $('.combo'); if (cb) cb.classList.remove('on', 'hot'); if (!S.wrong.includes(it._k)) { S.wrong.push(it._k); save(); }
      if (fails === 1) P.mistakes++;
      if (fails >= 2) $('#sol', r).hidden = false;
      toast(fails >= 2 ? '❤️ Unlimited hearts — try again, or peek at the solution' : '🐛 Bug found! Read the error and try again');
    }
  }
  $('#run').onclick = () => exec(false);
  $('#sub').onclick = () => exec(true);
}

// ---------- finish ----------
function finishLesson() {
  const perfect = P.mistakes === 0, before = lvlOf(S.xp);
  const bonus = perfect ? 15 : 5, gems = perfect ? 10 : 5, total = P.xp + bonus;
  const secs = Math.round((Date.now() - P.t0) / 1000);
  const dayBefore = S.daily[today()] || 0;
  S.xp += total; S.gems += gems; S.daily[today()] = dayBefore + total; touchStreak();
  if (!P.review) { const prev = S.done[P.l.id]; S.done[P.l.id] = { perfect: perfect || (prev && prev.perfect), at: Date.now() }; qInc('lessons'); if (perfect) qInc('perfect'); }
  if (perfect && !P.review) S.perfect++;
  const after = lvlOf(S.xp); save(); checkBadges(); payQuests(1600);
  SFX.complete(); confetti();
  const goalHit = dayBefore < DAILY_GOAL && S.daily[today()] >= DAILY_GOAL;
  const acc = P.right + P.mistakes ? Math.round(100 * P.right / (P.right + P.mistakes)) : 100;
  const d = document.createElement('div'); d.id = 'app'; d.className = 'player'; d.style.setProperty('--c', P.t.color);
  d.innerHTML = `<main class="pbody done-screen">
    <div class="rays"></div>
    <div class="win-bot">${bot('happy', 130)}</div>
    <h1>${P.review ? 'Review complete!' : perfect ? 'Flawless!' : 'Lesson complete!'}</h1>
    <p class="muted">${esc(P.l.name)}</p>
    <div class="stats3">
      <div class="s-xp"><small>TOTAL XP</small><b id="cx">+0</b></div>
      <div class="s-acc"><small>${perfect ? 'ACCURACY' : 'ACCURACY'}</small><b>${Math.max(0, acc)}%</b></div>
      <div class="s-time"><small>TIME</small><b>${secs >= 60 ? Math.floor(secs / 60) + 'm ' + (secs % 60) + 's' : secs + 's'}</b></div>
    </div>
    <div class="loot"><span>+${gems} 💎</span>${P.maxCombo >= 3 ? `<span>🔥 best combo ${P.maxCombo}</span>` : ''}</div>
    ${after > before ? `<div class="lvup">⬆️ LEVEL UP! You're level ${after}<br><small>${rankOf(after)}</small></div>` : ''}
    ${goalHit ? '<div class="lvup goalhit">🎯 Daily goal smashed! Streak secured 🔥</div>' : ''}
    <div class="streakbox">🔥 ${S.streak}-day streak</div>
  </main><footer class="pfoot"><button class="btn primary wide" id="nx">Continue →</button></footer>`;
  $('#app').replaceWith(d);
  setTimeout(() => { const cx = $('#cx'); if (cx) countUp(cx, total); }, 300);
  if (after > before) setTimeout(() => { SFX.levelup(); confetti(200); }, 1200);
  $('#nx').onclick = () => {
    SFX.tap();
    if (P.review) return go('');
    const idx = P.t.lessons.indexOf(P.l), nl = P.t.lessons[idx + 1];
    go(nl ? 'track/' + P.t.id : '');
  };
}

// ---------- other tabs ----------
function renderProfile() {
  const l = lvlOf(S.xp), lessons = Object.keys(S.done).length, totalL = COURSE.tracks.reduce((a, t) => a + t.lessons.length, 0);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const k = d.toLocaleDateString('en-CA'); return [d.toLocaleDateString('en', { weekday: 'narrow' }), S.daily[k] || 0]; });
  const mx = Math.max(DAILY_GOAL, ...week.map(w => w[1]));
  const root = shell(`
    <section class="hero pro"><div class="mascot-wrap">${bot('happy', 110)}</div><div><div class="rank">${rankOf(l)}</div><div class="lvl">Level ${l}</div><small class="muted">Tap a hat in the Shop to dress me up!</small></div></section>
    <div class="grid2">
      <div class="tile t1"><b>${S.xp}</b><small>Total XP</small></div><div class="tile t2"><b>🔥 ${S.streak}</b><small>Streak (best ${S.best})</small></div>
      <div class="tile t3"><b>${lessons}/${totalL}</b><small>Lessons</small></div><div class="tile t4"><b>${S.codeSolved}</b><small>Code challenges</small></div>
    </div>
    <div class="sec-h"><h2>This week</h2></div>
    <div class="chart card">${week.map(([d, v]) => `<div><em>${v || ''}</em><i style="height:${v / mx * 100}%" class="${v >= DAILY_GOAL ? 'hit' : ''}"></i><small>${d}</small></div>`).join('')}</div>
    <div class="sec-h"><h2>Account</h2></div>
    ${accountCard()}
    <div class="sec-h"><h2>Settings</h2></div>
    <div class="list card">
      <button class="li" id="s1">${S.sound ? '🔊 Sound effects: ON' : '🔇 Sound effects: OFF'}</button>
      <button class="li" id="exp">📤 Back up progress (copy code)</button>
      <button class="li" id="imp">📥 Restore progress</button>
      <a class="li" href="https://github.com/AkmalNimaladasa/code-prodigy" target="_blank">⭐ Source on GitHub</a>
      <button class="li danger" id="rst">🗑️ Reset all progress</button>
    </div>
    <p class="tip">${Cloud && Cloud.user ? 'Progress is saved to your account and on this device.' : 'Progress is saved on this device only. Create a free account to keep it safe and use it on any phone or PC.'}</p>`);
  bindAccountCard(root);
  $('#s1', root).onclick = () => { S.sound = !S.sound; save(); SFX.tap(); render(); };
  $('#exp', root).onclick = async () => { const c = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); try { await navigator.clipboard.writeText(c); toast('📋 Backup code copied! Paste it somewhere safe.'); } catch (e) { prompt('Copy this backup code:', c); } };
  $('#imp', root).onclick = () => { const c = prompt('Paste your backup code:'); if (!c) return; let o; try { o = JSON.parse(decodeURIComponent(escape(atob(c.trim())))); } catch (e) {} if (!o || typeof o !== 'object' || Array.isArray(o) || !('xp' in o)) return toast("❌ That code didn't work"); const n = normalize(o); Object.keys(S).forEach(k => delete S[k]); Object.assign(S, n); save(); if (Cloud && Cloud.user) Cloud.replace(S).catch(() => {}); SFX.coin(); toast('✅ Progress restored'); render(); };
  $('#rst', root).onclick = async () => { if (!confirm(Cloud && Cloud.user ? 'Erase ALL progress on this device AND in your account? This cannot be undone.' : 'Erase ALL progress? This cannot be undone.')) return; if (Cloud && Cloud.user) { try { await Cloud.replace(DEFAULTS()); } catch (e) { return toast('❌ ' + esc(e.message)); } } localStorage.removeItem(KEY); location.reload(); };
}
// ---------- account (email + password; emailed 6-digit code to reset password) ----------
const ago = t => { if (!t) return 'not yet'; const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
function accountCard() {
  if (!Cloud) return '<div class="card acct"><p class="muted">Accounts are unavailable right now.</p></div>';
  const u = Cloud.user;
  if (!u) return `<div class="card acct"><div class="acct-h"><span class="acct-ic">☁️</span><div><b>Save your progress</b><small class="muted">Free account. Never lose your XP, streak and lessons, and pick up on any device.</small></div></div>
    <div class="row2"><button class="btn primary grow" data-h="account?signup">Create account</button><button class="btn ghost grow" data-h="account?login">Log in</button></div></div>`;
  return `<div class="card acct"><div class="acct-h"><span class="acct-ic">✅</span><div><b>${esc(u.email)}</b><small class="muted" id="syncst">${Cloud.lastError && Cloud.dirty ? '⚠️ Not synced yet: ' + esc(Cloud.lastError) : 'Synced ' + ago(Cloud.lastSync)}</small></div></div>
    <div class="list"><button class="li" id="syn">🔄 Sync now</button><button class="li" data-h="account?change">🔑 Change password</button><button class="li" id="out">🚪 Log out</button><button class="li danger" id="del">🗑️ Delete account</button></div></div>`;
}
function bindAccountCard(root) {
  root.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { SFX.tap(); go(b.dataset.h); });
  if (!Cloud || !Cloud.user) return;
  $('#syn', root).onclick = async () => { const st = $('#syncst'); st.textContent = 'Syncing…'; try { await Cloud.syncNow(S); toast('☁️ Progress synced'); } catch (e) { toast('❌ ' + esc(e.message)); } render(); };
  $('#out', root).onclick = async () => {
    if (!confirm('Log out? Your progress stays in your account, and this device goes back to a fresh guest game.')) return;
    try { await Cloud.syncNow(S); } catch (e) { if (!confirm("Your latest progress couldn't be saved to your account (" + e.message + '). Log out anyway and lose it?')) return; }
    await Cloud.logOut(); localStorage.removeItem(KEY); location.hash = ''; location.reload();
  };
  $('#del', root).onclick = async () => {
    const pw = prompt('Delete your account and its saved progress? Enter your password to confirm.'); if (!pw) return;
    try { await Cloud.deleteAccount(pw); toast('Account deleted. Your progress is still on this device.'); render(); } catch (e) { toast('❌ ' + esc(e.message)); }
  };
}
function renderAccount() {
  const [, q = ''] = location.hash.split('?'); const [mode0, pre = ''] = q.split('&e=');
  let mode = ['login', 'signup', 'forgot', 'reset', 'change'].includes(mode0) ? mode0 : 'login';
  if (Cloud && Cloud.user && mode !== 'change' && mode !== 'reset') return go('profile');
  if (mode === 'change' && !(Cloud && Cloud.user)) mode = 'login';
  const email0 = decodeURIComponent(pre || '');
  const T = { login: ['Welcome back! 👋', 'Log in to load your progress.'], signup: ['Create your account', "Your progress on this device will be saved to it. No email verification needed."], forgot: ['Forgot password?', "Enter your email and we'll send you a 6-digit code."], reset: ['Check your email 📬', 'Enter the 6-digit code we sent and choose a new password. The code works for 15 minutes.'], change: ['Change password', "We'll email a 6-digit code to " + esc(Cloud && Cloud.user ? Cloud.user.email : '') + ' to confirm it\'s you.'] }[mode];
  const em = `<label class="fld"><span>Email</span><input id="em" type="email" autocomplete="email" inputmode="email" required value="${esc(email0)}" placeholder="you@example.com"></label>`;
  const pw = (lbl, ac) => `<label class="fld"><span>${lbl}</span><span class="pwrap"><input id="pw" type="password" autocomplete="${ac}" required minlength="${ac === 'new-password' ? 8 : 1}" placeholder="${ac === 'new-password' ? 'At least 8 characters' : ''}"><button type="button" class="eye" id="eye" aria-label="Show password">👁️</button></span></label>`;
  const code = `<label class="fld"><span>6-digit code</span><input id="cd" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required placeholder="123456" class="code"></label>`;
  const body = {
    login: em + pw('Password', 'current-password') + `<button class="btn primary wide" type="submit">Log in</button><div class="links"><a href="#account?forgot">Forgot password?</a><a href="#account?signup">New here? Create account</a></div>`,
    signup: em + pw('Password', 'new-password') + `<button class="btn primary wide" type="submit">Create account</button><div class="links"><a href="#account?login">Already have an account? Log in</a></div>`,
    forgot: em + `<button class="btn primary wide" type="submit">Send code</button><div class="links"><a href="#account?reset${email0 ? '&e=' + encodeURIComponent(email0) : ''}">I already have a code</a><a href="#account?login">Back to log in</a></div>`,
    reset: em + code + pw('New password', 'new-password') + `<button class="btn primary wide" type="submit">Reset password & log in</button><div class="links"><button type="button" class="lnk" id="resend">Send a new code</button><a href="#account?login">Back to log in</a></div>`,
    change: `<button class="btn primary wide" type="submit">Email me a code</button><div class="links"><a href="#profile">Cancel</a></div>`
  }[mode];
  const root = shell(`<section class="card auth"><button class="back" data-h="profile" aria-label="Back">←</button>
    <div class="auth-bot">${bot(mode === 'reset' ? 'wow' : 'happy', 80)}</div><h2>${T[0]}</h2><p class="muted">${T[1]}</p>
    <form id="af" novalidate>${body}<p class="err" id="er" role="alert"></p></form></section>`);
  root.querySelectorAll('[data-h]').forEach(b => b.onclick = () => go(b.dataset.h));
  const eye = $('#eye', root); if (eye) eye.onclick = () => { const i = $('#pw', root); i.type = i.type === 'password' ? 'text' : 'password'; };
  const er = $('#er', root), f = $('#af', root), btn = f.querySelector('[type=submit]');
  const val = id => ($('#' + id, root) || {}).value || '';
  const fail = m => { er.textContent = m; SFX.wrong(); };
  const sendCode = async email => { await Cloud.sendResetCode(email); toast('📬 Code sent to ' + esc(email) + '. Check spam too.'); };
  const rs = $('#resend', root); if (rs) rs.onclick = async () => { const e = val('em').trim(); if (!/^\S+@\S+\.\S+$/.test(e)) return fail('Enter your email first.'); try { await sendCode(e); } catch (x) { fail(x.message); } };
  f.onsubmit = async ev => {
    ev.preventDefault(); er.textContent = '';
    if (!Cloud) return fail('Accounts are unavailable right now.');
    const email = mode === 'change' ? Cloud.user.email : val('em').trim().toLowerCase(), p = val('pw');
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail('Enter a valid email address.');
    if ((mode === 'signup' || mode === 'reset') && p.length < 8) return fail('Password must be at least 8 characters.');
    if (mode === 'login' && !p) return fail('Enter your password.');
    if (mode === 'reset' && !/^\d{6}$/.test(val('cd').trim())) return fail('Enter the 6-digit code from the email.');
    btn.disabled = true; const label = btn.textContent; btn.textContent = 'Please wait…';
    try {
      if (mode === 'forgot' || mode === 'change') { await sendCode(email); return go('account?reset&e=' + encodeURIComponent(email)); }
      if (mode === 'signup') await Cloud.signUp(email, p);
      else if (mode === 'login') await Cloud.logIn(email, p);
      else await Cloud.resetPassword(email, val('cd').trim(), p);
      try { await Cloud.syncNow(S); } catch (e) { toast('⚠️ Logged in, but sync failed: ' + esc(e.message)); }
      SFX.coin(); confetti(60);
      toast(mode === 'signup' ? '🎉 Account created! Your progress is saved.' : mode === 'reset' ? '🔑 Password changed. You are logged in.' : '☁️ Welcome back! Progress loaded.');
      go('profile');
    } catch (x) { fail(x.message); }
    finally { if (document.body.contains(btn)) { btn.disabled = false; btn.textContent = label; } }
  };
}

function renderBadges() {
  shell(`<div class="sec-h"><h2>Badges</h2><span class="muted">${S.badges.length}/${BADGES.length} · +25 💎 each</span></div>
    <div class="bar big"><i style="width:${S.badges.length / BADGES.length * 100}%;background:var(--gold)"></i></div>
    <div class="badges">${BADGES.map(([id, ic, n, d], i) => `<div class="badge ${S.badges.includes(id) ? 'got' : ''}" style="--d:${i * 30}ms"><span>${S.badges.includes(id) ? ic : '🔒'}</span><b>${esc(n)}</b><small>${esc(d)}</small></div>`).join('')}</div>`);
}
function renderShop() {
  const items = [['freeze', '🧊', 'Streak Freeze', 'Protects your streak if you miss a day', 50], ['xp', '⚡', 'XP Boost Pack', 'Instantly +100 XP', 120]];
  const root = shell(`<div class="sec-h"><h2>Shop</h2><span class="gem-big">💎 ${S.gems}</span></div>
    <section class="card wardrobe"><div class="wb">${bot('happy', 96)}</div><div class="hats">
      <button class="hatb ${!S.hat ? 'on' : ''}" data-hat=""><span>🚫</span><small>None</small></button>
      ${HATS.map(([id, ic, n, p]) => { const own = S.hats.includes(id); return `<button class="hatb ${S.hat === id ? 'on' : ''} ${own ? 'own' : ''}" data-hat="${id}" data-p="${p}"><span>${ic}</span><small>${own ? n : '💎' + p}</small></button>`; }).join('')}
    </div></section>
    <div class="sec-h"><h2>Power-ups</h2></div>
    <div class="list card">${items.map(([id, ic, n, d, p]) => `<button class="li shop" data-b="${id}" data-p="${p}"><span class="si">${ic}</span><span><b>${n}</b><small>${d}${id === 'freeze' ? ` · owned: ${S.freeze}` : ''}</small></span><span class="price">💎${p}</span></button>`).join('')}</div>
    <div class="hearts">❤️ <b>Hearts: unlimited, forever.</b><br><small>Mistakes are how engineers learn. Never pay to practice.</small></div>`);
  root.addEventListener('click', e => {
    const h = e.target.closest('[data-hat]');
    if (h) {
      const id = h.dataset.hat;
      if (!id || S.hats.includes(id)) { S.hat = id || null; save(); SFX.pop(); return render(); }
      const p = +h.dataset.p; if (S.gems < p) { SFX.wrong(); return toast(`Need 💎${p} — finish lessons & quests to earn gems!`); }
      S.gems -= p; S.hats.push(id); S.hat = id; save(); SFX.coin(); confetti(70); toast('New look unlocked! ' + h.querySelector('span').textContent); return render();
    }
    const b = e.target.closest('[data-b]'); if (!b) return;
    const p = +b.dataset.p; if (S.gems < p) { SFX.wrong(); return toast('Not enough gems yet — finish more lessons!'); }
    S.gems -= p; if (b.dataset.b === 'freeze') S.freeze++; else { S.xp += 100; S.daily[today()] = (S.daily[today()] || 0) + 100; }
    save(); SFX.coin(); confetti(60); toast('Purchased! ' + b.querySelector('b').textContent); checkBadges(); render();
  });
}

let keyHandler = null;
addEventListener('keydown', e => {
  if (e.target.tagName === 'TEXTAREA') return;
  if (e.key === 'Enter') { const b = $('#nx') || $('#chk:not([disabled])'); if (b) { e.preventDefault(); b.click(); return; } }
  if (keyHandler && $('.opt')) keyHandler(e);
});

// cloud sync: apply merged progress from the account; sync on open and when the app comes back to the front
if (Cloud) {
  Cloud.setApply(d => { replaceState(d); if (!document.body.classList.contains('in-player')) render(); });
  Cloud.onChange(() => { const st = $('#syncst'); if (st && Cloud.user) st.textContent = Cloud.lastError && Cloud.dirty ? '⚠️ Not synced yet: ' + Cloud.lastError : 'Synced ' + ago(Cloud.lastSync); });
  let lastPull = 0;
  const pullSoon = () => { if (!Cloud.user || Date.now() - lastPull < 60000) return; lastPull = Date.now(); Cloud.syncNow(S).catch(() => {}); };
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullSoon(); });
  setTimeout(pullSoon, 300);
}

render();

if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
