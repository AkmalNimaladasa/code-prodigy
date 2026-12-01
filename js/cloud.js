// Code Prodigy cloud accounts: email + password login, 6-digit emailed code for password reset,
// progress synced to Supabase (table public.progress, row-level security: each user sees only their own row).
// The publishable key is public by design; access is enforced by RLS on the server.
(() => {
'use strict';
const URL_ = 'https://hjfnvsgvngydhhiimbis.supabase.co';
const KEY = 'sb_publishable_aPecuK6TbEHciXXZq4arAg_ytCiStQT';
const SK = 'codeprodigy.auth', META = 'codeprodigy.sync';
let sess = null; try { sess = JSON.parse(localStorage.getItem(SK) || 'null'); } catch (e) {}
let meta = {}; try { meta = JSON.parse(localStorage.getItem(META) || '{}') || {}; } catch (e) {}
const keep = () => { if (sess) localStorage.setItem(SK, JSON.stringify(sess)); else localStorage.removeItem(SK); };
const keepMeta = () => localStorage.setItem(META, JSON.stringify(meta));
const listeners = [];
const emit = () => listeners.forEach(f => { try { f(); } catch (e) {} });

const MSG = {
  invalid_credentials: 'Wrong email or password.',
  user_already_exists: 'That email already has an account. Log in instead.',
  email_exists: 'That email already has an account. Log in instead.',
  weak_password: 'Pick a stronger password (at least 8 characters).',
  otp_expired: 'That code is wrong or has expired. Ask for a new one.',
  over_email_send_rate_limit: 'Too many emails sent. Wait a few minutes and try again.',
  over_request_rate_limit: 'Too many tries. Wait a minute and try again.',
  validation_failed: 'Check the email address.',
  same_password: 'That is already your password. Choose a new one.'
};
async function call(path, { method = 'POST', body, token, headers = {}, keepalive } = {}) {
  let r;
  try {
    r = await fetch(URL_ + path, { method, keepalive, headers: Object.assign({ apikey: KEY, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (token || KEY) }, headers), body: body ? JSON.stringify(body) : undefined });
  } catch (e) { const er = new Error("You're offline. Check your internet and try again."); er.offline = true; throw er; }
  const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
  if (!r.ok) {
    const code = j && (j.error_code || j.code || j.error);
    const er = new Error(MSG[code] || (r.status === 429 ? MSG.over_request_rate_limit : (j && (j.msg || j.message || j.error_description)) || 'Something went wrong. Try again.'));
    er.status = r.status; er.code = code; throw er;
  }
  return j;
}
function setSession(j) {
  sess = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || (Math.floor(Date.now() / 1000) + (j.expires_in || 3600)), email: (j.user && j.user.email) || (sess && sess.email), id: (j.user && j.user.id) || (sess && sess.id) };
  keep(); emit();
}
let refreshing = null;
async function token() {
  if (!sess) throw new Error('Not logged in');
  if (sess.expires_at - 60 > Date.now() / 1000) return sess.access_token;
  if (!refreshing) refreshing = call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: sess.refresh_token } })
    .then(setSession)
    .catch(e => { if (e.status === 400 || e.status === 401) { sess = null; keep(); emit(); } throw e; })
    .finally(() => { refreshing = null; });
  await refreshing; return sess.access_token;
}

// ---------- merge: never lose progress from either side ----------
function merge(a, b) {
  a = a || {}; b = b || {};
  const o = Object.assign({}, b, a);
  ['xp', 'gems', 'best', 'perfect', 'codeSolved', 'freeze'].forEach(k => { o[k] = Math.max(+a[k] || 0, +b[k] || 0); });
  // streak belongs to whichever save was active most recently
  const la = a.lastDay || '', lb = b.lastDay || '';
  const sb = lb > la || (lb === la && (+b.streak || 0) > (+a.streak || 0));
  o.lastDay = sb ? b.lastDay : a.lastDay; o.streak = sb ? b.streak : a.streak;
  o.done = Object.assign({}, b.done, a.done);
  Object.keys(b.done || {}).forEach(id => { const x = (a.done || {})[id], y = b.done[id]; if (x && y) o.done[id] = { perfect: !!(x.perfect || y.perfect), at: Math.max(x.at || 0, y.at || 0) }; });
  o.daily = Object.assign({}, b.daily, a.daily);
  Object.keys(b.daily || {}).forEach(d => { o.daily[d] = Math.max(+(a.daily || {})[d] || 0, +b.daily[d] || 0); });
  const uni = k => Array.from(new Set([].concat(Array.isArray(a[k]) ? a[k] : [], Array.isArray(b[k]) ? b[k] : [])));
  ['badges', 'hats', 'chests', 'labPaid', 'wrong'].forEach(k => { o[k] = uni(k); });
  Object.keys(o).forEach(k => { if (k.startsWith('lab_')) o[k] = uni(k); });
  o.wrong = (sb ? b.wrong : a.wrong) || []; // mistake list follows the most recently active save
  o.hat = (sb ? b.hat : a.hat) || null;
  o.chestDay = (a.chestDay || '') > (b.chestDay || '') ? a.chestDay : b.chestDay;
  if (a.q && b.q) o.q = (a.q.day || '') >= (b.q.day || '') ? a.q : b.q; else o.q = a.q || b.q || null;
  o.sound = a.sound !== false;
  return o;
}

