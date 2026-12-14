// Czysta logika: przerwy, rekordy, podpowiedzi, średnie, kalorie, wnioski. Bez DOM i bazy, testy w test.html.
export const DAY = 864e5;
export const e1 = (kg, r) => r > 0 && r <= 12 ? kg * (1 + r / 30) : 0;   // Epley, tylko serie do 12 powtórzeń
export const work = sets => sets.filter(s => s.st === 'done' && !s.warm);
export const median = a => { if (!a.length) return null; const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
export const stats = a => a.length ? { n: a.length, avg: a.reduce((x, y) => x + y, 0) / a.length, med: median(a), min: Math.min(...a), max: Math.max(...a) } : { n: 0 };
export const dayKey = (t, tz) => new Date(t).toLocaleDateString('sv-SE', tz ? { timeZone: tz } : undefined);   // RRRR-MM-DD w czasie lokalnym
export const weekStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
export const pausedMs = (w, t) => (w.pauses || []).reduce((a, [x, y]) => a + y - x, 0) + (w.pausedAt ? t - w.pausedAt : 0);
export const durS = (w, now = Date.now()) => { const t = w.end || now; return Math.max(0, (t - w.start - pausedMs(w, t)) / 1000); };

// Przerwa przed serią j = jej start − koniec poprzedniej wykonanej serii tego ćwiczenia. Niepełne nie wchodzą do statystyk.
export function restInfo(w, e, j, now = Date.now()) {
  const s = e.sets[j]; if (s.st !== 'done' && s.st !== 'run') return null;
  let k = j - 1; while (k >= 0 && e.sets[k].st !== 'done') k--; if (k < 0) return null;
  const p = e.sets[k], warm = !!(p.warm || s.warm);
  if (!p.t1 || !s.t0) return { ok: false, why: 'brak danych', warm };
  const sec = (s.t0 - p.t1) / 1000, pz = (w.pauses || []).concat(w.pausedAt ? [[w.pausedAt, now]] : []);
  if (s.manual || p.manual) return { ok: false, why: 'godziny poprawione ręcznie', sec, warm };
  if (s.est && sec < 15) return { ok: false, why: 'kliknięte pod rząd', warm };   // start szacowany (koniec − powt. × 4 s): dwa „Zrobione” naraz to nie przerwa
  if (sec < 0) return { ok: false, why: 'zła kolejność godzin', sec, warm };
  if (pz.some(([a, b]) => a < s.t0 && b > p.t1)) return { ok: false, why: 'pauza w trakcie', sec, warm };
  if (sec > 900) return { ok: false, why: 'ponad 15 min', sec, warm };
  return { ok: true, sec, warm, est: !!s.est };
}
// Trening zamyka się sam (decyzja 14.12): ostatnia seria planu = koniec (w app.js), a gdy coś zostało: 20 min bez serii.
// Aktywność = koniec wykonanej serii albo wznowienie po pauzie; przed pierwszą serią 40 min od startu + minuty bieżni.
// Koniec = ostatnia aktywność, nie chwila otwarcia telefonu.
export const IDLE = 20 * 60000;
export function lastAct(w) {
  let t = 0;
  w.ex.forEach(e => e.sets.forEach(s => { if (s.st === 'done' && s.t1 > t) t = s.t1; }));
  (w.pauses || []).forEach(p => { if (p[1] > t) t = p[1]; });
  return t;
}
export function autoEnd(w, now = Date.now()) {
  if (w.end) return null;
  const t = lastAct(w) || w.start + ((w.cardio && w.cardio.min) || 0) * 60000, wait = lastAct(w) ? IDLE : 2 * IDLE;
  return now - Math.max(t, w.pausedAt || 0) >= wait ? t : null;
}
// Zamknięcie z godziną t; zwraca true, gdy trening pusty (bez serii i bieżni) = do Kosza
export function closeAt(w, t, why) {
  if (w.pausedAt) { if (w.pausedAt < t) w.pauses = (w.pauses || []).concat([[w.pausedAt, t]]); w.pausedAt = null; }
  w.end = Math.max(t, w.start); if (why) w.autoEnd = why;
  return !w.ex.some(e => e.sets.some(x => x.st === 'done')) && !w.cardio;
}
// Przerwy robocze z treningów (opcjonalnie jednego ćwiczenia): sekundy z ciężarem następnej serii i jej numerem
export function collectRests(workouts, exId) {
  const ok = [], ws = new Set(); let bad = 0;
  for (const w of workouts) for (const e of w.ex) {
    if (exId && e.ex !== exId) continue;
    let nr = 0;
    e.sets.forEach((s, j) => {
      if (s.st === 'done' && !s.warm) nr++;
      const r = restInfo(w, e, j); if (!r || r.warm) return;
      if (!r.ok) { bad++; return; }
      ok.push({ sec: r.sec, kg: s.kg, nr: nr - 1, t: s.t0, target: e.rest }); ws.add(w.id);
    });
  }
  return { ok, bad, nW: ws.size };
}
export const volume = (w, multOf = () => 1) => w.ex.reduce((a, e) => a + work(e.sets).reduce((b, s) => b + s.kg * s.reps * multOf(e.ex), 0), 0);

// Historia ćwiczenia: maszyny i wyciągi tylko z tej samej siłowni
const sameGym = (w, gym, gymDep) => !gymDep || w.gym === gym;
// k ostatnich treningów ćwiczenia (od najstarszego), każdy z seriami roboczymi
export function recent(workouts, exId, gym, gymDep, k = 2) {
  const out = [];
  for (let i = workouts.length - 1; i >= 0 && out.length < k; i--) {
    const w = workouts[i]; if (!sameGym(w, gym, gymDep)) continue;
    const e = w.ex.find(x => x.ex === exId), s = e && work(e.sets);
    if (s && s.length) out.unshift({ start: w.start, sets: s.map(x => ({ kg: x.kg, reps: x.reps })) });
  }
  return out;
}
export const lastFor = (workouts, exId, gym, gymDep) => recent(workouts, exId, gym, gymDep, 1)[0] || null;
export function best(workouts, exId, gym, gymDep, extra = []) {
  let kg = 0, e = 0, any = false;
  const add = s => { any = true; kg = Math.max(kg, s.kg); e = Math.max(e, e1(s.kg, s.reps)); };
  workouts.forEach(w => { if (sameGym(w, gym, gymDep)) w.ex.filter(x => x.ex === exId).forEach(x => work(x.sets).forEach(add)); });
  extra.forEach(add);
  return any ? { kg, e } : null;
}
// Rekordy przy zakończeniu serii (porównanie z historią i wcześniejszymi seriami tego treningu)
export function prOf(s, b) {
  if (!b || s.warm) return [];
  const pr = [];
  if (s.kg > b.kg) pr.push('najcięższy ciężar');
  if (e1(s.kg, s.reps) > b.e + 0.01) pr.push('szac. 1RM');
  return pr;
}

// Progresja (ACSM 2009): ciężar +2–10% (małe ćwiczenia 2,5%, wielostawowe 5%, zaokrąglone do kroku), gdy wszystkie serie
// robocze przy tym ciężarze doszły do góry zakresu na 2 ostatnich treningach. Gdy najmniejszy skok sprzętu to ponad 10% ciężaru,
// najpierw 2 powtórzenia ponad zakres (Plotkin 2022: progresja powtórzeniami działa jak progresja ciężarem).
// n = liczba serii roboczych w planie, S = recent() (od najstarszego), big = ćwiczenie wielostawowe
export function hint(n, r1, r2, step, S, big) {
  const L = S && S[S.length - 1]; if (!L || !L.sets.length) return null;
  const f = v => String(+v.toFixed(2)).replace('.', ','), top = Math.max(...L.sets.map(x => x.kg)), atTop = L.sets.filter(x => x.kg === top);
  const jump = !(top > 0 && step / top <= 0.1), lim = jump ? r2 + 2 : r2, inc = Math.max(step, Math.round(top * (big ? 0.05 : 0.025) / step) * step);
  const full = o => { const a = o.sets.filter(x => x.kg === top); return a.length >= n && a.every(x => x.reps >= lim); };
  const why = jump ? ` (skok +${f(step)} kg to ${top > 0 ? Math.round(step / top * 100) + '%' : 'dużo'}, więc najpierw ${lim} powt.)` : '';
  if (S.length >= 2 && full(S[S.length - 2]) && full(L))
    return { kg: +(top + inc).toFixed(2), reps: r1, rule: jump ? 'B' : 'A', txt: `${f(top + inc)} kg (+${f(inc)}), bo na 2 ostatnich treningach wszystkie serie przy ${f(top)} kg doszły do ${lim} powt.` };
  if (full(L)) return { kg: top, reps: null, keep: true, rule: 'A', txt: `Zostań przy ${f(top)} kg i powtórz ${lim} powt.: ciężar rośnie po 2 treningach z rzędu na górze zakresu${why}.` };
  const min = Math.min(...atTop.map(x => x.reps));
  return { kg: top, reps: null, rule: jump ? 'B' : 'A', txt: `Zostań przy ${f(top)} kg i dobij najsłabszą serię: ${min} → ${min + 1} powt.${min < r1 ? ` (poniżej zakresu ${r1}–${r2})` : ''}, cel ${lim} we wszystkich seriach${why}.` };
}
// Przyjęcie podpowiedzi: nowy ciężar = wszystkie serie na dół zakresu; ten sam = jak poprzednio, najsłabsza seria przy tym ciężarze +1 (chyba że „powtórz”)
export function applyHint(sets, h, prev) {
  const ws = sets.filter(s => !s.warm && s.st === 'plan');
  ws.forEach((s, k) => { const p = prev[k] || prev[prev.length - 1]; s.kg = h.reps ? h.kg : p.kg; s.reps = h.reps || p.reps; });
  const top = ws.filter(s => s.kg === h.kg);
  if (!h.reps && !h.keep && top.length) top.reduce((a, s) => s.reps < a.reps ? s : a).reps++;
  return sets;
}

// Masa ciała: weights = [{id: 'RRRR-MM-DD', kg}]; średnie z dni kalendarzowych, zmiany liczone ze średnich
export function weightStats(weights, today) {
  const t0 = Date.parse(today + 'T12:00:00Z');
  const win = (from, to) => { const a = weights.filter(x => { const d = (t0 - Date.parse(x.id + 'T12:00:00Z')) / DAY; return d >= from && d <= to; }).map(x => x.kg); return { v: a.length ? a.reduce((p, q) => p + q, 0) / a.length : null, n: a.length }; };
  const a7 = win(0, 6), p7 = win(7, 13), a30 = win(0, 29), p30 = win(30, 59);
  return { a7, a30, week: a7.n >= 3 && p7.n >= 3 ? a7.v - p7.v : null, month: a30.n >= 8 && p30.n >= 8 ? a30.v - p30.v : null };
}
export function weekInfo(workouts, goal, now = Date.now()) {
  const from = weekStart(now), ws = workouts.filter(w => w.start >= from && w.start < from + 7 * DAY);
  return { done: ws.length, goal, days: new Set(ws.map(w => (new Date(w.start).getDay() + 6) % 7)) };
}
// Seria tygodni z wykonanym celem (bieżący tydzień liczy się, gdy już wykonany)
export function streak(workouts, goal, now = Date.now()) {
  let n = 0, w = weekStart(now);
  const cnt = from => workouts.filter(x => x.start >= from && x.start < from + 7 * DAY).length;
  if (cnt(w) >= goal) n++;
  for (w = weekStart(w - DAY); cnt(w) >= goal; w = weekStart(w - DAY)) n++;
  return n;
}
// Szacunek kalorii: MET × masa × czas bez pauz. Bez pomiaru tętna to tylko przybliżenie, stąd przedział ±25%.
export function kcal(sec, bw, medRest) {
  if (sec < 600 || !bw) return null;
  const met = medRest != null && medRest < 90 ? 5 : 3.5, v = met * bw * sec / 3600, r = x => Math.round(x / 10) * 10;
  return { v: r(v), lo: r(v * 0.75), hi: r(v * 1.25), met };
}
// Bieżnia: równania ACSM (chód do 8 km/h, wyżej bieg), z tlenem spoczynkowym 3,5 ml, 5 kcal na litr O2
export function kcalTread(c, bw) {
  if (!c || !c.min || !c.kmh || !bw) return 0;
  const s = c.kmh * 1000 / 60, g = (c.inc || 0) / 100, vo2 = c.kmh < 8 ? 0.1 * s + 1.8 * s * g + 3.5 : 0.2 * s + 0.9 * s * g + 3.5;
  return Math.round(vo2 * bw / 1000 * 5 * c.min);
}
// Serie na partię: główna = 1, pomocnicza = 0,5. det (opcjonalnie) dostaje rozpiskę: det[partia][ćwiczenie] = {name, n, k}
export function groupSets(workouts, exOf, det) {
  const g = {}, add = (grp, id, x, n, k) => { g[grp] = (g[grp] || 0) + n * k; if (det) { const d = (det[grp] ||= {}); (d[id] ||= { name: x.name, n: 0, k }).n += n; } };
  for (const w of workouts) for (const e of w.ex) {
    const x = exOf(e.ex), n = work(e.sets).length; if (!x || !n) continue;
    add(x.group, e.ex, x, n, 1);
    (x.secondary || []).forEach(k => add(k, e.ex, x, n, 0.5));
  }
  return g;
}

// ---------- pulpit: postępy i propozycje ----------
export const MAJOR = ['Klatka', 'Plecy', 'Barki', 'Przód uda', 'Tył uda', 'Biceps', 'Triceps'];
// Plan na tydzień: serie (główna 1, pomocnicza 0,5) i ile razy partia jest główną; dni planu rozłożone na cel treningów w tygodniu
export function planWeek(plan, goal, exOf) {
  const g = {}, fq = {}, k = plan && plan.days.length ? goal / plan.days.length : 0;
  (plan ? plan.days : []).forEach(d => {
    const main = new Set();
    d.ex.forEach(q => { const x = exOf(q.ex); if (!x) return; g[x.group] = (g[x.group] || 0) + q.sets * k; main.add(x.group); (x.secondary || []).forEach(s => { g[s] = (g[s] || 0) + q.sets * k / 2; }); });
    main.forEach(m => { fq[m] = (fq[m] || 0) + k; });
  });
  return { sets: g, freq: fq };
}
// Postęp ćwiczenia: każdy trening = najlepszy szac. 1RM, najcięższa seria, objętość; zmiana 1RM: 4 ostatnie tygodnie wobec 4 poprzednich
export function exProgress(workouts, id, mult = 1, now = Date.now()) {
  const ses = workouts.map(w => ({ t: w.start, s: work((w.ex.find(e => e.ex === id) || { sets: [] }).sets) })).filter(o => o.s.length)
    .map(o => ({ t: o.t, e: Math.max(...o.s.map(s => e1(s.kg, s.reps))), top: Math.max(...o.s.map(s => s.kg)), vol: o.s.reduce((a, s) => a + s.kg * s.reps * mult, 0), sets: o.s }));
  const bestIn = (a, b) => { const x = ses.filter(o => o.t > now - a * DAY && o.t <= now - b * DAY).map(o => o.e); return x.length ? Math.max(...x) : null; };
  const e4 = bestIn(28, 0), e8 = bestIn(56, 28), pr = ses.reduce((a, o) => o.e > a.e ? o : a, { e: 0 });
  return { ses, pr, chg: e4 && e8 ? (e4 - e8) / e8 : null };
}
// Propozycje z reguł z badań. Każda: kind (A–F), tekst, dane, na których stoi, i ewentualna zmiana planu (act). Nic nie zmienia sama.
export function proposals(workouts, plan, goal, exOf, gymDep, now = Date.now()) {
  const out = [], f = v => String(+(+v).toFixed(1)).replace('.', ','), mss = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const gym = workouts.length ? workouts[workouts.length - 1].gym : null, ses = o => o.sets.map(s => f(s.kg) + '×' + s.reps).join(' ');
  if (!plan) return out;
  const seen = new Set();
  plan.days.forEach((d, di) => d.ex.forEach((q, j) => {
    const x = exOf(q.ex); if (!x || seen.has(q.ex)) return; seen.add(q.ex);
    const S = recent(workouts, q.ex, gym, gymDep(q.ex), 2), base = { ex: q.ex, name: x.name, day: d.name };
    if (!S.length) { out.push({ ...base, kind: '0', txt: 'Za mało danych: propozycja po pierwszym treningu z tym ćwiczeniem.', data: '' }); return; }
    const h = hint(q.sets, q.r1, q.r2, x.step, S, (x.secondary || []).length > 0);
    out.push({ ...base, kind: h.rule, txt: h.txt, data: S.map(o => new Date(o.start).toLocaleDateString('pl-PL', { day: 'numeric', month: 'numeric' }) + ': ' + ses(o)).join(' · ') + ` · zakres ${q.r1}–${q.r2}` });
    const R = collectRests(workouts.filter(w => w.start > now - 28 * DAY), q.ex).ok, m = median(R.map(r => r.sec));
    if (R.length >= 4 && m < 60) out.push({ ...base, kind: 'E', txt: `Mediana przerw ${mss(m)}: wydłuż do ${q.rest >= 60 ? mss(q.rest) + ' z planu' : '1–2 min'}.`, data: `${R.length} przerw z 4 tygodni`, act: q.rest < 60 ? { di, j, rest: (x.secondary || []).length ? 120 : 90 } : null });
    const P = exProgress(workouts, q.ex, 1, now).ses;
    if (P.length >= 4) { const last3 = Math.max(...P.slice(-3).map(o => o.e)), before = Math.max(...P.slice(0, -3).map(o => o.e));
      if (last3 > 0 && last3 <= before) out.push({ ...base, kind: 'F', txt: `Bez poprawy szac. 1RM w 3 ostatnich treningach (najlepiej ${f(before)} kg wcześniej). Dźwignie z badań: +1 seria albo progresja powtórzeniami.`, data: `${P.length} treningów`, act: q.sets < 6 ? { di, j, sets: q.sets + 1 } : null }); }
  }));
  const W = planWeek(plan, goal, exOf), low = MAJOR.filter(g => (W.sets[g] || 0) < 10);
  low.forEach(g => {
    let at = null; plan.days.forEach((d, di) => d.ex.forEach((q, j) => { const x = exOf(q.ex); if (!at && x && x.group === g && q.sets < 6) at = { di, j, sets: q.sets + 1, name: x.name }; }));
    out.push({ group: g, kind: 'C', txt: `${g}: ok. ${f(W.sets[g] || 0)} serii na tydzień w planie, zalecane ok. 10.${at ? ` Np. +1 seria: ${at.name}.` : ' W planie nie ma ćwiczenia na tę partię jako główną.'}`, data: `plan „${plan.name}”, ${goal} treningi w tygodniu, główna partia 1, pomocnicza 0,5`, act: at });
  });
  const once = MAJOR.filter(g => (W.freq[g] || 0) > 0 && W.freq[g] < 2);
  if (once.length) out.push({ kind: 'D', txt: `Raz w tygodniu jako główna: ${once.join(', ')}. Zalecane co najmniej 2× w tygodniu; przy 2 treningach to np. dwa treningi całego ciała (A/B) z tą samą liczbą serii.`, data: `plan „${plan.name}”, ${goal} treningi w tygodniu` });
  return out;
}

// Wnioski z danych: każdy z podstawą (ile treningów/serii, jaki próg). Nic nie zmienia planu.
export function insights(workouts, exOf, now = Date.now()) {
  const out = [], f = v => String(+v.toFixed(1)).replace('.', ','), mss = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const ids = [...new Set(workouts.flatMap(w => w.ex.map(e => e.ex)))];
  for (const id of ids) {
    const x = exOf(id), name = x ? x.name : id;
    const ses = workouts.map(w => ({ w, s: work((w.ex.find(e => e.ex === id) || { sets: [] }).sets) })).filter(o => o.s.length);
    // 1. powtórzenia rosną przy tym samym ciężarze
    const top = ses.length && Math.max(...ses[ses.length - 1].s.map(s => s.kg));
    const same = ses.filter(o => Math.max(...o.s.map(s => s.kg)) === top).slice(-4).map(o => o.s.filter(s => s.kg === top).reduce((a, s) => a + s.reps, 0));
    if (same.length === 4 && same.slice(1).filter((v, i) => v > same[i]).length >= 3)
      out.push({ txt: `${name}: regularnie zwiększasz powtórzenia przy ${f(top)} kg (${same.join(' → ')}).`, basis: 'z 4 ostatnich treningów przy tym ciężarze, próg: wzrost w 3 z 3 porównań' });
    // 2. brak poprawy szacowanego 1RM
    const be = ses.map(o => ({ t: o.w.start, e: Math.max(...o.s.map(s => e1(s.kg, s.reps))) }));
    const peak = be.reduce((a, o) => o.e > a.e ? o : a, { e: -1 }), after = be.filter(o => o.t > peak.t);
    if (peak.e > 0 && after.length >= 4 && now - peak.t >= 28 * DAY)
      out.push({ txt: `${name}: od ${Math.floor((now - peak.t) / 7 / DAY)} tyg. bez poprawy szac. 1RM (rekord ${f(peak.e)} kg).`, basis: `z ${after.length} treningów po rekordzie, próg: co najmniej 4 treningi i 4 tygodnie` });
    // 5. przerwy niezgodne z celem planu (ostatnie 4 tygodnie)
    const R = collectRests(workouts.filter(w => w.start > now - 28 * DAY), id).ok, tg = R.length && R[R.length - 1].target, m = median(R.map(r => r.sec));
    if (R.length >= 6 && tg && Math.abs(m - tg) / tg > 0.3)
      out.push({ txt: `${name}: mediana przerw ${mss(m)} przy celu ${mss(tg)} (${m > tg ? '+' : '−'}${Math.round(Math.abs(m - tg) / tg * 100)}%).`, basis: `z ${R.length} przerw w ostatnich 4 tygodniach, próg: różnica ponad 30%` });
  }
  // 3. objętość partii: ostatnie 4 tygodnie wobec 4 poprzednich
  const g1 = groupSets(workouts.filter(w => w.start > now - 28 * DAY), exOf), g0 = groupSets(workouts.filter(w => w.start <= now - 28 * DAY && w.start > now - 56 * DAY), exOf);
  for (const k of Object.keys(g1)) if (g0[k] >= 4 && Math.abs(g1[k] - g0[k]) / g0[k] >= 0.2)
    out.push({ txt: `${k}: liczba serii ${g1[k] > g0[k] ? 'wzrosła' : 'spadła'} (${f(g0[k])} → ${f(g1[k])} w 4 tygodnie).`, basis: 'ostatnie 4 tygodnie wobec 4 poprzednich, próg: zmiana co najmniej 20%' });
  // 4. dłuższe przerwy: 3 ostatnie treningi wobec 6 wcześniejszych
  const fin = workouts.filter(w => !w.imported), m3 = median(collectRests(fin.slice(-3)).ok.map(r => r.sec)), r6 = collectRests(fin.slice(-9, -3)).ok, m6 = median(r6.map(r => r.sec));
  if (fin.length >= 9 && m3 && m6 && r6.length >= 5 && m3 - m6 >= 15 && (m3 - m6) / m6 >= 0.2)
    out.push({ txt: `W ostatnich treningach odpoczywasz dłużej: mediana ${mss(m3)} wobec ${mss(m6)} wcześniej.`, basis: '3 ostatnie treningi wobec 6 wcześniejszych, próg: +20% i +15 s' });
  return out;
}
