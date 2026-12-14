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
export function lastFor(workouts, exId, gym, gymDep) {
  for (let i = workouts.length - 1; i >= 0; i--) {
    const w = workouts[i]; if (!sameGym(w, gym, gymDep)) continue;
    const e = w.ex.find(x => x.ex === exId), s = e && work(e.sets);
    if (s && s.length) return { start: w.start, sets: s.map(x => ({ kg: x.kg, reps: x.reps })) };
  }
  return null;
}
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

// Podwójna progresja. L = lastFor(); s = liczba serii roboczych w planie
export function hint(s, r1, r2, step, L) {
  if (!L || !L.sets.length) return null;
  const top = Math.max(...L.sets.map(x => x.kg)), atTop = L.sets.filter(x => x.kg === top), f = v => String(+v.toFixed(2)).replace('.', ',');
  if (atTop.length >= s && atTop.every(x => x.reps >= r2))
    return { kg: +(top + step).toFixed(2), reps: r1, txt: `${f(top + step)} kg (+${f(step)}), bo ostatnio wszystkie serie przy ${f(top)} kg doszły do ${r2} powt.` };
  const min = Math.min(...atTop.map(x => x.reps));
  return { kg: top, reps: null, txt: `Zostań przy ${f(top)} kg i dobij najsłabszą serię: ${min} → ${min + 1} powt.${min < r1 ? ` (poniżej zakresu ${r1}–${r2})` : ''}, bo nie wszystkie serie doszły do ${r2}.` };
}
// Przyjęcie podpowiedzi: nowy ciężar = wszystkie serie na dół zakresu; ten sam = jak poprzednio, najsłabsza seria przy tym ciężarze +1
export function applyHint(sets, h, prev) {
  const ws = sets.filter(s => !s.warm && s.st === 'plan');
  ws.forEach((s, k) => { const p = prev[k] || prev[prev.length - 1]; s.kg = h.reps ? h.kg : p.kg; s.reps = h.reps || p.reps; });
  const top = ws.filter(s => s.kg === h.kg);
  if (!h.reps && top.length) top.reduce((a, s) => s.reps < a.reps ? s : a).reps++;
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
// Serie na partię: główna = 1, pomocnicza = 0,5
export function groupSets(workouts, exOf) {
  const g = {};
  for (const w of workouts) for (const e of w.ex) {
    const x = exOf(e.ex), n = work(e.sets).length; if (!x || !n) continue;
    g[x.group] = (g[x.group] || 0) + n;
    (x.secondary || []).forEach(k => { g[k] = (g[k] || 0) + n / 2; });
  }
  return g;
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
