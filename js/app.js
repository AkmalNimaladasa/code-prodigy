// Code Prodigy — game engine (no build step, no server, $0)
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => new Date().toLocaleDateString('en-CA');

// ---------- state ----------
const KEY = 'codeprodigy.v1';
const S = Object.assign({ xp: 0, gems: 0, streak: 0, lastDay: null, done: {}, daily: {}, best: 0, sound: true, wrong: [], badges: [], perfect: 0, codeSolved: 0, freeze: 0 }, JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const lvlOf = xp => Math.floor(Math.sqrt(xp / 40)) + 1;
const lvlXp = l => 40 * (l - 1) * (l - 1);
const RANKS = [[1, 'Newbie 🐣'], [3, 'Script Kiddie 🧒'], [6, 'Junior Dev 💻'], [10, 'Developer ⚙️'], [15, 'Senior Engineer 🛠️'], [21, 'Staff Engineer 🏛️'], [28, 'AI Engineer 🤖'], [36, 'Principal 🧠'], [45, 'Prodigy ⚡'], [60, 'Legend 👑']];
const rankOf = l => RANKS.filter(r => l >= r[0]).pop()[1];
const DAILY_GOAL = 50;

function touchStreak() {
  const t = today(); if (S.lastDay === t) return;
  const y = new Date(Date.now() - 864e5).toLocaleDateString('en-CA');
  if (S.lastDay === y) S.streak++;
  else if (S.lastDay && S.freeze > 0) { S.freeze--; S.streak++; toast('🧊 Streak freeze used!'); }
  else S.streak = 1;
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
  correct: () => { tone(660, .12, 'sine', .18); tone(990, .2, 'sine', .18, .09); buzz(20); },
  wrong: () => { tone(220, .25, 'sawtooth', .1, 0, 110); buzz([40, 40, 40]); },
  combo: n => { [0, 1, 2].forEach(i => tone(520 * Math.pow(1.26, i + Math.min(n, 6) / 2), .1, 'square', .07, i * .06)); },
  complete: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .16, i * .11)); buzz([30, 50, 30, 50, 80]); },
  levelup: () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .22, 'square', .09, i * .08)); buzz(200); },
  coin: () => { tone(988, .07, 'square', .08); tone(1319, .25, 'square', .08, .07); },
  run: () => tone(300, .15, 'sine', .08, 0, 600),
  badge: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .3, 'sine', .12, i * .1)); },
};

