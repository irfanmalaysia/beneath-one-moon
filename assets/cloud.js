/* Beneath One Moon: sign-in and sync with Firebase. Design changes do not need this file.
   Where things are kept:
     users/{me}                  my settings, rest mode and which garden is mine (only I can read it)
     users/{me}/days/{date}      my good deeds, day by day (only I can read them)
     users/{me}/letters/{id}     my private letters
     gardens/{id}                the two members, names, lights
     gardens/{id}/tally|reads|notes|letters   what the two of us share
     .../letters/{id}/body/text  the words of a letter; the server keeps them shut until the opening day */
const V = 'https://www.gstatic.com/firebasejs/13.5.1/';

export async function connect(config, app) {
  const [{ initializeApp }, A, F] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-firestore.js')]);
  const fb = initializeApp(config), auth = A.getAuth(fb);
  const db = F.initializeFirestore(fb, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  const { doc, collection } = F, AB = ['a', 'b'], KINDS = ['quran', 'puasa', 'sedekah', 'zikir'];
  let uid = null, gid = null, stops = [], open = false, timer = null, shadow = null, wasPair = null;
  /* what the server has, kept up to date by the listeners */
  let M;
  const empty = () => ({ garden: null, me: {}, tally: {}, days: {}, reads: {}, notes: {}, shared: {}, secret: {}, words: {} });
  const G = (...p) => doc(db, 'gardens', gid, ...p), U = (...p) => doc(db, 'users', uid, ...p);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), copy = x => JSON.parse(JSON.stringify(x));
  const fail = e => { console.error(e); app.toast(e.code === 'permission-denied' ? 'That could not be saved. Please try again' : 'Something went wrong. Please try again'); };
  const sent = p => p.catch(fail);

  const tidy = l => { const o = {}; if ((l.solat || []).some(Boolean)) o.solat = l.solat.map(x => (x ? 1 : 0)); for (const k of KINDS) if (l[k]) o[k] = 1; return o; };
  function sum() {
    const t = { water: 0, quran: 0, puasa: 0, sedekah: 0, zikir: 0, days: [] };
    for (const d of Object.keys(M.days).sort()) { const l = M.days[d]; if (!Object.keys(l).length) continue; t.water += (l.solat || []).filter(Boolean).length; for (const k of KINDS) t[k] += l[k] ? 1 : 0; t.days.push(d); }
    t.days = t.days.slice(-40); return t;
  }

  /* server data -> the shape the app draws from */
  function compose() {
    const g = M.garden, me = g.members.indexOf(uid), you = 1 - me, who = u => { const i = g.members.indexOf(u); return i < 0 ? you : i; }, P = {};
    P.me = me; P.names = AB.map(k => g.names[k]); P.light = AB.map(k => g.light[k]); P.char = g.char; P.since = g.since; P.named = true; P.sample = false;
    P.paired = g.members.length > 1; P.rest = [false, false]; P.rest[me] = !!M.me.rest; P.phone = ['', '']; P.phone[you] = M.me.phone || '';
    P.boxNames = M.me.boxNames ? [...M.me.boxNames] : app.boxes();
    P.logs = {}; for (const d in M.days) { P.logs[d] = [{}, {}]; P.logs[d][me] = copy(M.days[d]); }
    const t = M.tally[g.members[you]]; P.tally = t || null; for (const d of (t && t.days) || []) (P.logs[d] ??= [{}, {}])[you] = { any: 1 };
    P.reads = Object.entries(M.reads).sort((a, b) => a[0] - b[0]).map(([id, r]) => ({ id: +id, who: r.jump ? -1 : who(r.by), from: r.from, to: r.to, date: r.date, round: r.round }));
    const top = P.reads.reduce((a, r) => Math.max(a, r.round), 1), last = P.reads.filter(r => r.round === top).pop(); P.round = last && last.who >= 0 && last.to >= app.MAX ? top + 1 : top;
    P.notes = Object.entries(M.notes).map(([id, n]) => ({ id: +id, by: who(n.by), text: n.text, date: n.date, seen: n.seen }));
    const letter = ([id, l]) => ({ id: +id, by: who(l.by), box: l.box, date: l.date, open: l.openDate || '', share: l.share, seen: l.seen, title: M.words[id]?.title || '', body: M.words[id]?.body ?? null });
    P.letters = [...Object.entries(M.shared), ...Object.entries(M.secret)].sort((a, b) => a[0] - b[0]).map(letter);
    return P;
  }
  /* what the screen depends on; used to redraw only when something really changed */
  let seenSig = '';
  const sig = S => JSON.stringify([S.me, S.names, S.light, S.char, S.rest, S.phone, S.boxNames, S.paired, S.round, S.tally, S.reads.map(r => [r.who, r.from, r.to, r.date]), S.notes, S.letters, Object.keys(S.logs).sort().map(d => [d, tidy(S.logs[d][S.me] || {}), (S.logs[d][1 - S.me] || {}).any]).filter(x => x[2] || Object.keys(x[1]).length)]);
  function apply() {
    const P = compose(); shadow = copy(P); Object.assign(app.state(), P);
  }

  /* the app's changes -> server */
  function push() {
    clearTimeout(timer); timer = null; if (!open || !shadow) return;
    const S = app.state(), b = F.writeBatch(db); let n = 0; const me = shadow.me, you = 1 - me, set = (r, v) => { b.set(r, v); n++; };
    const look = {}; AB.forEach((k, i) => { const nm = (S.names[i] || '').trim().slice(0, 24); if (nm && nm !== shadow.names[i]) { look['names.' + k] = nm; M.garden.names[k] = nm; } if (S.light[i] !== shadow.light[i]) { look['light.' + k] = S.light[i]; M.garden.light[k] = S.light[i]; } });
    if (S.char !== shadow.char) look.char = M.garden.char = S.char; if (Object.keys(look).length) { b.update(G(), look); n++; }
    const pref = {}; if (!!S.rest[me] !== shadow.rest[me]) pref.rest = !!S.rest[me]; if (S.phone[you] !== shadow.phone[you]) pref.phone = S.phone[you].slice(0, 30); if (!same(S.boxNames, shadow.boxNames)) pref.boxNames = S.boxNames.map(x => String(x).slice(0, 32));
    if (Object.keys(pref).length) { Object.assign(M.me, pref); b.set(U(), pref, { merge: true }); n++; }
    let days = false; for (const d of new Set([...Object.keys(S.logs), ...Object.keys(shadow.logs)])) { const a = tidy((S.logs[d] || [{}, {}])[me] || {}), o = tidy((shadow.logs[d] || [{}, {}])[me] || {}); if (!same(a, o)) { M.days[d] = a; set(U('days', d), a); days = true; } }
    if (days) { M.tally[uid] = sum(); set(G('tally', uid), M.tally[uid]); }
    let id = Date.now(); for (const r of S.reads) if (!r.id) { while (M.reads[id]) id++; r.id = id; M.reads[id] = { by: uid, from: r.from, to: r.to, date: r.date, round: r.round, jump: r.who < 0 }; set(G('reads', String(id)), M.reads[id]); }
    const gone = (old, now) => old.filter(x => !now.some(y => y.id === x.id));
    for (const r of gone(shadow.reads, S.reads)) if (M.reads[r.id]?.by === uid) { delete M.reads[r.id]; b.delete(G('reads', String(r.id))); n++; }
    for (const x of S.notes) { const o = M.notes[x.id]; if (!o) { if (x.by !== me || shadow.notes.some(y => y.id === x.id)) continue; M.notes[x.id] = { by: uid, text: x.text, date: x.date, seen: false }; set(G('notes', String(x.id)), M.notes[x.id]); } else if (x.seen && !o.seen && o.by !== uid) { o.seen = true; b.update(G('notes', String(x.id)), { seen: true }); n++; } }
    for (const x of gone(shadow.notes, S.notes)) if (M.notes[x.id]?.by === uid) { delete M.notes[x.id]; b.delete(G('notes', String(x.id))); n++; }
    for (const x of S.letters) { const o = M.shared[x.id] || M.secret[x.id];
      if (!o) { if (x.by !== me || x.body == null || shadow.letters.some(y => y.id === x.id)) continue; const at = x.share ? G : U, l = { by: uid, box: x.box, date: x.date, openDate: x.open || '', open: x.open ? F.Timestamp.fromDate(app.midnight(x.open)) : null, share: !!x.share, seen: false }, w = { title: x.title || '', body: x.body.slice(0, 20000) };
        (x.share ? M.shared : M.secret)[x.id] = l; if (!app.locked(x)) M.words[x.id] = w; set(at('letters', String(x.id)), l); set(at('letters', String(x.id), 'body', 'text'), w); }
      else if (x.seen && !o.seen && o.by !== uid) { o.seen = true; b.update(G('letters', String(x.id)), { seen: true }); n++; } }
    for (const x of gone(shadow.letters, S.letters)) { const o = M.shared[x.id] || M.secret[x.id]; if (o?.by !== uid) continue; const at = M.shared[x.id] ? G : U; delete M.shared[x.id]; delete M.secret[x.id]; b.delete(at('letters', String(x.id), 'body', 'text')); b.delete(at('letters', String(x.id))); n += 2; }
    if (n) sent(b.commit());
    apply(); if (sig(app.state()) !== seenSig) app.refresh();
  }

  /* fetch the words of letters that are allowed to be open */
  const asked = {};
  async function words() {
    for (const [set, at] of [[M.shared, G], [M.secret, U]]) for (const id in set) {
      if (M.words[id] || asked[id] || app.locked({ open: set[id].openDate })) continue; asked[id] = true;
      try { const s = await F.getDoc(at('letters', id, 'body', 'text')); if (s.exists()) { M.words[id] = s.data(); changed(); } } catch (e) { console.warn('letter not open yet', e.code); } finally { setTimeout(() => delete asked[id], 4000); } }
  }
  function changed() {
    if (!open) return; push(); apply(); const pair = M.garden.members.length > 1;
    if (wasPair === false && pair) app.joined(M.garden.names.b); wasPair = pair; if (sig(app.state()) !== seenSig) app.refresh(); words();
  }

  function enter(id) {
    return new Promise((done, no) => {
      leave(); gid = id; M = empty(); const need = new Set(['garden', 'me', 'tally', 'days', 'reads', 'notes', 'shared', 'secret']);
      const got = k => { need.delete(k); if (open) changed(); else if (!need.size) { open = true; wasPair = M.garden.members.length > 1; app.local(uid); apply(); words(); done(); } };
      const bad = e => { if (!open) no(e); else fail(e); };
      const one = (k, r) => stops.push(F.onSnapshot(r, s => { M[k] = s.data() || {}; got(k); }, bad));
      const many = (k, r, after) => stops.push(F.onSnapshot(r, s => { const m = {}; s.forEach(d => { m[d.id] = d.data(); }); M[k] = m; after && after(s); got(k); }, bad));
      one('garden', G()); one('me', U()); many('tally', collection(db, 'gardens', gid, 'tally')); many('reads', collection(db, 'gardens', gid, 'reads')); many('notes', collection(db, 'gardens', gid, 'notes')); many('shared', collection(db, 'gardens', gid, 'letters')); many('secret', collection(db, 'users', uid, 'letters'));
      /* if my days and my totals ever disagree, the days are right */
      many('days', collection(db, 'users', uid, 'days'), s => { if (open && !s.metadata.fromCache && !s.metadata.hasPendingWrites && !same(sum(), M.tally[uid] && { ...sum(), ...M.tally[uid] })) { M.tally[uid] = sum(); sent(F.setDoc(G('tally', uid), M.tally[uid])); } });
    });
  }
  function leave() { stops.forEach(f => f()); stops = []; open = false; shadow = null; gid = null; }

  const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const newCode = () => [...crypto.getRandomValues(new Uint32Array(8))].map(x => LETTERS[x % LETTERS.length]).join('');
  const api = {
    email: () => auth.currentUser?.email || '',
    push, drew() { if (open) seenSig = sig(app.state()); }, later() { if (open && !timer) timer = setTimeout(push, 350); },
    async signIn() { const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await A.signInWithPopup(auth, p); },
    async signOut() { const id = uid; push(); await F.waitForPendingWrites(db).catch(() => {}); leave(); await A.signOut(auth); await F.terminate(db); await F.clearIndexedDbPersistence(db).catch(() => {}); app.forget(id); location.reload(); },
    async create(o) {
      const g = doc(collection(db, 'gardens')), b = F.writeBatch(db);
      b.set(g, { members: [uid], names: { a: o.names[0], b: o.names[1] }, light: { a: o.light[0], b: o.light[1] }, char: o.char, since: app.today() }); b.set(U(), { garden: g.id }, { merge: true });
      await b.commit(); await enter(g.id);
    },
    /* the same code is shown again until it is nearly out of time */
    async invite() {
      const k = M.me.invite; if (k && k.until > Date.now() + 864e5) return k.code; const code = newCode(), until = Date.now() + 7 * 864e5, g = M.garden;
      await F.setDoc(doc(db, 'invites', code), { by: uid, garden: gid, names: g.names, light: g.light, char: g.char, until: F.Timestamp.fromMillis(until) }); M.me.invite = { code, until }; await F.setDoc(U(), { invite: { code, until } }, { merge: true }); return code;
    },
    async find(code) { const s = await F.getDoc(doc(db, 'invites', code)); if (!s.exists()) throw new Error('no invite'); const d = s.data(); if (d.by === uid) throw new Error('own invite'); return { code, ...d }; },
    async join(i, o) {
      const g = doc(db, 'gardens', i.garden), b = F.writeBatch(db);
      b.update(g, { members: F.arrayUnion(uid), 'names.b': o.names[1], 'light.b': o.light[1], joinedWith: i.code }); b.set(U(), { garden: i.garden }, { merge: true }); await b.commit(); await enter(i.garden);
    }
  };
  addEventListener('pagehide', push); document.addEventListener('visibilitychange', () => { if (document.hidden) push(); else if (open) changed(); });
  A.onAuthStateChanged(auth, async u => {
    if (!u) { uid = null; return app.gate('signin'); } uid = u.uid;
    try { const s = await F.getDoc(U()), id = s.exists() && s.data().garden; if (!id) return app.gate('choose', (u.displayName || '').split(' ')[0]); await enter(id); app.ready(); }
    catch (e) { console.error(e); app.gate('offline'); }
  });
  return api;
}
