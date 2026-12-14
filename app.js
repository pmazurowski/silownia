import * as D from './data.js';
import * as L from './logic.js';

// ---------- dane startowe: biblioteka, plan Push/Pull (8.12.2026), trening z 8.12 ----------
// id, nazwa, partia, pomocnicze, sprzęt, [krok kg, jednostronne, mnożnik objętości]
// 14.12: „Nogi” podzielone na przód i tył uda; martwy ciąg = prostowanie bioder: tył uda × 1, pośladki i plecy (prostowniki trzymają) × 0,5
const LIB = [
  ['lawka-plaska', 'Wyciskanie na ławce płaskiej', 'Klatka', ['Triceps', 'Barki'], 'sztanga'], ['lawka-skosna', 'Wyciskanie sztangi na ławce skośnej', 'Klatka', ['Barki', 'Triceps'], 'sztanga'],
  ['skos-hantle', 'Wyciskanie sztangielek na ławce skośnej', 'Klatka', ['Barki', 'Triceps'], 'hantle'], ['plaska-hantle', 'Wyciskanie sztangielek na ławce płaskiej', 'Klatka', ['Triceps', 'Barki'], 'hantle'],
  ['rozpietki-maszyna', 'Rozpiętki na maszynie', 'Klatka', [], 'maszyna'], ['rozpietki-wyciag', 'Krzyżowanie linek wyciągu', 'Klatka', [], 'wyciąg'],
  ['poręcze', 'Pompki na poręczach', 'Klatka', ['Triceps'], 'masa ciała'], ['wyciskanie-maszyna', 'Wyciskanie na maszynie (klatka)', 'Klatka', ['Triceps'], 'maszyna'],
  ['zolnierskie', 'Wyciskanie żołnierskie', 'Barki', ['Triceps'], 'sztanga'], ['barki-hantle', 'Wyciskanie sztangielek nad głowę', 'Barki', ['Triceps'], 'hantle'],
  ['wznosy-hantle', 'Wznosy bokiem sztangielkami', 'Barki', [], 'hantle', 1], ['wznosy-maszyna', 'Wznosy bokiem na maszynie', 'Barki', [], 'maszyna'],
  ['wznosy-wyciag', 'Wznosy bokiem na wyciągu', 'Barki', [], 'wyciąg', 2.5, 1], ['face-pull', 'Face pull', 'Barki', ['Plecy'], 'wyciąg'],
  ['odwrotne-rozpietki', 'Odwrotne rozpiętki na maszynie', 'Barki', ['Plecy'], 'maszyna'],
  ['triceps-wyciag', 'Prostowanie ramion na wyciągu górnym', 'Triceps', [], 'wyciąg'], ['triceps-nad-glowa', 'Prostowanie ramion nad głową na wyciągu', 'Triceps', [], 'wyciąg'],
  ['francuskie', 'Wyciskanie francuskie', 'Triceps', [], 'sztanga'], ['waskie', 'Wyciskanie wąskim chwytem', 'Triceps', ['Klatka'], 'sztanga'],
  ['martwy', 'Martwy ciąg', 'Tył uda', ['Pośladki', 'Plecy'], 'sztanga'], ['sciaganie', 'Ściąganie drążka wyciągu do klatki', 'Plecy', ['Biceps'], 'wyciąg'],
  ['podciaganie', 'Podciąganie na drążku', 'Plecy', ['Biceps'], 'masa ciała'], ['wioslo-sztanga', 'Wiosłowanie sztangą', 'Plecy', ['Biceps'], 'sztanga'],
  ['wioslo-jednoracz', 'Wiosłowanie sztangielką jednorącz', 'Plecy', ['Biceps'], 'hantle', 2.5, 1], ['wioslo-wyciag', 'Przyciąganie linki wyciągu dolnego siedząc', 'Plecy', ['Biceps'], 'wyciąg'],
  ['wioslo-maszyna', 'Wiosłowanie na maszynie', 'Plecy', ['Biceps'], 'maszyna'], ['pullover', 'Narciarz na wyciągu (pullover)', 'Plecy', [], 'wyciąg'],
  ['szrugsy', 'Szrugsy ze sztangielkami', 'Plecy', [], 'hantle'], ['przeprosty', 'Wyprosty tułowia na ławce rzymskiej', 'Plecy', ['Pośladki'], 'masa ciała'],
  ['biceps-hantle', 'Uginanie ramion ze sztangielkami', 'Biceps', [], 'hantle', 1], ['biceps-sztanga', 'Uginanie ramion ze sztangą', 'Biceps', [], 'sztanga'],
  ['mlotki', 'Uginanie młotkowe', 'Biceps', ['Przedramiona'], 'hantle', 1], ['modlitewnik', 'Uginanie na modlitewniku', 'Biceps', [], 'maszyna'],
  ['biceps-wyciag', 'Uginanie ramion na wyciągu dolnym', 'Biceps', [], 'wyciąg'],
  ['przysiad', 'Przysiad ze sztangą', 'Przód uda', ['Pośladki'], 'sztanga'], ['suwnica', 'Wyciskanie nogami na suwnicy', 'Przód uda', ['Pośladki'], 'maszyna', 10],
  ['wyprosty-nog', 'Prostowanie nóg na maszynie', 'Przód uda', [], 'maszyna'], ['uginanie-nog', 'Uginanie nóg na maszynie', 'Tył uda', [], 'maszyna'],
  ['rdl', 'Rumuński martwy ciąg', 'Tył uda', ['Pośladki', 'Plecy'], 'sztanga'], ['wykroki', 'Wykroki ze sztangielkami', 'Przód uda', ['Pośladki'], 'hantle'],
  ['bulgarskie', 'Przysiad bułgarski', 'Przód uda', ['Pośladki'], 'hantle', 2.5, 1], ['hip-thrust', 'Hip thrust', 'Pośladki', ['Tył uda'], 'sztanga'],
  ['lydki-stojac', 'Wspięcia na palce stojąc', 'Łydki', [], 'maszyna'], ['lydki-siedzac', 'Wspięcia na palce siedząc', 'Łydki', [], 'maszyna'],
  ['allahy', 'Spięcia brzucha na wyciągu', 'Brzuch', [], 'wyciąg'], ['unoszenie-nog', 'Unoszenie nóg w zwisie', 'Brzuch', [], 'masa ciała'],
  ['przedramiona', 'Uginanie nadgarstków', 'Przedramiona', [], 'hantle', 1],
];
const STEP = { sztanga: 2.5, hantle: 2.5, maszyna: 5, 'wyciąg': 5, 'masa ciała': 2.5 };
const GROUPS = ['Klatka', 'Plecy', 'Barki', 'Biceps', 'Triceps', 'Przód uda', 'Tył uda', 'Pośladki', 'Łydki', 'Brzuch', 'Przedramiona'];
const EQUIP = Object.keys(STEP);
const exData = (name, group, secondary, equip, step, uni) => ({ name, group, secondary, equip, step: step || STEP[equip], uni: !!uni, mult: equip === 'hantle' || uni ? 2 : 1 });
const pe = ([ex, sets, r1, r2, rest, warm]) => ({ ex, sets, r1, r2, rest, warm, kg: null });
const PLAN0 = { name: 'Push / Pull', active: true, days: [
  { id: 'push', name: 'PUSH', ex: [['lawka-plaska', 4, 6, 8, 180, 2], ['skos-hantle', 3, 8, 10, 120, 1], ['zolnierskie', 3, 8, 10, 120, 1], ['rozpietki-maszyna', 3, 10, 12, 90, 0], ['wznosy-hantle', 3, 12, 15, 90, 0], ['triceps-wyciag', 3, 10, 12, 90, 0]].map(pe) },
  { id: 'pull', name: 'PULL', ex: [['martwy', 3, 4, 6, 180, 2], ['sciaganie', 3, 6, 10, 120, 1], ['wioslo-sztanga', 4, 8, 10, 120, 1], ['wioslo-jednoracz', 3, 10, 12, 90, 0], ['wznosy-maszyna', 3, 12, 15, 90, 0], ['biceps-hantle', 3, 10, 12, 90, 0]].map(pe) }] };
const IMPORT0 = [[[20, 12], [30, 10], [30, 8], [30, 6]], [[10, 8], [12.5, 8], null], [[20, 8], [20, 10], [20, 8]], [[27, 10], [27, 12], [32, 8]], [[5, 10], [5, 10], [5, 10]], [[10, 20], [15, 10], [15, 10]]];
const SET0 = () => ({ goal: 2, gyms: ['Główna', 'Druga'], rest: 120, step: 2.5, theme: 'dark', sound: true, bw: 82, telegram: { code: String(100000 + Math.floor(Math.random() * 900000)), weightAt: '06:50', trainAt: '16:00', weightOn: true, trainOn: true } });
async function seed() {
  if (D.get('settings', 'settings')) return;
  for (const [id, n, g, sec, eq, step, uni] of LIB) await D.put('exercise', id, exData(n, g, sec, eq, step, uni));
  await D.put('plan', 'plan-pp', JSON.parse(JSON.stringify(PLAN0)));
  const st = new Date(2026, 11, 8, 18).getTime();
  await D.put('workout', 'imp-2026-12-08', { day: 'PUSH', dayId: 'push', planId: 'plan-pp', gym: 'Główna', start: st, end: st, imported: true, pauses: [], tz: 'Europe/Warsaw',
    ex: PLAN0.days[0].ex.map((p, i) => ({ ex: p.ex, name: LIB.find(x => x[0] === p.ex)[1], r1: p.r1, r2: p.r2, rest: p.rest, sets: IMPORT0[i].map(x => x ? { kg: x[0], reps: x[1], st: 'done' } : { kg: null, reps: null, st: 'skip' }) })) });
  await D.put('settings', 'settings', SET0());
}

// ---------- pomocnicze ----------
const $ = s => document.querySelector(s), app = $('#app'), now = () => Date.now();
const pad = n => String(n).padStart(2, '0');
const mss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + pad(s % 60); };
const hms = s => { s = Math.max(0, Math.floor(s)); return pad(s / 3600 | 0) + ':' + pad((s % 3600) / 60 | 0) + ':' + pad(s % 60); };
const kgf = v => v == null ? '–' : String(+(+v).toFixed(2)).replace('.', ',');
const f1 = v => v == null ? '–' : String(+v.toFixed(1)).replace('.', ',');
const hhmm = t => new Date(t).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
const dm = t => new Date(t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'numeric' });
const dmy = t => new Date(t).toLocaleDateString('pl-PL');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = s => { const v = parseFloat(String(s).replace(',', '.')); return isNaN(v) ? null : v; };
const uid = () => crypto.randomUUID ? crypto.randomUUID() : String(now()) + Math.random().toString(16).slice(2);
const S = () => D.get('settings', 'settings') || SET0();
const EXO = id => D.get('exercise', id) || { name: id, group: 'Inne', secondary: [], equip: 'sztanga', step: 2.5, mult: 1 };
const gymDep = id => ['maszyna', 'wyciąg'].includes(EXO(id).equip);
const multOf = id => EXO(id).mult || 1;
const done = () => D.list('workout').filter(w => w.end).sort((a, b) => a.start - b.start);
const plans = () => D.list('plan');
const plan = () => plans().find(p => p.active) || plans()[0];
const weights = () => D.list('weight').sort((a, b) => a.id < b.id ? -1 : 1);
const bwAvg = () => { const w = L.weightStats(weights(), L.dayKey(now())).a7; return w.n ? w.v : null; };
const vol = w => L.volume(w, multOf);
const pl = (n, a, b, c) => n + ' ' + (n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c);   // 1 seria, 2 serie, 5 serii
const tag = (t, on) => `<span class="tag ${on ? 'on' : ''}">${t}</span>`;

let W = null, view = 'start', arg = null, sheet = null, ui = { cur: 0, sel: null }, AC, WL, PICK = {};
const refreshW = () => { W = D.list('workout').find(w => !w.end) || null; };
const saveW = () => D.put('workout', W.id, W);
// Koniec treningu: ręczny, po ostatniej serii planu ('last') albo sam po 20 min bez serii ('idle'); pusty trening do Kosza
async function closeW(t, why) {
  const id = W.id, empty = L.closeAt(W, t, why);
  await D.put('workout', id, W, empty); W = null; if (WL) WL.release();
  if (empty) { go('start'); toast('Trening bez serii odrzucony (Kosz)'); } else go('sum', id);
}