// ---------- confetti ----------
function confetti(n = 120) {
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
  const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#58cc02', '#1cb0f6', '#ff9600', '#ff4b4b', '#ce82ff', '#ffc800'];
  const P = Array.from({ length: n }, () => ({ x: c.width / 2, y: c.height / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -14 - 4, s: Math.random() * 8 + 4, c: cols[Math.random() * 6 | 0], r: Math.random() * 6 }));
  let f = 0; (function loop() {
    x.clearRect(0, 0, c.width, c.height);
    P.forEach(p => { p.vy += .4; p.x += p.vx; p.y += p.vy; p.r += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
    if (++f < 140) requestAnimationFrame(loop); else c.remove();
  })();
}
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }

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
  return pyP = pyP || loadScript('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js').then(() => loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' }));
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
    babelP = babelP || loadScript('https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.4/babel.min.js');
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
  sqlP = sqlP || loadScript('https://cdn.jsdelivr.net/npm/sql.js@1.11.0/dist/sql-wasm.js').then(() => initSqlJs({ locateFile: f => 'https://cdn.jsdelivr.net/npm/sql.js@1.11.0/dist/' + f }));
  const SQL = await sqlP, db = new SQL.Database();
  try {
    db.run(setup); const r = db.exec(code); const last = r[r.length - 1];
    const rows = last ? last.values : [];
    const table = last ? '<table class="sqlt"><tr>' + last.columns.map(c => `<th>${esc(c)}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map(v => `<td>${esc(v)}</td>`).join('') + '</tr>').join('') + '</table>' : '(no rows)';
    return { ok: true, rows, html: table };
  } catch (e) { return { ok: false, err: e.message }; } finally { db.close(); }
}

// ---------- routing ----------
const app = $('#app');
let tab = 'learn';
function render() {
  touchStreak(); save();
  const h = location.hash.slice(1);
  if (h.startsWith('track/')) return renderTrack(h.slice(6));
  if (h.startsWith('play/')) return startLesson(h.slice(5));
  if (h === 'review') return startReview();
  tab = ['profile', 'badges', 'shop'].includes(h) ? h : 'learn';
  ({ learn: renderHome, profile: renderProfile, badges: renderBadges, shop: renderShop })[tab]();
}
addEventListener('hashchange', render);
const go = h => { location.hash = h; };

function topbar() {
  const l = lvlOf(S.xp), d = S.daily[today()] || 0;
  return `<header class="top">
    <div class="stat" title="Streak">🔥<b>${S.streak}</b></div>
    <div class="stat" title="Gems">💎<b>${S.gems}</b></div>
    <div class="stat" title="Hearts: unlimited">❤️<b>∞</b></div>
    <div class="stat lv" title="Level">⭐<b>${l}</b></div>
    <button class="ico" id="snd" aria-label="Sound">${S.sound ? '🔊' : '🔇'}</button>
  </header>
  <div class="goal"><span>Daily goal</span><div class="bar"><i style="width:${Math.min(100, d / DAILY_GOAL * 100)}%"></i></div><span>${Math.min(d, DAILY_GOAL)}/${DAILY_GOAL} XP</span></div>`;
}
function nav() {
  const i = (id, ic, lb) => `<a href="#${id === 'learn' ? '' : id}" class="${tab === id ? 'on' : ''}"><span>${ic}</span>${lb}</a>`;
  return `<nav class="nav">${i('learn', '🏠', 'Learn')}${i('badges', '🏅', 'Badges')}${i('shop', '💎', 'Shop')}${i('profile', '👤', 'Me')}</nav>`;
}
function shell(inner) {
  const d = document.createElement('div'); d.id = 'app'; d.innerHTML = topbar() + `<main class="page">${inner}</main>` + nav();
  $('#app').replaceWith(d);
  $('#snd').onclick = () => { S.sound = !S.sound; save(); SFX.tap(); render(); };
  return d;
}

// ---------- home ----------
function trackProgress(t) { const n = t.lessons.filter(l => S.done[l.id]).length; return [n, t.lessons.length]; }
function renderHome() {
  const l = lvlOf(S.xp), pct = (S.xp - lvlXp(l)) / (lvlXp(l + 1) - lvlXp(l)) * 100;
  const next = COURSE.tracks.map(t => [t, t.lessons.find(x => !S.done[x.id])]).find(x => x[1]);
  const wrongN = S.wrong.length;
  const root = shell(`
    <section class="hero">
      <div class="rank">${rankOf(l)}</div>
      <div class="lvl">Level ${l}<small>${S.xp} XP</small></div>
      <div class="bar big"><i style="width:${pct}%"></i></div>
      <small>${lvlXp(l + 1) - S.xp} XP to level ${l + 1}</small>
      ${next ? `<button class="btn primary" id="cont">▶ Continue: ${esc(next[0].name)} · ${esc(next[1].name)}</button>` : '<div class="crown">👑 You finished everything. Legend.</div>'}
      ${wrongN ? `<button class="btn ghost" data-h="review">🔁 Review mistakes (${wrongN})</button>` : ''}
    </section>
    <h2 class="sec">Your path to Prodigy</h2>
    <div class="tracks">${COURSE.tracks.map(t => { const [n, m] = trackProgress(t); return `
      <button class="track" data-h="track/${t.id}" style="--c:${t.color}">
        <span class="ti">${t.icon}</span>
        <span class="tt"><b>${esc(t.name)}</b><small>${esc(t.desc)}</small><span class="bar"><i style="width:${n / m * 100}%"></i></span></span>
        <span class="tn">${n === m ? '✅' : n + '/' + m}</span>
      </button>`; }).join('')}</div>
    <p class="tip">💡 Tip: lessons with a 🖥️ are best on a PC. Everything else works on your phone.</p>`);
  root.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) { SFX.tap(); go(b.dataset.h); } });
  const c = $('#cont', root); if (c) c.onclick = () => { SFX.tap(); go('play/' + next[1].id); };
}

function renderTrack(id) {
  const t = COURSE.tracks.find(x => x.id === id); if (!t) return go('');
  let unlocked = true;
  const root = shell(`
    <button class="back" data-h="">← All tracks</button>
    <div class="thead" style="--c:${t.color}"><span>${t.icon}</span><div><h1>${esc(t.name)}</h1><p>${esc(t.desc)}</p></div></div>
    <div class="path">${t.lessons.map((l, i) => {
      const done = S.done[l.id], open = unlocked; if (!done) unlocked = false;
      const hasLab = l.items.some(x => x.t === 'lab');
      return `<button class="node ${done ? 'done' : open ? 'open' : 'locked'}" style="--c:${t.color};--x:${Math.sin(i * 1.1) * 70}px" data-l="${l.id}" ${open || done ? '' : 'data-locked="1"'}>
        <span class="dot">${done ? '⭐' : open ? t.icon : '🔒'}</span><span class="nl">${esc(l.name)}${hasLab ? ' 🖥️' : ''}${done && done.perfect ? ' 💎' : ''}</span></button>`;
    }).join('')}</div>`);
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-h]'); if (b) { SFX.tap(); return go(b.dataset.h); }
    const n = e.target.closest('[data-l]'); if (!n) return;
    if (n.dataset.locked) { SFX.wrong(); n.classList.add('shake'); setTimeout(() => n.classList.remove('shake'), 400); return toast('🔒 Finish the previous lesson first'); }
    SFX.tap(); go('play/' + n.dataset.l);
  });
}

// ---------- lesson player ----------
let P = null;
function findLesson(id) { for (const t of COURSE.tracks) for (const l of t.lessons) if (l.id === id) return [t, l]; return []; }
function startLesson(id) {
  const [t, l] = findLesson(id); if (!l) return go('');
  P = { t, l, items: l.items.map((it, i) => Object.assign({ _k: id + ':' + i }, it)), i: 0, combo: 0, mistakes: 0, xp: 0, retry: [] };
  playItem();
}
function startReview() {
  const items = [];
  S.wrong.slice(-15).forEach(k => { const [lid, i] = k.split(':'); const [t, l] = findLesson(lid); if (l && l.items[i]) items.push(Object.assign({ _k: k, _t: t }, l.items[i])); });
  if (!items.length) return go('');
  P = { t: { name: 'Review', color: '#ce82ff', lang: 'py', id: 'review' }, l: { id: 'review', name: 'Mistake review' }, items: shuffle(items), i: 0, combo: 0, mistakes: 0, xp: 0, retry: [], review: true };
  playItem();
}
function playerShell(body, foot) {
  const pct = P.i / (P.items.length) * 100;
  const d = document.createElement('div'); d.id = 'app'; d.className = 'player';
  d.innerHTML = `<header class="ptop"><button class="ico" id="quit">✕</button><div class="bar big"><i style="width:${pct}%;background:${P.t.color}"></i></div>
    ${P.combo >= 2 ? `<span class="combo">🔥x${P.combo}</span>` : ''}<span class="heart">❤️∞</span></header>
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
    if (P.retry.length) { P.items.push(...P.retry); P.retry = []; toast('🔁 Let\'s retry the ones you missed'); }
    else return finishLesson();
  }
  const it = P.items[P.i];
  ({ learn: pLearn, mc: pMC, fill: pFill, order: pOrder, code: pCode, lab: pLab })[it.t](it);
  window.scrollTo(0, 0);
}
function next() { P.i++; playItem(); }

function pLearn(it) {
  const r = playerShell(`<div class="card learn pop"><div class="tag">📖 NEW CONCEPT</div><h2>${esc(it.h)}</h2><div class="txt">${it.b}</div>${codeBlock(it.code, P.t.lang)}</div>`, `<button class="btn primary wide" id="nx">Got it!</button>`);
  $('#nx', r).onclick = () => { SFX.tap(); next(); };
}
function feedback(ok, it, extraHtml) {
  const f = $('#foot');
  const praise = ['Nice!', 'Awesome!', 'Correct!', 'You\'re a natural!', 'Big brain!', 'Prodigy move!', 'Clean!'];
  if (ok) {
    P.combo++; const gain = 10 + Math.min(P.combo - 1, 5) * 2; P.xp += gain;
    SFX.correct(); if (P.combo >= 3) setTimeout(() => SFX.combo(P.combo), 180);
    if (P.review) S.wrong = S.wrong.filter(k => k !== it._k);
    f.className = 'pfoot good';
    f.innerHTML = `<div class="fb"><b>✅ ${praise[Math.random() * praise.length | 0]}</b> <span class="xpgain">+${gain} XP${P.combo >= 3 ? ' 🔥combo' : ''}</span>${it.e ? `<p>${esc(it.e)}</p>` : ''}${extraHtml || ''}</div><button class="btn primary wide" id="nx">Continue</button>`;
  } else {
    P.combo = 0; P.mistakes++; SFX.wrong();
    if (!S.wrong.includes(it._k)) S.wrong.push(it._k); save();
    if (!P.retry.includes(it) && !P.review) P.retry.push(it);
    f.className = 'pfoot bad';
    f.innerHTML = `<div class="fb"><b>❌ Not quite</b> <span class="muted">— no hearts lost, keep going!</span>${it.e ? `<p>${esc(it.e)}</p>` : ''}${extraHtml || ''}</div><button class="btn danger wide" id="nx">Got it</button>`;
    $('.pbody').classList.add('shake'); setTimeout(() => $('.pbody') && $('.pbody').classList.remove('shake'), 400);
  }
  $('#nx').onclick = () => { SFX.tap(); next(); };
}
function pMC(it) {
  const order = shuffle(it.o.map((o, i) => i));
  const r = playerShell(`<div class="card pop"><div class="tag">❓ QUIZ</div><h2>${esc(it.q)}</h2>${codeBlock(it.code, P.t.lang)}
    <div class="opts">${order.map((i, n) => `<button class="opt" data-i="${i}"><kbd>${n + 1}</kbd>${esc(it.o[i])}</button>`).join('')}</div></div>`,
    `<button class="btn primary wide" id="chk" disabled>Check</button>`);
  let sel = null;
  r.querySelectorAll('.opt').forEach(b => b.onclick = () => { if (r.dataset.done) return; SFX.tap(); r.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = +b.dataset.i; $('#chk').disabled = false; });
  $('#chk').onclick = () => {
    r.dataset.done = 1; const ok = sel === it.a;
    r.querySelectorAll('.opt').forEach(b => { if (+b.dataset.i === it.a) b.classList.add('right'); else if (b.classList.contains('sel')) b.classList.add('wrongo'); });
    feedback(ok, it, ok ? '' : `<p>Answer: <b>${esc(it.o[it.a])}</b></p>`);
  };
  keyHandler = e => { const n = +e.key; if (n >= 1 && n <= order.length) r.querySelectorAll('.opt')[n - 1].click(); };
}
function pFill(it) {
  const bank = shuffle(it.a.concat(it.extra));
  const parts = it.code.split('___');
  const filled = Array(it.a.length).fill(null);
  const r = playerShell(`<div class="card pop"><div class="tag">🧩 FILL THE BLANKS</div><h2>${esc(it.q)}</h2><pre class="code" id="fc"></pre><div class="bank" id="bank"></div></div>`, `<button class="btn primary wide" id="chk" disabled>Check</button>`);
  const draw = () => {
    $('#fc', r).innerHTML = parts.map((p, i) => esc(p) + (i < it.a.length ? `<button class="blank ${filled[i] != null ? 'full' : ''}" data-b="${i}">${filled[i] != null ? esc(bank[filled[i]]) : '&nbsp;&nbsp;&nbsp;'}</button>` : '')).join('');
    $('#bank', r).innerHTML = bank.map((w, i) => `<button class="chip ${filled.includes(i) ? 'used' : ''}" data-w="${i}">${esc(w)}</button>`).join('');
    $('#chk').disabled = filled.includes(null);
  };
  r.addEventListener('click', e => {
    if (r.dataset.done) return;
    const w = e.target.closest('[data-w]'), b = e.target.closest('[data-b]');
    if (w && !filled.includes(+w.dataset.w)) { const s = filled.indexOf(null); if (s >= 0) { filled[s] = +w.dataset.w; SFX.tap(); draw(); } }
    if (b && filled[b.dataset.b] != null) { filled[b.dataset.b] = null; SFX.tap(); draw(); }
  });
  draw();
  $('#chk').onclick = () => { r.dataset.done = 1; const ok = filled.every((f, i) => bank[f] === it.a[i]); feedback(ok, it, ok ? '' : `<pre class="code">${esc(parts.map((p, i) => p + (i < it.a.length ? it.a[i] : '')).join(''))}</pre>`); };
}
function pOrder(it) {
  let pool = shuffle(it.lines.map((l, i) => i)); if (pool.every((v, i) => v === i) && pool.length > 1) pool.reverse();
  const picked = [];
  const r = playerShell(`<div class="card pop"><div class="tag">🔀 PUT IN ORDER</div><h2>${esc(it.q)}</h2><div class="olist" id="ol"></div><div class="bank col" id="op"></div></div>`, `<button class="btn primary wide" id="chk" disabled>Check</button>`);
  const draw = () => {
    $('#ol', r).innerHTML = picked.map((i, n) => `<button class="oline" data-p="${n}"><span>${n + 1}</span><code>${esc(it.lines[i])}</code></button>`).join('') || '<div class="muted ph">Tap the lines below in the right order</div>';
    $('#op', r).innerHTML = pool.map(i => `<button class="chip line" data-o="${i}"><code>${esc(it.lines[i])}</code></button>`).join('');
    $('#chk').disabled = pool.length > 0;
  };
  r.addEventListener('click', e => {
    if (r.dataset.done) return;
    const o = e.target.closest('[data-o]'), p = e.target.closest('[data-p]');
    if (o) { pool = pool.filter(x => x !== +o.dataset.o); picked.push(+o.dataset.o); SFX.tap(); draw(); }
    if (p) { pool.push(picked.splice(+p.dataset.p, 1)[0]); SFX.tap(); draw(); }
  });
  draw();
  $('#chk').onclick = () => { r.dataset.done = 1; const ok = picked.every((v, i) => v === i); feedback(ok, it, ok ? '' : `<pre class="code">${esc(it.lines.join('\n'))}</pre>`); };
}
function pLab(it) {
  const r = playerShell(`<div class="card pop lab"><div class="tag">🖥️ REAL-WORLD MISSION</div><h2>${esc(it.h)}</h2><div class="txt">${it.b}</div>
    <div class="links">${it.links.map(([n, u]) => `<a class="btn ghost" href="${u}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('')}</div>
    <h3>Mission checklist</h3><div class="steps">${it.steps.map((s, i) => `<label class="step"><input type="checkbox" data-s="${i}" ${(S['lab_' + it._k] || []).includes(i) ? 'checked' : ''}><span>${esc(s)}</span></label>`).join('')}</div>
    <p class="muted">You can finish this lesson now and come back to the mission any time — ticks are saved.</p></div>`, `<button class="btn primary wide" id="nx">Continue</button>`);
  r.querySelectorAll('[data-s]').forEach(c => c.onchange = () => { const k = 'lab_' + it._k; S[k] = [...r.querySelectorAll('[data-s]:checked')].map(x => +x.dataset.s); if (c.checked) { SFX.coin(); S.gems += 2; } save(); });
  $('#nx', r).onclick = () => { SFX.tap(); next(); };
}

// ---- code challenge ----
const KEYS = { py: ['Tab', '(', ')', ':', '"', '=', '[', ']', '{', '}', '+', '*', '_', '.', ',', '#', '<', '>', '%'], js: ['Tab', '(', ')', '{', '}', ';', '"', '`', '$', '=', '=>', '[', ']', '.', ',', '+', '<', '>', '!'], sql: ['*', ',', ';', "'", '(', ')', '=', '>', '<', '.', 'SELECT ', 'FROM ', 'WHERE '], html: ['<', '>', '/', '"', '=', '{', '}', ':', ';', '(', ')', '.', '#', 'Tab'] };
KEYS.ts = KEYS.js.concat([':']); KEYS.java = KEYS.js;
function pCode(it) {
  const lang = it.lang, label = { py: 'Python', js: 'JavaScript', ts: 'TypeScript', sql: 'SQL', html: 'HTML preview' }[lang];
  const draft = S['draft_' + it._k];
  const r = playerShell(`<div class="card pop"><div class="tag">⌨️ CODE CHALLENGE · ${label}</div><h2>${it.q}</h2>
    <div class="editor"><div class="etop"><span>${label}</span><button class="mini" id="reset">↺ Reset</button></div>
    <textarea id="ed" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off">${esc(draft != null ? draft : it.start)}</textarea>
    <div class="keys">${KEYS[lang].map(k => `<button data-k="${esc(k)}">${k === 'Tab' ? '⇥' : esc(k.trim())}</button>`).join('')}</div></div>
    ${lang === 'html' ? '<iframe id="pv" sandbox="allow-scripts allow-same-origin"></iframe>' : ''}
    <div class="console" id="con"><span class="muted">Output appears here. Tap ▶ Run to test, Submit to check.</span></div>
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
  async function exec(submit) {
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
    } catch (e) { show(null, `<pre class="err">${esc(e.message)}</pre>`); }
  }
  function show(ok, html, submit) {
    con.innerHTML = html;
    if (!submit || ok === null) return;
    if (ok) { S.codeSolved++; delete S['draft_' + it._k]; save(); r.querySelectorAll('#run,#sub').forEach(b => b.disabled = true); feedback(true, it); }
    else {
      fails++; SFX.wrong(); P.combo = 0; if (!S.wrong.includes(it._k)) { S.wrong.push(it._k); save(); }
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
  let bonus = perfect ? 15 : 5; const gems = perfect ? 10 : 5;
  const total = P.xp + bonus;
  S.xp += total; S.gems += gems; S.daily[today()] = (S.daily[today()] || 0) + total;
  if (!P.review) { const prev = S.done[P.l.id]; S.done[P.l.id] = { perfect: perfect || (prev && prev.perfect), at: Date.now() }; }
  if (perfect && !P.review) S.perfect++;
  const after = lvlOf(S.xp); save(); checkBadges();
  SFX.complete(); confetti();
  const goalHit = (S.daily[today()] - total) < DAILY_GOAL && S.daily[today()] >= DAILY_GOAL;
  const d = document.createElement('div'); d.id = 'app'; d.className = 'player';
  d.innerHTML = `<main class="pbody done-screen">
    <div class="trophy bounce">${perfect ? '💎' : '🏆'}</div>
    <h1>${P.review ? 'Review complete!' : 'Lesson complete!'}</h1>
    <p class="muted">${esc(P.l.name)}</p>
    <div class="stats3"><div><small>Total XP</small><b>+${total}</b></div><div><small>Gems</small><b>+${gems} 💎</b></div><div><small>${perfect ? 'Flawless' : 'Mistakes'}</small><b>${perfect ? '100%' : P.mistakes}</b></div></div>
    ${after > before ? `<div class="lvup">⬆️ LEVEL UP! You're level ${after}<br><small>${rankOf(after)}</small></div>` : ''}
    ${goalHit ? '<div class="lvup goalhit">🎯 Daily goal smashed! Streak secured 🔥</div>' : ''}
    <div class="streakbox">🔥 ${S.streak}-day streak</div>
  </main><footer class="pfoot"><button class="btn primary wide" id="nx">Continue</button></footer>`;
  $('#app').replaceWith(d);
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
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(Date.now() - (6 - i) * 864e5); const k = d.toLocaleDateString('en-CA'); return [d.toLocaleDateString('en', { weekday: 'narrow' }), S.daily[k] || 0]; });
  const mx = Math.max(DAILY_GOAL, ...week.map(w => w[1]));
  const root = shell(`
    <section class="hero"><div class="avatar">🧑‍💻</div><div class="rank">${rankOf(l)}</div><div class="lvl">Level ${l}</div></section>
    <div class="grid2">
      <div class="tile"><b>${S.xp}</b><small>Total XP</small></div><div class="tile"><b>🔥 ${S.streak}</b><small>Streak (best ${S.best})</small></div>
      <div class="tile"><b>${lessons}/${totalL}</b><small>Lessons</small></div><div class="tile"><b>${S.codeSolved}</b><small>Code challenges</small></div>
    </div>
    <h2 class="sec">This week</h2>
    <div class="chart">${week.map(([d, v]) => `<div><i style="height:${v / mx * 100}%" class="${v >= DAILY_GOAL ? 'hit' : ''}"></i><small>${d}</small></div>`).join('')}</div>
    <h2 class="sec">Settings</h2>
    <div class="list">
      <button class="li" id="s1">${S.sound ? '🔊 Sound effects: ON' : '🔇 Sound effects: OFF'}</button>
      <button class="li" id="exp">📤 Back up progress (copy code)</button>
      <button class="li" id="imp">📥 Restore progress</button>
      <a class="li" href="https://github.com/AkmalNimaladasa/code-prodigy" target="_blank">⭐ Source on GitHub</a>
      <button class="li danger" id="rst">🗑️ Reset all progress</button>
    </div>
    <p class="tip">Progress is saved on this device. Use Back up/Restore to move it between phone and PC.</p>`);
  $('#s1', root).onclick = () => { S.sound = !S.sound; save(); SFX.tap(); render(); };
  $('#exp', root).onclick = async () => { const c = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); try { await navigator.clipboard.writeText(c); toast('📋 Backup code copied! Paste it somewhere safe.'); } catch (e) { prompt('Copy this backup code:', c); } };
  $('#imp', root).onclick = () => { const c = prompt('Paste your backup code:'); if (!c) return; try { Object.assign(S, JSON.parse(decodeURIComponent(escape(atob(c.trim()))))); save(); SFX.coin(); toast('✅ Progress restored'); render(); } catch (e) { toast('❌ That code didn\'t work'); } };
  $('#rst', root).onclick = () => { if (confirm('Erase ALL progress? This cannot be undone.')) { localStorage.removeItem(KEY); location.reload(); } };
}
function renderBadges() {
  shell(`<h2 class="sec">Badges ${S.badges.length}/${BADGES.length}</h2><div class="badges">${BADGES.map(([id, ic, n, d]) => `<div class="badge ${S.badges.includes(id) ? 'got' : ''}"><span>${ic}</span><b>${esc(n)}</b><small>${esc(d)}</small></div>`).join('')}</div>`);
}
function renderShop() {
  const items = [['freeze', '🧊', 'Streak Freeze', 'Protects your streak if you miss a day', 50], ['xp', '⚡', 'XP Boost Pack', 'Instantly +100 XP', 120]];
  const root = shell(`<h2 class="sec">Gem Shop</h2><p class="tip">You have 💎 ${S.gems}. Earn gems by finishing lessons, flawless runs, badges & missions.</p>
    <div class="list">${items.map(([id, ic, n, d, p]) => `<button class="li shop" data-b="${id}" data-p="${p}"><span class="si">${ic}</span><span><b>${n}</b><small>${d}${id === 'freeze' ? ` · owned: ${S.freeze}` : ''}</small></span><span class="price">💎${p}</span></button>`).join('')}</div>
    <div class="hearts">❤️ <b>Hearts: unlimited, forever.</b><br><small>Mistakes are how engineers learn. Never pay to practice.</small></div>`);
  root.addEventListener('click', e => {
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

// first-time welcome
if (!S.welcomed) {
  S.welcomed = 1; save();
  setTimeout(() => toast('👋 Welcome, future prodigy! Start with <b>Start Here</b> 🚀'), 600);
}
render();

if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