// ---------- progress sync ----------
// meta.rev = updated_at of the cloud row this device last saw/wrote. If the cloud row still has that rev,
// nobody else wrote, so this device's save wins as-is (spent gems stay spent). Otherwise another device
// played too, so both saves are merged.
let apply = null; // app callback: apply(mergedState)
async function pullRow() {
  const t = await token();
  const rows = await call('/rest/v1/progress?select=data,updated_at&user_id=eq.' + sess.id, { method: 'GET', token: t });
  return rows && rows[0] ? rows[0] : null;
}
async function write(data, keepalive) {
  const t = await token(), at = new Date().toISOString();
  await call('/rest/v1/progress?on_conflict=user_id', { token: t, keepalive, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { user_id: sess.id, data, updated_at: at } });
  meta.rev = at; meta.at = Date.now(); meta.err = null; keepMeta(); emit();
}
let pending = null, timer = null, busy = false;
// full two-way sync: local state -> merged with cloud if needed -> written back
async function sync(local, keepalive) {
  if (!sess) return;
  const row = keepalive ? { updated_at: meta.rev } : await pullRow();
  let data = local;
  if (row && row.data && row.updated_at !== meta.rev) {
    data = meta.dirty || !meta.rev ? merge(local, row.data) : row.data; // untouched device: just take the cloud copy
    if (apply) apply(data);
    if (!meta.dirty && meta.rev && data === row.data) { meta.rev = row.updated_at; meta.at = Date.now(); keepMeta(); emit(); return; }
  }
  if (!row && !meta.dirty && meta.rev) { meta.rev = null; }
  await write(JSON.parse(JSON.stringify(data)), keepalive);
  if (!pending) { meta.dirty = false; keepMeta(); }
}
function queue(S) {
  if (!sess) return;
  pending = S; if (!meta.dirty) { meta.dirty = true; keepMeta(); }
  clearTimeout(timer); timer = setTimeout(flush, 2500);
}
async function flush(keepalive) {
  clearTimeout(timer);
  if (!sess || busy || !(pending || meta.dirty)) return;
  const d = pending; pending = null; busy = true;
  try { if (d) await sync(d, keepalive === true); }
  catch (e) { pending = pending || d; meta.err = e.message; keepMeta(); emit(); if (!e.offline && e.status !== 401) timer = setTimeout(flush, 15000); }
  finally { busy = false; }
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(true); });
addEventListener('pagehide', () => flush(true));
addEventListener('online', () => flush());

window.Cloud = {
  get user() { return sess ? { email: sess.email, id: sess.id } : null; },
  get lastSync() { return meta.at || null; },
  get lastError() { return meta.err || null; },
  get dirty() { return !!meta.dirty; },
  onChange(f) { listeners.push(f); },
  merge, queue, flush,
  setApply(f) { apply = f; },
  // on open / login: pull the cloud copy and merge with this device
  async syncNow(S) { if (!sess || busy) return; busy = true; pending = null; try { await sync(S); } catch (e) { meta.err = e.message; keepMeta(); emit(); throw e; } finally { busy = false; } },
  // overwrite the cloud copy (used by Reset and Restore-from-code)
  async replace(S) { pending = null; await write(JSON.parse(JSON.stringify(S))); meta.dirty = false; keepMeta(); },
  async signUp(email, password) {
    const j = await call('/auth/v1/signup', { body: { email, password } });
    if (!j || !j.access_token) throw new Error('Account created. Check your email to confirm it, then log in.');
    setSession(j);
  },
  async logIn(email, password) { setSession(await call('/auth/v1/token?grant_type=password', { body: { email, password } })); },
  async sendResetCode(email) { await call('/auth/v1/recover', { body: { email } }); },
  // verify the 6-digit code from the email, then set the new password (the code logs the user in)
  async resetPassword(email, code, password) {
    setSession(await call('/auth/v1/verify', { body: { type: 'recovery', email, token: String(code).replace(/\D/g, '') } }));
    await call('/auth/v1/user', { method: 'PUT', token: await token(), body: { password } });
  },
  async logOut() {
    try { await flush(); } catch (e) {}
    try { await call('/auth/v1/logout', { token: await token() }); } catch (e) {}
    sess = null; meta = {}; keep(); keepMeta(); emit();
  },
  async deleteAccount(password) {
    await call('/auth/v1/token?grant_type=password', { body: { email: sess.email, password } });
    await call('/rest/v1/rpc/delete_me', { token: await token(), body: {} });
    sess = null; meta = {}; keep(); keepMeta(); emit();
  }
};
})();