// ---------- trening ----------
function newEx(p, gym) {
  const x = EXO(p.ex), last = L.lastFor(done(), p.ex, gym, gymDep(p.ex)), sets = [];
  const first = last ? last.sets[0].kg : p.kg;
  for (let i = 0; i < (p.warm || 0); i++) sets.push({ kg: first == null ? null : Math.max(0, Math.round(first * (0.4 + 0.25 * i) / x.step) * x.step), reps: 10 - 2 * i, st: 'plan', warm: 1 });
  for (let i = 0; i < p.sets; i++) { const q = last && (last.sets[i] || last.sets[last.sets.length - 1]); sets.push({ kg: q ? q.kg : p.kg, reps: q ? q.reps : p.r1, st: 'plan' }); }
  return { ex: p.ex, name: x.name, r1: p.r1, r2: p.r2, rest: p.rest, sets };
}
async function startWorkout(dayId, gym) {
  const p = plan(), d = p && p.days.find(x => x.id === dayId);
  W = { day: d ? d.name : 'Pusty', dayId: d ? d.id : null, planId: d ? p.id : null, gym, start: now(), end: null, pauses: [], pausedAt: null, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, ex: d ? d.ex.map(x => newEx(x, gym)) : [] };
  ui = { cur: 0, sel: null };
  await D.put('workout', uid(), W); wake(); go('trening');
}
const runSet = () => { for (let i = 0; i < W.ex.length; i++) { const j = W.ex[i].sets.findIndex(s => s.st === 'run'); if (j >= 0) return { i, j }; } return null; };
function nextSet() {
  const k = [...W.ex.keys()], order = k.slice(ui.cur).concat(k.slice(0, ui.cur));
  for (const i of order) { const j = W.ex[i].sets.findIndex(s => s.st === 'plan'); if (j >= 0) return { i, j }; }
  return null;
}
function lastDone() { let b = null; W.ex.forEach((e, i) => e.sets.forEach((s, j) => { if (s.st === 'done' && s.t1 && (!b || s.t1 > b.t)) b = { i, j, t: s.t1 }; })); return b; }
const lastOf = e => L.lastFor(done(), e.ex, W.gym, gymDep(e.ex));
// Pierwszy raz: ciężar idzie za serią na puste serie niżej, dopóki ich nie ruszysz
function kgFollow(e, j, v) { const s = e.sets[j]; s.kg = v; delete s.auto; e.sets.forEach((x, k) => { if (k > j && x.st === 'plan' && (x.kg == null || x.auto) && !x.warm === !s.warm) { x.kg = v; x.auto = 1; } }); }
const cardioTxt = c => [c.min != null && c.min + ' min', c.kmh != null && kgf(c.kmh) + ' km/h', c.inc != null && kgf(c.inc) + '%'].filter(Boolean).join(' · ');
// Pola treningu (kg, powtórzenia, bieżnia): zapis w trakcie pisania, bez przerysowania ekranu, żeby nie zamykać klawiatury
function fieldIn(el) {
  const c = el.dataset.c, v = el.value.trim() === '' ? null : num(el.value);
  if (c === 'kg' || c === 'reps') {
    const e = W.ex[+el.dataset.i]; if (!e || v == null || v < 0 || v > (c === 'kg' ? 500 : 100)) return false;
    if (c === 'kg') kgFollow(e, +el.dataset.j, v); else e.sets[+el.dataset.j].reps = Math.round(v);
  } else {
    if (v != null && (v < 0 || v > { min: 300, kmh: 25, inc: 30 }[c])) return false;
    const o = W.cardio || {}; if (v == null) delete o[c]; else o[c] = v;
    W.cardio = Object.keys(o).length ? o : undefined;
  }
  saveW(); return true;
}
function hintOf(e) { const x = EXO(e.ex); return L.hint(e.sets.filter(s => !s.warm).length, e.r1, e.r2, x.step, L.recent(done(), e.ex, W.gym, gymDep(e.ex), 2), (x.secondary || []).length > 0); }

// ---------- widoki ----------
function vLogin() {
  return `<div style="padding-top:18vh"><h1>Siłownia</h1><p class="mute">Twój dziennik treningów. Zaloguj się, żeby dane były w bazie i na wszystkich urządzeniach.</p>
    <button class="btn big acc" data-a="login">Zaloguj przez Google</button>${D.status.error ? `<p class="s" style="color:var(--warn)">${esc(D.status.error)}</p>` : ''}</div>`;
}
function vStart() {
  const ws = done(), last = ws[ws.length - 1], p = plan(), s = S();
  const days = p ? p.days : [], li = last ? days.findIndex(d => d.id === last.dayId) : -1, next = days[(li + 1) % days.length];
  const wk = L.weekInfo(ws, s.goal), st = L.streak(ws, s.goal), wst = L.weightStats(weights(), L.dayKey(now())), wl = weights().slice(-1)[0];
  let h = `<div class="row"><h1 class="sp">${new Date().toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })}</h1>${syncDot()}</div>`;
  if (W) h += `<div class="card"><div class="xs mute">TRENING W TOKU</div><div class="big">${esc(W.day)}</div><button class="btn big acc" style="margin-top:12px" data-a="go" data-v="trening">Wróć do treningu</button></div>`;
  else h += `<div class="card"><div class="xs mute">NASTĘPNY TRENING</div><div class="big">${next ? esc(next.name) : 'Pusty'}</div><div class="s mute">${last ? `ostatnio ${esc(last.day)} · ${dm(last.start)} · siłownia ${esc(last.gym)}` : 'pierwszy trening'}</div>
    <button class="btn big acc" style="margin-top:12px" data-a="startW" data-day="${next ? next.id : ''}" data-gym="${esc(last ? last.gym : s.gyms[0])}">Rozpocznij ${next ? esc(next.name) : 'trening'}</button>
    <button class="btn ghost" style="width:100%;margin-top:8px" data-a="pick">Zmień dzień albo siłownię</button></div>`;
  h += `<h2>Ten tydzień</h2><div class="card"><div class="row"><div class="big">${wk.done} <span class="mute" style="font-size:18px">z ${s.goal}</span></div><div class="sp s mute">treningów w tygodniu${st ? ` · seria ${st} tyg. z celem` : ''}</div></div>
    <div class="dots">${['pn', 'wt', 'śr', 'cz', 'pt', 'so', 'nd'].map((x, i) => `<span class="${wk.days.has(i) ? 'on' : ''}"><i></i>${x}</span>`).join('')}</div></div>`;
  if (last) {
    const prs = last.ex.flatMap(e => e.sets.filter(x => x.pr).map(x => `${esc(e.name)}: ${kgf(x.kg)} × ${x.reps}`));
    h += `<h2>Ostatni trening</h2><div class="card tap" data-a="go" data-v="hd" data-arg="${last.id}"><div class="row"><div class="sp"><div class="b">${esc(last.day)} · ${dm(last.start)}</div><div class="s mute">${pl(last.ex.reduce((a, e) => a + L.work(e.sets).length, 0), 'seria', 'serie', 'serii')} · ${Math.round(vol(last)).toLocaleString('pl-PL')} kg${last.imported ? ' · dodany wstecz' : ' · ' + hms(L.durS(last))}</div>${prs.length ? `<div class="s" style="margin-top:4px">🏆 ${prs.slice(0, 3).join(' · ')}</div>` : ''}</div><span class="mute">›</span></div></div>`;
  }
  h += `<h2>Masa ciała</h2><div class="card tap" data-a="tab" data-v="waga">${wl ? `<div class="row"><div class="big">${kgf(wl.kg)} kg</div><div class="sp s mute">${wl.id === L.dayKey(now()) ? 'dziś' : dm(Date.parse(wl.id))} · średnia 7 dni ${f1(wst.a7.v)} (${pl(wst.a7.n, 'pomiar', 'pomiary', 'pomiarów')})${wst.week != null ? ` · tydzień ${wst.week > 0 ? '+' : ''}${f1(wst.week)}` : ''}</div></div>` : '<div class="b">Brak pomiarów</div><div class="s mute">Napisz „82,4” w temacie Waga na Telegramie albo dodaj tutaj.</div>'}</div>`;
  const ins = L.insights(ws, EXO);
  h += `<h2>Wnioski z danych</h2><div class="card s">${ins.length ? ins.slice(0, 4).map(i => `<div style="margin:4px 0">• ${esc(i.txt)}<div class="xs mute">${esc(i.basis)}</div></div>`).join('') : `<span class="mute">Pojawią się, gdy będzie dość danych (np. 4 treningi z tym samym ćwiczeniem). Teraz: ${ws.length} ${ws.length === 1 ? 'trening' : 'treningów'}.</span>`}<div class="xs mute" style="margin-top:6px">To obserwacje, nie polecenia: plan zmieniasz tylko Ty.</div></div>`;
  return h;
}
function syncDot() {
  if (!D.SB_URL) return '<span class="tag">LOKALNIE</span>';
  return D.status.error ? `<span id="sync" class="tag warn tap" data-a="go" data-v="set" title="${esc(D.status.error)}">⚠︎ SYNC</span>` : `<span id="sync" class="tag">${D.status.pending ? D.status.pending + ' DO WYSŁANIA' : '✓ W BAZIE'}</span>`;
}
function focusCard(e, i, j, s) {
  const x = EXO(e.ex), at = `data-i="${i}" data-j="${j}"`, f = (c, v, mode, lab) => `<label class="val"><input data-c="${c}" ${at} inputmode="${mode}" enterkeyhint="done" value="${v}" placeholder="–" style="width:${Math.max(1, v.length) + 0.6}ch" aria-label="${lab}">`;
  return `<div class="focus"><div class="step"><button data-a="kg-" ${at} aria-label="mniej kg">−</button>${f('kg', s.kg == null ? '' : kgf(s.kg), 'decimal', 'ciężar w kg')}<small>kg${x.mult === 2 && !x.uni ? ' / szt.' : ''}</small></label><button data-a="kg+" ${at} aria-label="więcej kg">+</button></div>
    <div class="step"><button data-a="r-" ${at} aria-label="mniej powtórzeń">−</button>${f('reps', s.reps == null ? '' : String(s.reps), 'numeric', 'powtórzenia')}<small>powt.${x.uni ? ' / stronę' : ''}</small></label><button data-a="r+" ${at} aria-label="więcej powtórzeń">+</button></div>
    <div class="row" style="justify-content:flex-end;gap:6px">${s.st === 'plan' ? `<button class="btn sm ghost" data-a="skip" ${at}>Pomiń serię</button>` : ''}<button class="btn sm ghost" data-a="delSet" ${at}>Usuń</button></div></div>`;
}
function vTrening() {
  const st = runSet(), nx = nextSet(), sel = ui.sel || st || (nx && nx.i === ui.cur ? nx : null);
  let h = `<div class="top"><div class="row"><div class="sp"><div class="xs mute">${esc(W.day)} · siłownia ${esc(W.gym)}</div><div class="dur" id="dur">${hms(L.durS(W))}</div>
    <div class="xs mute">start ${hhmm(W.start)} · teraz <span id="nowc">${hhmm(now())}</span>${W.pausedAt ? ' · <b style="color:var(--warn)">WSTRZYMANY</b>' : ''}</div></div>
    <button class="btn sm" data-a="tab" data-v="start">Zwiń</button><button class="btn sm" data-a="pause">${W.pausedAt ? 'Wznów' : 'Pauza'}</button><button class="btn sm acc" data-a="finish">Koniec</button></div></div>`;
  const lc = (done().filter(w => w.cardio).pop() || {}).cardio, c = W.cardio || {}, ci = (k, u, m) => `<label class="ci"><input data-c="${k}" inputmode="${m}" enterkeyhint="done" value="${c[k] == null ? '' : kgf(c[k])}" placeholder="${lc && lc[k] != null ? kgf(lc[k]) : ''}" aria-label="bieżnia ${u}"><small>${u}</small></label>`;
  h += `<div class="card cardio"><div class="row"><div class="xs mute sp">BIEŻNIA${lc ? ' · ostatnio ' + esc(cardioTxt(lc)) : ''}</div>${lc && !W.cardio ? '<button class="btn sm ghost" data-a="cardioLast">Jak ostatnio</button>' : ''}</div><div class="row" style="gap:8px;margin-top:6px">${ci('min', 'min', 'numeric')}${ci('kmh', 'km/h', 'decimal')}${ci('inc', '% nachylenia', 'decimal')}</div></div>`;
  W.ex.forEach((e, i) => {
    const x = EXO(e.ex), all = e.sets.filter(s => !s.warm && s.st !== 'skip').length, dn = L.work(e.sets).length;
    const info = `${e.sets.filter(s => !s.warm).length} × ${e.r1}–${e.r2}${x.uni ? ' na stronę' : ''} · przerwa ${mss(e.rest)}`, tg = tag(`${dn}/${all}`, dn && dn === all);
    if (i !== ui.cur) { h += `<div class="ex tap" data-a="cur" data-i="${i}"><div class="hd"><div class="sp"><div class="b">${esc(e.name)}</div><div class="xs mute">${info}</div></div>${tg}</div></div>`; return; }
    const last = lastOf(e), hn = !e.hintDone && hintOf(e);
    h += `<div class="ex cur"><div class="hd"><div class="sp"><div class="b" style="font-size:18px">${esc(e.name)}</div><div class="xs mute">${info}${x.mult === 2 && !x.uni ? ' · kg jednej sztangielki' : ''}${gymDep(e.ex) ? ' · historia tej siłowni' : ''}</div></div>${tg}</div><div class="sets">`;
    h += `<div class="xs mute" style="margin-bottom:6px">${last ? `Poprzednio ${dm(last.start)}: ${last.sets.map(s => kgf(s.kg) + '×' + s.reps).join(' · ')}` : 'Pierwszy raz: wpisz ciężar, następnym razem podpowiem.'}</div>`;
    if (hn && e.sets.some(s => !s.warm && s.st === 'plan')) h += `<div class="hint">💡 ${esc(hn.txt)}<div class="row" style="margin-top:8px"><button class="btn sm acc" data-a="hintOk" data-i="${i}">Przyjmij</button><button class="btn sm ghost" data-a="hintNo" data-i="${i}">Zostaw jak było</button></div></div>`;
    let wn = 0, nn = 0;
    e.sets.forEach((s, j) => {
      const lab = s.warm ? 'R' + (++wn) : ++nn, r = L.restInfo(W, e, j), isSel = sel && sel.i === i && sel.j === j;
      const right = s.st === 'done' ? `<span class="xs mute">${s.pr ? tag('REKORD', 1) + ' ' : ''}${s.t1 ? hhmm(s.t1) : ''}</span>` : s.st === 'run' ? '<span class="tag warn">W TRAKCIE</span>' : s.st === 'skip' ? '<span class="xs">pominięta</span>' : '';
      h += `<div class="set ${s.st} tap" data-a="sel" data-i="${i}" data-j="${j}"><span class="n">${lab}</span><div><span class="v b">${kgf(s.kg)} kg × ${s.reps == null ? '–' : s.reps}</span>${r && (r.ok || r.sec != null || r.why) ? `<div class="xs" style="color:${r.ok ? 'var(--mute)' : 'var(--warn)'}">przerwa ${r.est ? '≈' : ''}${r.sec != null ? mss(r.sec) : ''}${r.ok ? (r.warm ? ' · rozgrzewka' : '') : ' · niepełna (' + r.why + ')'}</div>` : ''}</div>${right}</div>`;
      if (isSel && s.st !== 'skip') h += focusCard(e, i, j, s);
    });
    h += `<div class="row wrap" style="margin-top:10px;gap:6px"><button class="btn sm" data-a="addSet" data-i="${i}">+ Seria</button><button class="btn sm" data-a="addWarm" data-i="${i}">+ Rozgrzewka</button><button class="btn sm" data-a="mv" data-d="-1" data-i="${i}" aria-label="ćwiczenie wyżej">↑</button><button class="btn sm" data-a="mv" data-d="1" data-i="${i}" aria-label="ćwiczenie niżej">↓</button><button class="btn sm" data-a="delEx" data-i="${i}">Usuń ćwiczenie</button></div></div></div>`;
  });
  return h + `<button class="btn ghost" style="width:100%;margin:6px 0" data-a="addEx">+ Dodaj ćwiczenie</button><div style="height:180px"></div>` + actionBar(st, nx);
}
function actionBar(st, nx) {
  if (W.pausedAt) return `<div class="bar"><div class="xs mute">TRENING WSTRZYMANY</div><div class="s">Czas treningu stoi. Przerwa obejmująca pauzę nie wejdzie do statystyk.</div><button class="btn big acc" style="margin-top:10px" data-a="pause">Wznów trening</button></div>`;
  if (st) { const e = W.ex[st.i], s = e.sets[st.j]; return `<div class="bar"><div class="xs mute">SERIA W TRAKCIE · ${esc(e.name)}</div><div class="t" id="barT">${mss((now() - s.t0) / 1000)}</div><button class="btn big acc" style="margin-top:10px" data-a="end" data-i="${st.i}" data-j="${st.j}">Zakończ serię · ${kgf(s.kg)} kg × ${s.reps == null ? '–' : s.reps}</button></div>`; }
  if (!nx) return `<div class="bar"><button class="btn big acc" data-a="finish">Wszystko zrobione · zakończ trening</button></div>`;
  const ld = lastDone(), e = W.ex[nx.i], s = e.sets[nx.j], same = ld && ld.i === nx.i, afterWarm = ld && W.ex[ld.i].sets[ld.j].warm;
  const target = same && !afterWarm && !s.warm ? W.ex[ld.i].rest : 0, lab = s.warm ? 'rozgrzewka' : 'seria ' + e.sets.filter((x, k) => !x.warm && k <= nx.j).length;
  const head = !ld ? '' : `<div class="row"><div class="sp"><div class="xs mute">${!same ? 'PRZEJŚCIE DO NASTĘPNEGO ĆWICZENIA' : afterWarm || s.warm ? 'PRZERWA · ROZGRZEWKA, POZA STATYSTYKĄ' : 'PRZERWA'}</div><div class="t" id="barT" data-from="${ld.t}" data-target="${target}">${mss((now() - ld.t) / 1000)}</div></div>${target ? `<div class="s mute">cel ${mss(target)}</div>` : ''}</div>${target ? '<div class="prog"><i id="barP"></i></div>' : '<div style="height:10px"></div>'}`;
  return `<div class="bar" id="bar">${head}<button class="btn big acc" data-a="end" data-i="${nx.i}" data-j="${nx.j}">Zrobione: ${lab}${nx.i !== ui.cur || (ld && !same) ? ' · ' + esc(e.name.split(' ').slice(0, 2).join(' ')) : ''}</button></div>`;
}
const resumeBox = w => !w.autoEnd || W || now() - w.end > 12 * 3600e3 ? '' : `<div class="hint" style="margin-top:12px">${w.autoEnd === 'idle' ? `Zamknięty sam po 20 min bez serii. Czas liczony do ${hhmm(w.end)}.` : `Koniec po ostatniej serii planu (${hhmm(w.end)}).`}<div class="row" style="margin-top:8px"><button class="btn sm acc" data-a="resume" data-v="${w.id}">Wznów trening</button></div></div>`;
function vSum(id) {
  const w = D.get('workout', id); if (!w) return vStart();
  const prev = done().filter(x => x.id !== w.id && x.dayId === w.dayId && x.start < w.start).pop();
  const R = L.collectRests([w]), rs = L.stats(R.ok.map(r => r.sec)), k = L.kcal(L.durS(w), bwAvg() || S().bw, rs.med);
  const dn = w.ex.reduce((a, e) => a + L.work(e.sets).length, 0), pl = w.ex.reduce((a, e) => a + e.sets.filter(s => !s.warm).length, 0);
  const prs = w.ex.flatMap(e => e.sets.filter(s => s.pr).map(s => `${e.name}: ${s.pr.join(' + ')} (${kgf(s.kg)} × ${s.reps})`));
  let h = `<h1>${esc(w.day)} zakończony</h1><div class="s mute">${dmy(w.start)} · ${hhmm(w.start)}–${hhmm(w.end)} · siłownia ${esc(w.gym)}</div>${resumeBox(w)}<div class="kpi" style="margin-top:14px">
    <div class="card"><div class="xs mute">CZAS BEZ PAUZ</div><div class="big">${hms(L.durS(w))}</div></div><div class="card"><div class="xs mute">SERIE ROBOCZE</div><div class="big">${dn} <span class="mute" style="font-size:16px">z ${pl}</span></div></div>
    <div class="card"><div class="xs mute">OBJĘTOŚĆ</div><div class="big">${Math.round(vol(w)).toLocaleString('pl-PL')} kg</div></div><div class="card"><div class="xs mute">PRZERWA ŚR. / MEDIANA</div><div class="big">${rs.n ? mss(rs.avg) + ' / ' + mss(rs.med) : '–'}</div></div></div>
    <div class="xs mute" style="margin-top:6px">Przerwy z ${rs.n} serii · ${R.bad} niepełnych pominięto · rozgrzewka poza statystyką${w.ex.some(e => e.sets.some(s => s.est)) ? ' · ≈ start serii szacowany: 4 s na powtórzenie' : ''}</div>`;
  h += `<h2>Rekordy</h2><div class="card s">${prs.length ? prs.map(x => '🏆 ' + esc(x)).join('<br>') : '<span class="mute">Bez nowych rekordów.</span>'}</div>`;
  if (prev) h += compareTable(prev, w);
  h += kcalCard(k, w);
  return h + `<button class="btn big acc" style="margin-top:16px" data-a="tab" data-v="start">Gotowe</button>`;
}
function kcalCard(k, w) {
  const bw = bwAvg(), t = L.kcalTread(w.cardio, bw || S().bw), tl = t ? ` Bieżnia ${esc(cardioTxt(w.cardio))}: ~${t} kcal, równanie ACSM (prędkość, nachylenie, masa ciała)${k ? ', doliczona wyżej' : ''}.` : '', r = x => Math.round(x / 10) * 10;
  if (!k) return `<h2>Kalorie</h2><div class="card s mute">${w.imported ? 'Trening dodany wstecz, bez czasu trwania: bez szacunku.' : 'Trening krótszy niż 10 min: bez szacunku kalorii.'}${tl}</div>`;
  return `<h2>Kalorie</h2><div class="card"><div class="row"><div class="big">~${r(k.v + t)} kcal</div><span class="tag warn">SZACUNEK</span></div><div class="s mute">przedział ${r(k.lo + t * .85)}–${r(k.hi + t * 1.15)} kcal.${tl} Siłownia: MET ${String(k.met).replace('.', ',')} (${k.met === 5 ? 'intensywny, mediana przerw poniżej 90 s' : 'umiarkowany'}) × ${f1(bw || S().bw)} kg (${bw ? 'średnia 7 dni' : 'masa z Ustawień, brak pomiarów'}) × ${(L.durS(w) / 3600).toFixed(2).replace('.', ',')} h. Bez tętna to tylko przybliżenie. Nie liczymy z podniesionego ciężaru.</div></div>`;
}
function compareTable(a, b) {
  const ids = [...new Set([...a.ex, ...b.ex].map(e => e.ex))], sv = e => e ? Math.round(L.work(e.sets).reduce((s, x) => s + x.kg * x.reps * multOf(e.ex), 0)) : 0, ss = e => e ? L.work(e.sets).map(x => kgf(x.kg) + '×' + x.reps).join(' ') : '–';
  return `<h2>Porównanie: ${esc(a.day)} ${dm(a.start)} → ${dm(b.start)}</h2><div class="card"><table><tr><th>Ćwiczenie</th><th>${dm(a.start)}</th><th>${dm(b.start)}</th></tr>${ids.map(id => { const x = a.ex.find(e => e.ex === id), y = b.ex.find(e => e.ex === id), va = sv(x), vb = sv(y); return `<tr><td>${esc((x || y).name)}<div class="xs mute">${ss(x)} → ${ss(y)}</div></td><td>${va}</td><td class="${vb > va ? 'acc' : ''}">${vb}${vb > va ? ' ↑' : vb < va ? ' ↓' : ''}</td></tr>`; }).join('')}</table><div class="xs mute" style="margin-top:6px">objętość w kg (serie robocze, sztangielki × 2)</div></div>`;
}
function vHist(off = 0) {
  off = +off || 0;
  const d = new Date(), y = new Date(d.getFullYear(), d.getMonth() + off, 1), m = y.getMonth(), yr = y.getFullYear(), first = (y.getDay() + 6) % 7, nd = new Date(yr, m + 1, 0).getDate();
  const ws = done(), on = new Set(ws.filter(w => new Date(w.start).getMonth() === m && new Date(w.start).getFullYear() === yr).map(w => new Date(w.start).getDate()));
  let h = `<div class="row"><h1 class="sp">Historia</h1><button class="btn sm" data-a="backfill">+ Wstecz</button></div><div class="card"><div class="row" style="margin-bottom:8px"><button class="btn sm ghost" data-a="go" data-v="hist" data-arg="${off - 1}" aria-label="poprzedni miesiąc">‹</button><div class="sp b" style="text-align:center">${y.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' })} · ${on.size}</div><button class="btn sm ghost" data-a="go" data-v="hist" data-arg="${off + 1}" aria-label="następny miesiąc">›</button></div>
    <div class="cal">${['pn', 'wt', 'śr', 'cz', 'pt', 'so', 'nd'].map(x => `<span class="h">${x}</span>`).join('')}${'<span></span>'.repeat(first)}${Array.from({ length: nd }, (_, i) => `<span class="${on.has(i + 1) ? 'on' : ''}">${i + 1}</span>`).join('')}</div></div><h2>Treningi · ${ws.length}</h2>`;
  if (!ws.length) h += '<div class="card s mute">Jeszcze nic. Pierwszy trening pojawi się tu po zakończeniu.</div>';
  [...ws].reverse().forEach(w => { h += `<div class="card tap" data-a="go" data-v="hd" data-arg="${w.id}"><div class="row"><div class="sp"><div class="b">${esc(w.day)} · ${new Date(w.start).toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'numeric', year: '2-digit' })}</div><div class="s mute">${pl(w.ex.reduce((a, e) => a + L.work(e.sets).length, 0), 'seria', 'serie', 'serii')} · ${Math.round(vol(w)).toLocaleString('pl-PL')} kg · ${esc(w.gym)}${w.imported ? ' · dodany wstecz' : ' · ' + hms(L.durS(w))}${w.cardio ? ' · bieżnia ' + esc(cardioTxt(w.cardio)) : ''}</div></div>${w.ex.some(e => e.sets.some(s => s.pr)) ? tag('REKORD', 1) : ''}<span class="mute">›</span></div></div>`; });
  return h;
}
function vHd(id) {
  const w = D.get('workout', id); if (!w || !w.end) return vHist();
  const others = done().filter(x => x.id !== w.id && x.dayId === w.dayId), cmp = (PICK.cmp && D.get('workout', PICK.cmp)) || others.filter(x => x.start < w.start).pop();
  let h = `<button class="btn sm ghost" data-a="tab" data-v="hist">‹ Historia</button><h1>${esc(w.day)} · ${dmy(w.start)}</h1><div class="s mute">${w.imported ? 'Dodany wstecz: bez godzin serii, więc przerwy mają status „brak danych”.' : `${hhmm(w.start)}–${hhmm(w.end)} · ${hms(L.durS(w))} bez pauz · siłownia ${esc(w.gym)}`}${w.cardio ? ' · bieżnia ' + esc(cardioTxt(w.cardio)) : ''}</div><div class="xs mute" style="margin-top:4px">Dotknij serii, żeby poprawić ciężar albo powtórzenia.</div>`;
  w.ex.forEach((e, i) => {
    let nn = 0;
    h += `<div class="card"><div class="b">${esc(e.name)}</div><table><tr><th>#</th><th>kg × powt.</th><th>start</th><th>przerwa</th></tr>${e.sets.map((s, j) => { const r = L.restInfo(w, e, j); return `<tr class="tap" data-a="hdEdit" data-arg="${w.id}" data-i="${i}" data-j="${j}" style="${s.st !== 'done' ? 'opacity:.5' : ''}"><td>${s.warm ? 'R' : ++nn}</td><td>${s.st === 'skip' ? 'pominięta' : s.st === 'plan' ? 'niewykonana' : kgf(s.kg) + ' × ' + s.reps}${s.pr ? ' 🏆' : ''}</td><td>${s.t0 ? hhmm(s.t0) : '–'}</td><td style="color:${r && !r.ok ? 'var(--warn)' : 'inherit'}">${r ? (r.est ? '≈' : '') + (r.sec != null ? mss(r.sec) : '') + (r.ok ? (r.warm ? ' rozgrz.' : '') : ' ' + r.why) : '–'}</td></tr>`; }).join('')}</table></div>`;
  });
  if (others.length) h += `<h2>Porównaj z</h2><select class="inp" data-a2="cmp" data-arg="${w.id}">${others.slice().reverse().map(x => `<option value="${x.id}" ${cmp && cmp.id === x.id ? 'selected' : ''}>${esc(x.day)} · ${dmy(x.start)}</option>`).join('')}</select>` + (cmp ? (cmp.start < w.start ? compareTable(cmp, w) : compareTable(w, cmp)) : '');
  if (!w.imported) h += kcalCard(L.kcal(L.durS(w), bwAvg() || S().bw, L.stats(L.collectRests([w]).ok.map(r => r.sec)).med), w);
  return h + `<button class="btn ghost" style="width:100%;margin-top:12px" data-a="trash" data-arg="${w.id}">Przenieś do Kosza (30 dni na cofnięcie)</button>`;
}
function svgLine(vals, avg, h = 120) {
  if (vals.length < 2) return '<div class="s mute" style="margin:8px 0">Wykres od 2 pomiarów.</div>';
  const w = 340, all = vals.concat(avg || []), mn = Math.min(...all), mx = Math.max(...all), p = 10;
  const x = i => p + i * (w - 2 * p) / (vals.length - 1), y = v => h - p - (v - mn) / ((mx - mn) || 1) * (h - 2 * p), pts = a => a.map((v, i) => x(i) + ',' + y(v)).join(' ');
  return `<svg class="ch" viewBox="0 0 ${w} ${h}" role="img"><text x="0" y="10" class="ax">${f1(mx)}</text><text x="0" y="${h - 2}" class="ax">${f1(mn)}</text>${avg ? `<polyline fill="none" class="ln" points="${pts(avg)}"/>${vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="2.6" class="dt0"/>`).join('')}` : `<polyline fill="none" class="ln" points="${pts(vals)}"/>${vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" class="dt"/>`).join('')}`}</svg>`;
}
function svgBars(vals, labels, fmt = v => v, h = 130) {
  if (!vals.length) return '';
  const w = 340, mx = Math.max(...vals) || 1, g = vals.length > 10 ? 4 : 8, bw = (w - g * (vals.length - 1)) / vals.length;
  return `<svg class="ch" viewBox="0 0 ${w} ${h}" role="img">${vals.map((v, i) => { const bh = v / mx * (h - 40); return `<rect x="${i * (bw + g)}" y="${h - 20 - bh}" width="${bw}" height="${Math.max(bh, 1)}" rx="4" class="${i === vals.length - 1 ? 'b1' : 'b0'}"/>${v ? `<text x="${i * (bw + g) + bw / 2}" y="${h - 24 - bh}" class="ax" text-anchor="middle">${fmt(v)}</text>` : ''}<text x="${i * (bw + g) + bw / 2}" y="${h - 5}" class="ax" text-anchor="middle">${labels[i]}</text>`; }).join('')}</svg>`;
}
const weeksBack = n => Array.from({ length: n }, (_, i) => L.weekStart(now() - (n - 1 - i) * 7 * L.DAY));
function vAnal() {
  const ws = done(), s = S(), wb = weeksBack(8), inW = (w, a) => w.start >= a && w.start < a + 7 * L.DAY;
  const g28 = ws.filter(w => w.start > now() - 28 * L.DAY), fromPlan = !g28.length;
  const gs = fromPlan ? (() => { const g = {}; (plan() ? plan().days : []).forEach(d => d.ex.forEach(p => { const x = EXO(p.ex); g[x.group] = (g[x.group] || 0) + p.sets; (x.secondary || []).forEach(k => { g[k] = (g[k] || 0) + p.sets / 2; }); })); return g; })() : Object.fromEntries(Object.entries(L.groupSets(g28, EXO)).map(([k, v]) => [k, v / 4]));
  GROUPS.forEach(k => { gs[k] = gs[k] || 0; });
  const ge = Object.entries(gs).sort((a, b) => b[1] - a[1]), gmax = ge[0][1] || 1;
  const R = L.collectRests(ws.filter(w => w.start > now() - 90 * L.DAY)), rs = L.stats(R.ok.map(r => r.sec)), by = [0, 1, 2, 3].map(n => L.median(R.ok.filter(r => r.nr === n + 1).map(r => r.sec)) || 0);
  const dur = L.stats(ws.filter(w => !w.imported && w.start > now() - 56 * L.DAY).map(w => L.durS(w)));
  let h = `<h1>Analityka</h1><h2>Regularność · 8 tygodni (cel ${s.goal})</h2><div class="card">${svgBars(wb.map(a => ws.filter(w => inW(w, a)).length), wb.map(a => dm(a)))}<div class="xs mute">treningi w tygodniu od poniedziałku · seria tygodni z celem: ${L.streak(ws, s.goal)}</div></div>`;
  h += `<h2>Objętość · 8 tygodni</h2><div class="card">${svgBars(wb.map(a => Math.round(ws.filter(w => inW(w, a)).reduce((t, w) => t + vol(w), 0) / 100) / 10), wb.map(a => dm(a)), v => String(v).replace('.', ','))}<div class="xs mute">tys. kg · serie robocze, sztangielki × 2 · z ${ws.filter(w => w.start >= wb[0]).length} treningów</div></div>`;
  h += `<h2>Bilans partii · serie na tydzień</h2><div class="card">${ge.map(([k, v]) => `<div class="row s" style="margin:6px 0"><span style="width:96px">${k}</span><div class="sp" style="background:var(--card2);border-radius:6px;height:12px"><div style="width:${v / gmax * 100}%;height:100%;background:var(--acc);border-radius:6px"></div></div><b style="width:34px;text-align:right">${f1(v)}</b></div>`).join('')}<div class="xs mute">${fromPlan ? 'Z planu (brak treningów w 4 tygodnie).' : `Średnio z 4 tygodni, ${g28.length} treningów.`} Partia główna = 1 seria, pomocnicza = 0,5.</div></div>`;
  h += `<h2>Przerwy · 90 dni</h2><div class="card">${rs.n ? `<div class="kpi"><div><div class="xs mute">ŚREDNIA</div><div class="big">${mss(rs.avg)}</div></div><div><div class="xs mute">MEDIANA</div><div class="big">${mss(rs.med)}</div></div><div><div class="xs mute">NAJKRÓTSZA</div><div class="b">${mss(rs.min)}</div></div><div><div class="xs mute">NAJDŁUŻSZA</div><div class="b">${mss(rs.max)}</div></div></div>
    <div class="s" style="margin-top:12px">Mediana przerwy po kolejnych seriach:</div>${svgBars(by.filter((v, i) => v || i < 3), ['po 1.', 'po 2.', 'po 3.', 'po 4.'], v => mss(v), 110)}` : '<div class="s mute">Brak zmierzonych przerw. Pojawią się po pierwszym treningu w aplikacji.</div>'}<div class="xs mute">z ${rs.n || 0} ${rs.n === 1 ? 'przerwy' : 'przerw'} w ${R.nW} ${R.nW === 1 ? 'treningu' : 'treningach'} · ${R.bad} niepełnych pominięto</div></div>`;
  h += `<h2>Czas treningu · 8 tygodni</h2><div class="card s">${dur.n ? `średnio <b>${hms(dur.avg)}</b> · najkrócej ${hms(dur.min)} · najdłużej ${hms(dur.max)} <span class="mute">(z ${dur.n} treningów, bez pauz)</span>` : '<span class="mute">Brak treningów z czasem.</span>'}</div>`;
  const ins = L.insights(ws, EXO);
  h += `<h2>Wnioski z danych</h2><div class="card s">${ins.length ? ins.map(i => `<div style="margin:6px 0">• ${esc(i.txt)}<div class="xs mute">${esc(i.basis)}</div></div>`).join('') : '<span class="mute">Za mało danych na wnioski.</span>'}</div>`;
  const ids = [...new Set(ws.flatMap(w => w.ex.map(e => e.ex)))];
  h += `<h2>Ćwiczenia</h2><div class="card" style="padding-top:4px">${ids.length ? ids.map(id => `<div class="li tap" data-a="go" data-v="ae" data-arg="${esc(id)}"><div class="sp">${esc(EXO(id).name)}</div><span class="mute">›</span></div>`).join('') : '<div class="li mute s">Brak historii.</div>'}</div>`;
  return h;
}
function vAe(id) {
  const ws = done(), x = EXO(id), ses = ws.map(w => ({ w, e: w.ex.find(e => e.ex === id) })).filter(o => o.e && L.work(o.e.sets).length);
  const b = L.best(ws, id, null, false), reps = {};
  ses.forEach(o => L.work(o.e.sets).forEach(s => { reps[s.kg] = Math.max(reps[s.kg] || 0, s.reps); }));
  const sv = o => L.work(o.e.sets).reduce((a, s) => a + s.kg * s.reps * multOf(id), 0), topV = ses.reduce((a, o) => sv(o) > (a ? sv(a) : -1) ? o : a, null);
  let h = `<button class="btn sm ghost" data-a="tab" data-v="anal">‹ Analityka</button><h1 style="font-size:24px">${esc(x.name)}</h1><div class="s mute">${esc(x.group)} · ${esc(x.equip)}${gymDep(id) ? ' · rekordy maszyn liczone w każdej siłowni osobno w trakcie treningu' : ''}</div>`;
  h += `<h2>Rekordy</h2><div class="card">${b ? `<div class="kpi"><div><div class="xs mute">NAJCIĘŻSZY</div><div class="big">${kgf(b.kg)} kg</div></div><div><div class="xs mute">SZAC. 1RM</div><div class="big">${b.e ? f1(b.e) + ' kg' : '–'}</div></div></div>
    <div class="s" style="margin-top:8px">Największa objętość: <b>${Math.round(sv(topV))} kg</b> (${dm(topV.w.start)})</div><div class="xs mute" style="margin-top:6px">Najwięcej powtórzeń: ${Object.entries(reps).sort((p, q) => q[0] - p[0]).slice(0, 6).map(([k, r]) => `${kgf(+k)} kg × ${r}`).join(' · ')}</div><div class="xs mute">1RM wzorem Epleya, tylko serie do 12 powtórzeń</div>` : '<span class="mute">Jeszcze bez wyników.</span>'}</div>`;
  const e1s = ses.map(o => Math.max(...L.work(o.e.sets).map(s => L.e1(s.kg, s.reps)))).filter(v => v > 0);
  h += `<h2>Szacowany 1RM · treningi</h2><div class="card">${svgLine(e1s.slice(-20))}<div class="xs mute">najlepsza seria z każdego treningu · z ${e1s.length} treningów</div></div>`;
  h += `<h2>Ostatnie treningi</h2><div class="card"><table><tr><th>Data</th><th>Serie</th><th>kg</th></tr>${ses.slice(-8).reverse().map(o => `<tr><td>${dm(o.w.start)}<div class="xs mute">${esc(o.w.gym)}</div></td><td>${L.work(o.e.sets).map(s => kgf(s.kg) + '×' + s.reps).join(' ')}</td><td>${Math.round(sv(o))}</td></tr>`).join('')}</table></div>`;
  const R = L.collectRests(ws, id), rs = L.stats(R.ok.map(r => r.sec));
  h += `<h2>Przerwy</h2><div class="card">`;
  if (rs.n) {
    const bk = [90, 120, 150, 180, 210], hist = [0, 0, 0, 0, 0, 0]; R.ok.forEach(r => { hist[bk.findIndex(v => r.sec < v) < 0 ? 5 : bk.findIndex(v => r.sec < v)]++; });
    const mk = L.median(R.ok.map(r => r.kg)), hv = R.ok.filter(r => r.kg >= mk && r.kg > Math.min(...R.ok.map(q => q.kg))), lt = R.ok.filter(r => !hv.includes(r)), tg = R.ok[R.ok.length - 1].target;
    const by = [1, 2, 3, 4].map(n => L.median(R.ok.filter(r => r.nr === n).map(r => r.sec)) || 0);
    const months = [...new Set(R.ok.map(r => new Date(r.t).toISOString().slice(0, 7)))].slice(-6);
    h += `<div class="kpi"><div><div class="xs mute">ŚREDNIA</div><div class="big">${mss(rs.avg)}</div></div><div><div class="xs mute">MEDIANA${tg ? ' · CEL ' + mss(tg) : ''}</div><div class="big">${mss(rs.med)}</div></div><div><div class="xs mute">NAJKRÓTSZA</div><div class="b">${mss(rs.min)}</div></div><div><div class="xs mute">NAJDŁUŻSZA</div><div class="b">${mss(rs.max)}</div></div></div>
      <div class="s" style="margin-top:12px">Rozkład</div>${svgBars(hist, ['<1:30', '<2:00', '<2:30', '<3:00', '<3:30', '3:30+'], v => v, 110)}
      <div class="s">Po kolejnych seriach (mediana)</div>${svgBars(by.filter((v, i) => v || i < 2), ['po 1.', 'po 2.', 'po 3.', 'po 4.'], v => mss(v), 110)}
      ${months.length > 1 ? `<div class="s">Miesiące (mediana)</div>${svgBars(months.map(m => L.median(R.ok.filter(r => new Date(r.t).toISOString().slice(0, 7) === m).map(r => r.sec))), months.map(m => m.slice(5) + '.' + m.slice(2, 4)), v => mss(v), 110)}` : ''}
      ${hv.length && lt.length ? `<div class="s" style="margin-top:8px">Cięższe serie (≥ ${kgf(mk)} kg): mediana <b>${mss(L.median(hv.map(r => r.sec)))}</b> (${hv.length}) · lżejsze: <b>${mss(L.median(lt.map(r => r.sec)))}</b> (${lt.length})</div>` : ''}
      ${tg ? `<div class="s">Zgodność z celem ${mss(tg)}: ${Math.round(R.ok.filter(r => Math.abs(r.sec - tg) <= tg * 0.15).length / rs.n * 100)}% przerw w granicach ±15%</div>` : ''}`;
  } else h += '<div class="s mute">Brak zmierzonych przerw.</div>';
  return h + `<div class="xs mute" style="margin-top:6px">z ${rs.n || 0} ${rs.n === 1 ? 'przerwy' : 'przerw'} w ${R.nW} ${R.nW === 1 ? 'treningu' : 'treningach'} · ${R.bad} niepełnych pominięto</div></div>`;
}
function vWaga() {
  const ww = weights(), today = L.dayKey(now()), t = ww.find(x => x.id === today), last = ww[ww.length - 1], val = arg != null ? arg : t ? t.kg : last ? last.kg : S().bw;
  const st = L.weightStats(ww, today), sel = ww.slice(-60), avg = sel.map(x => { const a = ww.filter(y => y.id <= x.id && (Date.parse(x.id) - Date.parse(y.id)) / L.DAY <= 6); return a.reduce((p, q) => p + q.kg, 0) / a.length; });
  const ch = v => v == null ? '–' : (v > 0 ? '+' : '') + f1(v) + ' kg';
  let h = `<h1>Masa ciała</h1><div class="card"><div class="step"><button data-a="w-" aria-label="mniej">−</button><div class="val tap" data-a="wSet">${f1(val)}<small>kg</small></div><button data-a="w+" aria-label="więcej">+</button></div>
    <button class="btn big acc" data-a="wSave" data-v="${val}">${t ? 'Popraw dzisiejszy pomiar' : 'Zapisz'} · ${hhmm(now())}</button><div class="xs mute" style="margin-top:6px">Jeden pomiar dziennie: drugi wpis tego dnia poprawia pierwszy.</div></div>
    <div class="kpi"><div class="card"><div class="xs mute">ŚREDNIA 7 DNI</div><div class="big">${f1(st.a7.v)}</div><div class="xs mute">${pl(st.a7.n, 'pomiar', 'pomiary', 'pomiarów')} · tydzień ${ch(st.week)}</div></div><div class="card"><div class="xs mute">ŚREDNIA 30 DNI</div><div class="big">${f1(st.a30.v)}</div><div class="xs mute">${pl(st.a30.n, 'pomiar', 'pomiary', 'pomiarów')} · miesiąc ${ch(st.month)}</div></div></div>
    <div class="xs mute">Zmiany liczone ze średnich (tydzień: od 3 pomiarów w obu tygodniach, miesiąc: od 8).</div>
    <h2>Wykres · ${sel.length} dni</h2><div class="card">${svgLine(sel.map(x => x.kg), avg)}<div class="xs mute">kropki: pomiary · linia: średnia 7-dniowa</div></div>
    <div class="card s"><b>Telegram:</b> w grupie „Sprzedaż”, w temacie „Waga” napisz np. <b>82,4</b>. Bot zapisze pomiar i odpisze średnią.${S().telegram && S().telegram.weightOn ? ` O ${S().telegram.weightAt} przypomni, jeśli dziś nie ma wpisu.` : ''}</div>`;
  if (ww.length) h += `<h2>Historia</h2><div class="card" style="padding-top:4px">${ww.slice().reverse().slice(0, 90).map(x => `<div class="li"><div class="sp">${dmy(Date.parse(x.id))}<span class="xs mute"> · ${x.at ? hhmm(x.at) : ''}${x.source === 'telegram' ? ' · Telegram' : ''}</span></div><b>${kgf(x.kg)} kg</b><button class="btn sm ghost" data-a="wDel" data-v="${x.id}" aria-label="usuń pomiar">✕</button></div>`).join('')}</div>`;
  return h;
}
function vMore() {
  const p = plan();
  return `<h1>Więcej</h1><div class="card" style="padding-top:4px">${[['plany', 'Plany treningowe', p ? `${p.name} · ${p.days.reduce((a, d) => a + d.ex.length, 0)} ćwiczeń` : 'brak planu'], ['cw', 'Biblioteka ćwiczeń', D.list('exercise').filter(x => !x.hidden).length + ' ćwiczeń'], ['set', 'Ustawienia', 'cel, siłownie, Telegram, eksport, konto'], ['kosz', 'Kosz', D.trash('workout').length + ' treningów']].map(([v, t, d]) => `<div class="li tap" data-a="go" data-v="${v}"><div class="sp"><div class="b">${t}</div><div class="xs mute">${d}</div></div><span class="mute">›</span></div>`).join('')}</div>`;
}
function vPlany() {
  const ps = plans(), p = plan();
  let h = `<button class="btn sm ghost" data-a="tab" data-v="more">‹ Więcej</button><h1>Plany</h1><div>${ps.map(x => `<span class="chip tap ${x.id === (p && p.id) ? 'on' : ''}" data-a="planAct" data-v="${x.id}">${esc(x.name)}</span>`).join('')}<span class="chip tap" data-a="planNew">+ Nowy</span></div>`;
  if (!p) return h;
  h += `<div class="row wrap" style="gap:6px;margin:4px 0 0"><button class="btn sm" data-a="planRen">Zmień nazwę</button><button class="btn sm" data-a="planDup">Duplikuj plan</button><button class="btn sm" data-a="dayAdd">+ Dzień</button>${ps.length > 1 ? '<button class="btn sm ghost" data-a="planDel">Usuń plan</button>' : ''}</div><div class="xs mute" style="margin-top:6px">Zmiany planu nie ruszają historii: każdy trening ma kopię celów z dnia, w którym się odbył.</div>`;
  p.days.forEach((d, di) => {
    h += `<h2 class="row"><span class="sp">${esc(d.name)}</span><button class="btn sm ghost" data-a="dayRen" data-i="${di}">Nazwa</button><button class="btn sm ghost" data-a="dayDup" data-i="${di}">Duplikuj</button><button class="btn sm ghost" data-a="dayDel" data-i="${di}" aria-label="usuń dzień">✕</button></h2><div class="card" style="padding-top:4px">`;
    d.ex.forEach((q, j) => { const x = EXO(q.ex); h += `<div class="li"><div class="sp tap" data-a="peEdit" data-i="${di}" data-j="${j}"><div>${esc(x.name)}</div><div class="xs mute">${q.sets} × ${q.r1}–${q.r2}${x.uni ? ' na stronę' : ''} · przerwa ${mss(q.rest)}${q.warm ? ' · rozgrzewka ' + q.warm : ''}${q.kg != null ? ' · cel ' + kgf(q.kg) + ' kg' : ''}</div></div><button class="btn sm ghost" data-a="peMv" data-d="-1" data-i="${di}" data-j="${j}" aria-label="wyżej">↑</button><button class="btn sm ghost" data-a="peMv" data-d="1" data-i="${di}" data-j="${j}" aria-label="niżej">↓</button></div>`; });
    h += `<button class="btn ghost" style="width:100%;margin-top:8px" data-a="peAdd" data-i="${di}">+ Ćwiczenie</button></div>`;
  });
  return h;
}
function vCw(gr) {
  const xs = D.list('exercise').sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  return `<button class="btn sm ghost" data-a="tab" data-v="more">‹ Więcej</button><div class="row"><h1 class="sp">Ćwiczenia</h1><button class="btn sm acc" data-a="exNew">+ Własne</button></div><input class="inp" id="q" placeholder="Szukaj ćwiczenia" style="margin:6px 0 10px" autocomplete="off">
    <div>${['Wszystkie', ...GROUPS].map(x => `<span class="chip tap ${(gr || 'Wszystkie') === x ? 'on' : ''}" data-a="go" data-v="cw" data-arg="${x}">${x}</span>`).join('')}</div>
    <div class="card" style="padding-top:4px">${xs.filter(x => !gr || gr === 'Wszystkie' || x.group === gr).map(x => `<div class="li tap" data-a="exEdit" data-v="${esc(x.id)}" data-q="${esc(x.name.toLowerCase())}" style="${x.hidden ? 'opacity:.45' : ''}"><div class="sp"><div>${esc(x.name)}</div><div class="xs mute">${x.group}${x.secondary && x.secondary.length ? ' + ' + x.secondary.join(', ') : ''} · ${x.equip}${['maszyna', 'wyciąg'].includes(x.equip) ? ' · zależne od siłowni' : ''}${x.hidden ? ' · ukryte' : ''}</div></div></div>`).join('')}</div>`;
}
function vSet() {
  const s = S(), tg = s.telegram || {}, tl = D.get('telegram', 'telegram'), u = D.user();
  const inp = (k, v, type = 'number', extra = '') => `<input class="inp" data-set="${k}" ${type === 'number' ? 'type="text" data-num="1"' : `type="${type}"`} value="${esc(type === 'number' ? String(v).replace('.', ',') : v)}" ${extra} style="width:120px;text-align:right">`;
  return `<button class="btn sm ghost" data-a="tab" data-v="more">‹ Więcej</button><h1>Ustawienia</h1><div class="card" style="padding-top:4px">
    <div class="li"><div class="sp">Cel treningów na tydzień</div>${inp('goal', s.goal, 'number', 'min="1" max="14" inputmode="numeric"')}</div>
    <div class="li"><div class="sp">Siłownie <div class="xs mute">po przecinku</div></div><input class="inp" data-set="gyms" value="${esc(s.gyms.join(', '))}" style="width:170px"></div>
    <div class="li"><div class="sp">Domyślna przerwa (s)</div>${inp('rest', s.rest, 'number', 'min="15" max="900" step="15" inputmode="numeric"')}</div>
    <div class="li"><div class="sp">Masa ciała do kalorii <div class="xs mute">gdy brak pomiarów z 7 dni</div></div>${inp('bw', s.bw, 'number', 'min="30" max="250" step="0.1" inputmode="decimal"')}</div>
    <div class="li"><div class="sp">Motyw</div><select class="inp" data-set="theme" style="width:150px">${[['dark', 'Ciemny'], ['light', 'Jasny'], ['system', 'Jak system']].map(([k, n]) => `<option value="${k}" ${s.theme === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="li"><div class="sp">Dźwięk końca przerwy</div><input type="checkbox" data-set="sound" ${s.sound ? 'checked' : ''} style="width:24px;height:24px"></div></div>
    <h2>Telegram</h2><div class="card s">${tl && tl.user ? `✅ Połączono${tl.thread ? ' · temat „Waga” rozpoznany' : ' · napisz wagę w temacie „Waga”, żeby bot go zapamiętał'}. <button class="btn sm ghost" data-a="tlOff">Odłącz</button>` : `Nie połączono. W prywatnym czacie z botem wyślij: <b>/polacz ${esc(tg.code)}</b>`}
      <div class="li"><div class="sp">Przypomnienie o wadze</div><input type="checkbox" data-set="telegram.weightOn" ${tg.weightOn ? 'checked' : ''} style="width:24px;height:24px"><input class="inp" data-set="telegram.weightAt" type="time" step="600" value="${esc(tg.weightAt)}" style="width:110px"></div>
      <div class="li"><div class="sp">Trening, gdy cel zagrożony</div><input type="checkbox" data-set="telegram.trainOn" ${tg.trainOn ? 'checked' : ''} style="width:24px;height:24px"><input class="inp" data-set="telegram.trainAt" type="time" step="600" value="${esc(tg.trainAt)}" style="width:110px"></div>
      <div class="xs mute">Godziny co 10 minut. Kopia zapasowa: w każdą niedzielę o 20:00 plik JSON na prywatny czat z botem.</div></div>
    <h2>Dane</h2><div class="card s"><div>${D.SB_URL ? (u ? `Konto: ${esc(u.email || u.user)}` : 'Niezalogowany') : 'Tryb lokalny: dane tylko w tej przeglądarce.'}</div>
      <div class="mute">${D.status.last ? 'Ostatnia synchronizacja ' + hhmm(D.status.last) : ''}${D.status.pending ? ` · ${D.status.pending} zmian czeka na wysłanie` : ''}</div>${D.status.error ? `<div style="color:var(--warn)">${esc(D.status.error)}</div>` : ''}
      <div class="row wrap" style="gap:6px;margin-top:10px"><button class="btn sm" data-a="csv">Eksport CSV</button><button class="btn sm" data-a="json">Eksport JSON</button>${D.SB_URL ? (u ? '<button class="btn sm" data-a="syncNow">Synchronizuj</button><button class="btn sm ghost" data-a="logout">Wyloguj</button>' : '<button class="btn sm acc" data-a="login">Zaloguj</button>') : ''}</div></div>`;
}
function vKosz() {
  const xs = D.trash('workout').filter(w => now() - Date.parse(w.deleted_at) < 30 * L.DAY).sort((a, b) => b.start - a.start);
  return `<button class="btn sm ghost" data-a="tab" data-v="more">‹ Więcej</button><h1>Kosz</h1><div class="s mute">Usunięte treningi z 30 dni. W bazie nic nie znika: starsze też są w eksporcie JSON.</div><div class="card" style="padding-top:4px">${xs.length ? xs.map(w => `<div class="li"><div class="sp">${esc(w.day)} · ${dmy(w.start)}<div class="xs mute">usunięty ${dmy(Date.parse(w.deleted_at))}</div></div><button class="btn sm" data-a="untrash" data-v="${w.id}">Przywróć</button></div>`).join('') : '<div class="li mute">Pusto.</div>'}</div>`;
}
function sheetHtml() {
  const wrap = x => `<div class="sheet" data-a="close"><div data-stop="1">${x}</div></div>`, p = plan(), s = S();
  if (sheet === 'pick') return wrap(`<div class="b" style="font-size:20px;margin-bottom:10px">Który trening?</div><div>${(p ? p.days : []).map(d => `<span class="chip tap ${PICK.day === d.id ? 'on' : ''}" data-a="pDay" data-v="${d.id}">${esc(d.name)}</span>`).join('')}<span class="chip tap ${PICK.day === '' ? 'on' : ''}" data-a="pDay" data-v="">Pusty</span></div>
    <div class="b" style="margin:10px 0">Siłownia</div><div>${s.gyms.map(g => `<span class="chip tap ${PICK.gym === g ? 'on' : ''}" data-a="pGym" data-v="${esc(g)}">${esc(g)}</span>`).join('')}</div><button class="btn big acc" style="margin-top:12px" data-a="startW" data-day="${PICK.day}" data-gym="${esc(PICK.gym)}">Rozpocznij</button>`);
  if (sheet === 'addEx' || sheet === 'peAdd') return wrap(`<div class="b" style="font-size:20px;margin-bottom:6px">Dodaj ćwiczenie</div><input class="inp" id="q" placeholder="Szukaj" autocomplete="off">${D.list('exercise').filter(x => !x.hidden).sort((a, b) => a.name.localeCompare(b.name, 'pl')).map(x => `<div class="li tap" data-a="${sheet}Pick" data-v="${esc(x.id)}" data-q="${esc(x.name.toLowerCase())}"><div class="sp">${esc(x.name)}</div><span class="xs mute">${x.group}</span></div>`).join('')}`);
  if (sheet === 'peEdit') {
    const q = p.days[PICK.di].ex[PICK.j], f = (k, l, v, ex = '') => `<label class="li"><span class="sp">${l}</span><input class="inp" id="f-${k}" type="text" value="${v == null ? '' : String(v).replace('.', ',')}" ${ex} style="width:110px;text-align:right"></label>`;
    return wrap(`<div class="b" style="font-size:20px">${esc(EXO(q.ex).name)}</div>${f('sets', 'Serie robocze', q.sets, 'min="1" max="12" inputmode="numeric"')}${f('r1', 'Powtórzenia od', q.r1, 'min="1" max="50" inputmode="numeric"')}${f('r2', 'Powtórzenia do', q.r2, 'min="1" max="50" inputmode="numeric"')}${f('rest', 'Przerwa (s)', q.rest, 'min="15" max="900" step="15" inputmode="numeric"')}${f('warm', 'Serie rozgrzewkowe', q.warm || 0, 'min="0" max="5" inputmode="numeric"')}${f('kg', 'Docelowy ciężar (kg, opcjonalnie)', q.kg, 'min="0" max="500" step="0.5" inputmode="decimal"')}
      <button class="btn big acc" style="margin-top:12px" data-a="peSave">Zapisz</button><button class="btn ghost" style="width:100%;margin-top:8px" data-a="peDel">Usuń z dnia</button>`);
  }
  if (sheet === 'exForm') {
    const x = PICK.ex ? EXO(PICK.ex) : { name: '', group: 'Klatka', secondary: [], equip: 'sztanga', uni: false, step: 2.5 };
    return wrap(`<div class="b" style="font-size:20px;margin-bottom:8px">${PICK.ex ? 'Edytuj ćwiczenie' : 'Własne ćwiczenie'}</div><input class="inp" id="f-name" value="${esc(x.name)}" placeholder="Nazwa">
      <div class="li"><span class="sp">Partia główna</span><select class="inp" id="f-group" style="width:170px">${GROUPS.map(g => `<option ${x.group === g ? 'selected' : ''}>${g}</option>`).join('')}</select></div>
      <div class="s mute" style="margin-top:6px">Partie pomocnicze (liczone jako 0,5 serii)</div><div>${GROUPS.map(g => `<label class="chip"><input type="checkbox" class="f-sec" value="${g}" ${(x.secondary || []).includes(g) ? 'checked' : ''}> ${g}</label>`).join('')}</div>
      <div class="li"><span class="sp">Sprzęt</span><select class="inp" id="f-equip" style="width:170px">${EQUIP.map(e => `<option ${x.equip === e ? 'selected' : ''}>${e}</option>`).join('')}</select></div>
      <div class="li"><span class="sp">Krok ciężaru (kg)</span><input class="inp" id="f-step" type="text" inputmode="decimal" value="${String(x.step).replace('.', ',')}" style="width:110px;text-align:right"></div>
      <label class="li"><span class="sp">Jednostronne (powtórzenia na stronę)</span><input type="checkbox" id="f-uni" ${x.uni ? 'checked' : ''} style="width:24px;height:24px"></label>
      <button class="btn big acc" style="margin-top:12px" data-a="exSave">Zapisz</button>${PICK.ex ? `<button class="btn ghost" style="width:100%;margin-top:8px" data-a="exHide">${x.hidden ? 'Pokaż w bibliotece' : 'Ukryj (historia zostaje)'}</button>` : ''}`);
  }
  if (sheet === 'backfill') return wrap(`<div class="b" style="font-size:20px;margin-bottom:8px">Trening wstecz</div><div class="s mute">Bez godzin serii, więc przerwy będą „brak danych”. Serie wypełnią się ostatnim wynikiem, potem poprawisz je w szczegółach.</div>
    <div class="li"><span class="sp">Data</span><input class="inp" id="f-date" type="date" max="${L.dayKey(now())}" value="${L.dayKey(now() - L.DAY)}" style="width:170px"></div>
    <div class="li"><span class="sp">Dzień</span><select class="inp" id="f-day" style="width:170px">${(p ? p.days : []).map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></div>
    <div class="li"><span class="sp">Siłownia</span><select class="inp" id="f-gym" style="width:170px">${s.gyms.map(g => `<option>${esc(g)}</option>`).join('')}</select></div><button class="btn big acc" style="margin-top:12px" data-a="bfSave">Dodaj</button>`);
  return '';
}
const TABS = [['start', 'Start', '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', ['start', 'sum']], ['hist', 'Historia', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', ['hist', 'hd']], ['anal', 'Analityka', '<path d="M3 21h18M6 17v-6M11 17V6M16 17v-4M21 17V9"/>', ['anal', 'ae']], ['waga', 'Waga', '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a5 5 0 0 1 8 0l-3 3"/>', ['waga']], ['more', 'Więcej', '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>', ['more', 'plany', 'cw', 'set', 'kosz']]];
function render() {
  const th = S().theme; document.documentElement.dataset.theme = th === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : th;
  if (D.SB_URL && !D.user()) { app.innerHTML = vLogin(); return; }
  if (view === 'trening' && !W) view = 'start';
  const V = { start: vStart, hist: vHist, hd: vHd, anal: vAnal, ae: vAe, waga: vWaga, more: vMore, plany: vPlany, cw: vCw, set: vSet, kosz: vKosz, trening: vTrening, sum: vSum };
  let h = (V[view] || vStart)(arg);
  if (view !== 'trening') {
    if (W) h += `<div class="mini tap" data-a="go" data-v="trening"><span class="sp">● ${esc(W.day)} w toku</span><span id="miniT">${hms(L.durS(W))}</span></div>`;
    h += `<nav class="tabs">${TABS.map(([v, t, ic, vs]) => `<button class="${vs.includes(view) ? 'on' : ''}" data-a="tab" data-v="${v}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>${t}</button>`).join('')}</nav>`;
  }
  if (sheet) h += sheetHtml();
  app.innerHTML = h;
}
function go(v, a = null) { view = v; arg = a; sheet = null; render(); scrollTo(0, 0); }
function toast(msg, act) {
  document.querySelectorAll('.toast').forEach(x => x.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = `<span>${esc(msg)}</span>`;
  if (act) { const b = document.createElement('button'); b.textContent = 'Cofnij'; b.onclick = () => { act(); t.remove(); }; t.append(b); }
  document.body.append(t); setTimeout(() => t.remove(), act ? 5000 : 3500);
}
function beep() { if (!AC || !S().sound) return; [0, .3].forEach(d => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + d; o.frequency.value = 880; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .22); }); }
async function wake() { try { if (W && !WL && 'wakeLock' in navigator) { WL = await navigator.wakeLock.request('screen'); WL.onrelease = () => { WL = null; }; } } catch (e) { /* iOS starszy niż 18.4: ekran może zgasnąć */ } }
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
function exportCsv() {
  const q = v => { const s = v == null ? '' : typeof v === 'number' ? String(v).replace('.', ',') : String(v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const iso = t => t ? new Date(t).toLocaleString('sv-SE') : '';
  const out = [['data', 'dzień', 'siłownia', 'ćwiczenie', 'seria', 'typ', 'status', 'kg', 'powtórzenia', 'objętość_kg', 'start', 'koniec', 'przerwa_s', 'przerwa_status']];
  for (const w of done()) for (const e of w.ex) { let nr = 0; e.sets.forEach((s, j) => { const r = L.restInfo(w, e, j); out.push([L.dayKey(w.start), w.day, w.gym, e.name, s.warm ? 'R' : ++nr, s.warm ? 'rozgrzewka' : 'robocza', { done: 'wykonana', skip: 'pominięta', plan: 'niewykonana' }[s.st] || s.st, s.kg, s.reps, s.st === 'done' && !s.warm ? s.kg * s.reps * multOf(e.ex) : '', iso(s.t0), iso(s.t1), r && r.sec != null ? Math.round(r.sec) : '', r ? (r.ok ? (r.warm ? 'rozgrzewka' : 'ok') : 'niepełna: ' + r.why) : '']); }); }
  out.push([], ['data', 'masa_kg', 'godzina', 'źródło']); weights().forEach(x => out.push([x.id, x.kg, x.at ? hhmm(x.at) : '', x.source || 'aplikacja']));
  download(`silownia-${L.dayKey(now())}.csv`, '﻿' + out.map(r => r.map(q).join(';')).join('\r\n'), 'text/csv');
}

// ---------- akcje ----------
app.addEventListener('input', ev => { const el = ev.target; if (el.dataset.c && W) { if (el.dataset.j) el.style.width = Math.max(1, el.value.length) + 0.6 + 'ch'; fieldIn(el); return; } if (ev.target.id === 'q') { const q = ev.target.value.toLowerCase(); document.querySelectorAll('[data-q]').forEach(el => { el.style.display = el.dataset.q.includes(q) ? '' : 'none'; }); } });
app.addEventListener('change', async ev => {
  const el = ev.target;
  if (el.dataset.a2 === 'cmp') { PICK.cmp = el.value; render(); return; }
  if (el.dataset.c && W) {   // koniec pisania: zła liczba wraca do zapisanej; przerysowanie później, żeby nie zjeść dotknięcia „Zrobione”
    if (!fieldIn(el) && !(el.dataset.j && el.value.trim() === '')) toast('Sprawdź liczbę');
    setTimeout(() => { if (!(document.activeElement && document.activeElement.dataset.c)) render(); }, 300); return;
  }
  const k = el.dataset.set; if (!k) return;
  const s = S(), v = el.type === 'checkbox' ? el.checked : el.dataset.num ? num(el.value) : el.value;
  if (el.dataset.num && (v == null || v < +el.min || (el.max && v > +el.max))) { toast(`Wartość ${el.min}–${el.max}`); render(); return; }
  if (k === 'gyms') { const g = String(v).split(',').map(x => x.trim()).filter(Boolean); if (!g.length) { toast('Podaj co najmniej jedną siłownię'); return; } s.gyms = g; }
  else if (k.startsWith('telegram.')) { if (el.type === 'time' && !/^\d\d:[0-5]0$/.test(v)) { toast('Godzina co 10 minut, np. 06:50'); render(); return; } s.telegram[k.slice(9)] = v; }
  else s[k] = v;
  await D.put('settings', 'settings', s); render();
});
app.addEventListener('click', async ev => {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* bez dźwięku */ } }
  if (AC && AC.state === 'suspended') AC.resume();
  const el = ev.target.closest('[data-a]'); if (!el) return;
  if (el.dataset.a === 'close' && ev.target.closest('[data-stop]')) return;
  const a = el.dataset.a, i = +el.dataset.i, j = +el.dataset.j, d = el.dataset;
  const E = () => W.ex[i], ST = () => W.ex[i].sets[j], step = () => EXO(E().ex).step || 2.5, up = async () => { await saveW(); render(); };
  const kgTo = v => { kgFollow(E(), j, v); up(); };
  const ask = (q, v, mn, mx) => { const r = prompt(q, v == null ? '' : kgf(v)); if (r == null) return null; const x = num(r); if (x == null || x < mn || x > mx) { toast(`Podaj liczbę ${mn}–${mx}`); return null; } return x; };
  const savePlan = async p => { await D.put('plan', p.id, p); render(); };
  const A = {
    login: () => D.login(), tab: () => go(d.v), go: () => { PICK.cmp = null; go(d.v, d.arg); }, close: () => { sheet = null; render(); },
    pick: () => { const l = done().slice(-1)[0], p = plan(), ds = p ? p.days : [], li = l ? ds.findIndex(x => x.id === l.dayId) : -1; PICK = { day: ds.length ? ds[(li + 1) % ds.length].id : '', gym: l ? l.gym : S().gyms[0] }; sheet = 'pick'; render(); },
    pDay: () => { PICK.day = d.v; render(); }, pGym: () => { PICK.gym = d.v; render(); },
    startW: () => { if (W) return go('trening'); sheet = null; startWorkout(d.day, d.gym || S().gyms[0]); },
    cur: () => { ui.cur = i; ui.sel = null; render(); },
    sel: () => { ui.cur = i; ui.sel = ui.sel && ui.sel.i === i && ui.sel.j === j ? null : { i, j }; render(); },
    'kg-': () => kgTo(Math.max(0, +((ST().kg || 0) - step()).toFixed(2))), 'kg+': () => kgTo(+((ST().kg || 0) + step()).toFixed(2)),
    'r-': () => { ST().reps = Math.max(0, (ST().reps || 0) - 1); up(); }, 'r+': () => { ST().reps = Math.min(100, (ST().reps || 0) + 1); up(); },
    cardioLast: () => { W.cardio = { ...(done().filter(w => w.cardio).pop() || {}).cardio }; up(); },
    skip: () => { ST().st = 'skip'; ui.sel = null; up(); },
    delSet: () => { const s = E().sets.splice(j, 1)[0], ei = i; ui.sel = null; up(); toast('Seria usunięta', () => { W.ex[ei].sets.splice(j, 0, s); up(); }); },
    addSet: () => { const w = E().sets.filter(s => !s.warm), l = w[w.length - 1] || {}; E().sets.push({ kg: l.kg == null ? null : l.kg, reps: l.reps == null ? E().r1 : l.reps, st: 'plan' }); up(); },
    addWarm: () => { const k = E().sets.findIndex(s => !s.warm), f = E().sets[k] || {}; E().sets.splice(k < 0 ? E().sets.length : k, 0, { kg: f.kg == null ? null : Math.round(f.kg * .5 / step()) * step(), reps: 10, st: 'plan', warm: 1 }); up(); },
    mv: () => { const k = i + +d.d; if (k < 0 || k >= W.ex.length) return; [W.ex[i], W.ex[k]] = [W.ex[k], W.ex[i]]; ui.cur = ui.cur === i ? k : ui.cur === k ? i : ui.cur; ui.sel = null; up(); },
    delEx: () => { if (E().sets.some(s => s.st === 'done') && !confirm('To ćwiczenie ma zapisane serie. Usunąć je z treningu?')) return; W.ex.splice(i, 1); ui.cur = Math.min(ui.cur, Math.max(0, W.ex.length - 1)); ui.sel = null; up(); },
    addEx: () => { sheet = 'addEx'; render(); },
    addExPick: () => { sheet = null; const s = S(); W.ex.push(newEx({ ex: d.v, sets: 3, r1: 8, r2: 12, rest: s.rest, warm: 0, kg: null }, W.gym)); ui.cur = W.ex.length - 1; ui.sel = null; up(); },
    hintOk: () => { const e = E(), h = hintOf(e); if (h) L.applyHint(e.sets, h, lastOf(e).sets); e.hintDone = true; up(); },
    hintNo: () => { E().hintDone = true; up(); },
    end: () => {   // jedno dotknięcie po serii; „run” zostaje tylko dla treningów zaczętych w starej wersji
      const s = ST(), e = E();
      if (W.pausedAt) return toast('Trening wstrzymany: najpierw Wznów');
      if (s.kg == null || !s.reps) { ui.sel = { i, j }; render(); return toast('Wpisz ciężar i powtórzenia'); }
      const pr = L.best(done(), e.ex, W.gym, gymDep(e.ex)) ? L.prOf(s, L.best(done(), e.ex, W.gym, gymDep(e.ex), L.work(e.sets))) : [];   // pierwszy raz w historii: bez rekordów
      s.st = 'done'; s.t1 = now(); ui.cur = i; ui.sel = null; wake();
      if (!s.t0) { s.t0 = s.t1 - s.reps * (EXO(e.ex).uni ? 8000 : 4000); s.est = 1; }   // start szacowany: 4 s na powtórzenie, „na stronę” × 2
      if (pr.length) { s.pr = pr; toast('🏆 Rekord: ' + pr.join(' + ')); }
      if (!e.sets.some(x => x.st === 'plan')) { const n = nextSet(); if (n) ui.cur = n.i; }
      if (!nextSet() && !runSet()) return closeW(s.t1, 'last');   // ostatnia seria planu kończy trening
      up();
    },
    pause: () => { if (W.pausedAt) { W.pauses.push([W.pausedAt, now()]); W.pausedAt = null; wake(); } else { if (runSet()) return toast('Najpierw zakończ serię'); W.pausedAt = now(); } up(); },
    finish: async () => {
      if (!W.ex.some(e => e.sets.some(s => s.st === 'done' || s.st === 'run'))) {   // pusty trening nie zaśmieca historii
        if (!confirm('Nie ma żadnej wykonanej serii. Odrzucić ten trening? (trafi do Kosza)')) return;
        W.end = now(); await D.put('workout', W.id, W, true); W = null; if (WL) WL.release(); return go('start');
      }
      if (!confirm('Zakończyć trening?')) return;
      const st = runSet(); if (st) { const s = W.ex[st.i].sets[st.j]; s.st = 'done'; s.t1 = now(); }
      return closeW(now());
    },
    trash: async () => { if (!confirm('Przenieść trening do Kosza? Przez 30 dni można go przywrócić.')) return; const w = D.get('workout', d.arg); await D.put('workout', w.id, w, true); go('hist'); toast('Przeniesiono do Kosza', async () => { await D.restore('workout', w.id); render(); }); },
    resume: async () => {   // wznowienie zamkniętego treningu: czas od końca do teraz = pauza (poza czasem i przerwami)
      if (W) return toast('Inny trening jest w trakcie');
      const w = D.get('workout', d.v); w.pauses = (w.pauses || []).concat([[w.end, now()]]); w.end = null; delete w.autoEnd; W = w; await saveW();
      const n = W.ex.findIndex(e => e.sets.some(s => s.st === 'plan')); ui = { cur: n < 0 ? W.ex.length - 1 : n, sel: null }; wake(); go('trening');
    },
    untrash: async () => { await D.restore('workout', d.v); render(); toast('Przywrócono'); },
    hdEdit: async () => {
      const w = D.get('workout', d.arg), s = w.ex[i].sets[j];
      const r = prompt('Ciężar × powtórzenia, np. 30x8 („-” = pominięta)', s.st === 'done' ? `${kgf(s.kg)}x${s.reps}` : ''); if (r == null) return;
      if (r.trim() === '-') s.st = 'skip';
      else { const m = r.replace(',', '.').match(/^\s*(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+)\s*$/i); if (!m || +m[1] > 500 || +m[2] > 100) return toast('Format: 30x8'); s.kg = +m[1]; s.reps = +m[2]; s.st = 'done'; }
      await D.put('workout', w.id, w); render();
    },
    backfill: () => { sheet = 'backfill'; render(); },
    bfSave: async () => {
      const date = $('#f-date').value, p = plan(), dd = p.days.find(x => x.id === $('#f-day').value), gym = $('#f-gym').value;
      if (!date || date > L.dayKey(now())) return toast('Wybierz datę z przeszłości');
      const st = new Date(date + 'T18:00').getTime(), ex = dd.ex.map(x => newEx({ ...x, warm: 0 }, gym));
      ex.forEach(e => e.sets.forEach(s => { s.st = s.kg != null ? 'done' : 'plan'; }));
      const id = uid(); await D.put('workout', id, { day: dd.name, dayId: dd.id, planId: p.id, gym, start: st, end: st, imported: true, pauses: [], tz: Intl.DateTimeFormat().resolvedOptions().timeZone, ex });
      sheet = null; go('hd', id); toast('Dodano: popraw serie dotknięciem');
    },
    'w-': () => { arg = +((arg != null ? arg : num($('[data-a=wSave]').dataset.v)) - .1).toFixed(1); render(); },
    'w+': () => { arg = +((arg != null ? arg : num($('[data-a=wSave]').dataset.v)) + .1).toFixed(1); render(); },
    wSet: () => { const x = ask('Masa ciała (kg)', arg != null ? arg : num($('[data-a=wSave]').dataset.v), 30, 250); if (x != null) { arg = x; render(); } },
    wSave: async () => {
      const kg = +(+d.v).toFixed(1), day = L.dayKey(now()), had = D.get('weight', day), a7 = L.weightStats(weights().filter(x => x.id !== day), day).a7;
      if (a7.n && Math.abs(kg - a7.v) > 3 && !confirm(`${kgf(kg)} kg różni się o ponad 3 kg od średniej 7 dni (${f1(a7.v)}). Zapisać?`)) return;
      await D.put('weight', day, { kg, at: now(), source: 'aplikacja' }); arg = null; render(); toast(had ? 'Poprawiono dzisiejszy pomiar' : `Zapisano ${kgf(kg)} kg`);
    },
    wDel: async () => { const x = D.get('weight', d.v); if (!confirm(`Usunąć pomiar ${kgf(x.kg)} kg z ${dmy(Date.parse(d.v))}?`)) return; await D.put('weight', d.v, x, true); render(); toast('Usunięto', async () => { await D.restore('weight', d.v); render(); }); },
    planAct: async () => { for (const p of plans()) if (p.active !== (p.id === d.v)) { p.active = p.id === d.v; await D.put('plan', p.id, p); } render(); },
    planNew: async () => { const n = prompt('Nazwa planu'); if (!n) return; for (const p of plans()) if (p.active) { p.active = false; await D.put('plan', p.id, p); } await savePlan({ id: uid(), name: n.trim(), active: true, days: [{ id: uid(), name: 'Dzień 1', ex: [] }] }); },
    planRen: async () => { const p = plan(), n = prompt('Nazwa planu', p.name); if (n) { p.name = n.trim(); await savePlan(p); } },
    planDup: async () => { const p = JSON.parse(JSON.stringify(plan())); p.name += ' (kopia)'; p.active = false; p.days.forEach(x => { x.id = uid(); }); await D.put('plan', uid(), p); render(); toast('Skopiowano plan'); },
    planDel: async () => { const p = plan(); if (!confirm(`Usunąć plan „${p.name}”? Historia treningów zostaje.`)) return; await D.put('plan', p.id, p, true); const n = plans()[0]; if (n) { n.active = true; await D.put('plan', n.id, n); } render(); },
    dayAdd: async () => { const p = plan(), n = prompt('Nazwa dnia, np. LEGS'); if (!n) return; p.days.push({ id: uid(), name: n.trim(), ex: [] }); await savePlan(p); },
    dayRen: async () => { const p = plan(), n = prompt('Nazwa dnia', p.days[i].name); if (n) { p.days[i].name = n.trim(); await savePlan(p); } },
    dayDup: async () => { const p = plan(), c = JSON.parse(JSON.stringify(p.days[i])); c.id = uid(); c.name += ' (kopia)'; p.days.splice(i + 1, 0, c); await savePlan(p); },
    dayDel: async () => { const p = plan(); if (!confirm(`Usunąć dzień „${p.days[i].name}” z planu? Historia zostaje.`)) return; p.days.splice(i, 1); await savePlan(p); },
    peAdd: () => { PICK.di = i; sheet = 'peAdd'; render(); },
    peAddPick: async () => { const p = plan(), s = S(); p.days[PICK.di].ex.push({ ex: d.v, sets: 3, r1: 8, r2: 12, rest: s.rest, warm: 0, kg: null }); sheet = null; await savePlan(p); },
    peEdit: () => { PICK.di = i; PICK.j = j; sheet = 'peEdit'; render(); },
    peSave: async () => {
      const p = plan(), q = p.days[PICK.di].ex[PICK.j], g = k => num($('#f-' + k).value);
      const v = { sets: g('sets'), r1: g('r1'), r2: g('r2'), rest: g('rest'), warm: g('warm') || 0, kg: g('kg') };
      if (!(v.sets >= 1 && v.sets <= 12 && v.r1 >= 1 && v.r2 >= v.r1 && v.r2 <= 50 && v.rest >= 15 && v.rest <= 900 && v.warm >= 0 && v.warm <= 5 && (v.kg == null || (v.kg >= 0 && v.kg <= 500)))) return toast('Sprawdź liczby: serie 1–12, powtórzenia od ≤ do, przerwa 15–900 s');
      Object.assign(q, { ...v, sets: Math.round(v.sets), r1: Math.round(v.r1), r2: Math.round(v.r2), warm: Math.round(v.warm) }); sheet = null; await savePlan(p);
    },
    peDel: async () => { const p = plan(); p.days[PICK.di].ex.splice(PICK.j, 1); sheet = null; await savePlan(p); },
    peMv: async () => { const p = plan(), xs = p.days[i].ex, k = j + +d.d; if (k < 0 || k >= xs.length) return; [xs[j], xs[k]] = [xs[k], xs[j]]; await savePlan(p); },
    exNew: () => { PICK.ex = null; sheet = 'exForm'; render(); }, exEdit: () => { PICK.ex = d.v; sheet = 'exForm'; render(); },
    exSave: async () => {
      const name = $('#f-name').value.trim(), equip = $('#f-equip').value, uni = $('#f-uni').checked, stp = num($('#f-step').value);
      if (!name) return toast('Podaj nazwę'); if (!(stp > 0 && stp <= 20)) return toast('Krok 0,25–20 kg');
      const id = PICK.ex || 'c-' + uid(), old = PICK.ex ? EXO(id) : {};
      await D.put('exercise', id, { ...exData(name, $('#f-group').value, [...document.querySelectorAll('.f-sec:checked')].map(x => x.value).filter(g => g !== $('#f-group').value), equip, stp, uni), hidden: !!old.hidden });
      sheet = null; render(); toast('Zapisano. Historia zostaje przy zmianie nazwy');
    },
    exHide: async () => { const x = EXO(PICK.ex); x.hidden = !x.hidden; await D.put('exercise', PICK.ex, x); sheet = null; render(); },
    tlOff: async () => { if (!confirm('Odłączyć Telegram? Bot przestanie zapisywać wagę i przypominać. Dostaniesz nowy kod.')) return; const s = S(); s.telegram.code = String(100000 + Math.floor(Math.random() * 900000)); await D.put('settings', 'settings', s); await D.put('telegram', 'telegram', D.get('telegram', 'telegram'), true); render(); },
    csv: exportCsv,
    json: () => download(`silownia-${L.dayKey(now())}.json`, JSON.stringify([...D.rows.values()].map(({ dirty, ...r }) => r), null, 1), 'application/json'),
    syncNow: async () => { await D.sync(); render(); toast(D.status.error ? 'Błąd: ' + D.status.error : 'Zsynchronizowano'); },
    logout: async () => { if (D.status.pending && !confirm(`${D.status.pending} zmian nie jest jeszcze w bazie i zginie z tego urządzenia. Wylogować mimo to?`)) return; await D.logout(); W = null; render(); },
  };
  if (A[a]) await A[a]();
});
setInterval(() => {
  if (!W || W.end) return;
  const ae = L.autoEnd(W); if (ae) return closeW(ae, 'idle');
  const set = (id, t) => { const el = $('#' + id); if (el) el.textContent = t; };
  set('dur', hms(L.durS(W))); set('nowc', hhmm(now())); set('miniT', hms(L.durS(W)));
  const t = $('#barT'); if (!t) return;
  if (t.dataset.from) {
    const sec = (now() - +t.dataset.from) / 1000, tg = +t.dataset.target; t.textContent = mss(sec);
    if (tg) { $('#barP').style.width = Math.min(100, sec / tg * 100) + '%'; if (sec >= tg) { $('#bar').classList.add('over'); if (ui.beep !== +t.dataset.from) { ui.beep = +t.dataset.from; beep(); } } }
  } else { const st = runSet(); if (st) t.textContent = mss((now() - W.ex[st.i].sets[st.j].t0) / 1000); }
}, 500);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { const ae = W && !W.end && L.autoEnd(W); if (ae) return closeW(ae, 'idle'); wake(); if (!sheet) render(); } });

// ---------- start ----------
(async () => {
  try {
    await D.open(); await D.initAuth();
    const nx = localStorage.getItem('po-logowaniu'); if (nx) { localStorage.removeItem('po-logowaniu'); if (D.user()) return location.replace(nx); }   // logowanie z pulpitu wraca przez stronę główną (adres dozwolony w Supabase)
    D.setOnChange(changed => { if (changed) { refreshW(); if (!sheet) render(); } else { const el = $('#sync'); if (el) el.outerHTML = syncDot(); } });   // bez zmian: tylko znaczek, żeby nie zgubić wpisywanego tekstu
    if (!D.SB_URL) await seed();
    else if (D.user()) { await D.sync(); if (!D.get('settings', 'settings') && !D.status.error) await seed(); }
    refreshW();
    const ae = W && L.autoEnd(W);
    if (ae) await closeW(ae, 'idle');
    else { if (W) { view = 'trening'; const n = W.ex.findIndex(e => e.sets.some(s => s.st === 'run' || s.st === 'plan')); ui.cur = n < 0 ? 0 : n; wake(); } render(); }
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
  } catch (e) { app.innerHTML = `<div class="card" style="margin-top:20vh">Nie udało się uruchomić: ${esc(e.message)}</div>`; }
})();
