// Dane: najpierw IndexedDB w telefonie, potem kolejka do Supabase (fetch, bez SDK). Wszystko to wiersze (kind, id, data).
export const SB_URL = 'https://rfsasvvmnjzuynhsfytq.supabase.co';   // adres projektu Supabase (puste = tryb lokalny bez konta)
export const SB_KEY = 'sb_publishable_3ISlR43wMA6zCHrF143UKQ_ceomXWt3';   // klucz publiczny (publishable): jawny z założenia, dane chroni RLS w bazie

const KEY = r => r.kind + '|' + r.id;
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let idb, session = null, syncing = false, timer;
export const rows = new Map();
export const status = { last: null, error: null, pending: 0 };
let onChange = () => {};
export const setOnChange = f => { onChange = f; };
const store = (s, m = 'readonly') => idb.transaction(s, m).objectStore(s);
const save = r => req(store('items', 'readwrite').put(r));
const meta = { get: k => req(store('meta').get(k)), set: (k, v) => req(store('meta', 'readwrite').put(v, k)) };

export async function open() {
  const r = indexedDB.open('silownia', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('items', { keyPath: ['kind', 'id'] }); r.result.createObjectStore('meta'); };
  idb = await req(r);
  (await req(store('items').getAll())).forEach(x => rows.set(KEY(x), x));
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  status.pending = [...rows.values()].filter(x => x.dirty).length;
}
export const get = (kind, id) => { const r = rows.get(kind + '|' + id); return r && !r.deleted_at ? r.data : null; };
export const list = kind => [...rows.values()].filter(r => r.kind === kind && !r.deleted_at).map(r => r.data);
export const trash = kind => [...rows.values()].filter(r => r.kind === kind && r.deleted_at).map(r => ({ ...r.data, deleted_at: r.deleted_at }));
// Zapis: obiekt data jest trzymany w pamięci i w IndexedDB (zanim UI potwierdzi), potem kolejka do serwera
export async function put(kind, id, data, deleted = false) {
  data.id = id;
  const old = rows.get(kind + '|' + id), now = new Date();
  const t = old && Date.parse(old.updated_at) >= now.getTime() ? new Date(Date.parse(old.updated_at) + 1) : now;   // zawsze rośnie
  const r = { kind, id, data, updated_at: t.toISOString(), deleted_at: deleted ? t.toISOString() : null, dirty: 1 };
  rows.set(KEY(r), r);
  await save(r);
  status.pending = [...rows.values()].filter(x => x.dirty).length;
  clearTimeout(timer); timer = setTimeout(sync, 1500);
}
export const restore = (kind, id) => { const r = rows.get(kind + '|' + id); return put(kind, id, r.data, false); };

// ---------- logowanie Google przez Supabase (przepływ z tokenem w adresie) ----------
const jwt = t => JSON.parse(decodeURIComponent(escape(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))));
const mk = (at, rt, exp) => { const p = jwt(at); return { at, rt, exp: Date.now() + exp * 1000, user: p.sub, email: p.email }; };
export const user = () => session;
export async function initAuth() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('access_token')) {
    session = mk(h.get('access_token'), h.get('refresh_token'), +h.get('expires_in') || 3600);
    await meta.set('session', session);
    history.replaceState(null, '', location.pathname);
  } else session = (await meta.get('session')) || null;
  if (h.get('error_description')) { status.error = 'Logowanie: ' + h.get('error_description'); history.replaceState(null, '', location.pathname); }
  if (session && (await meta.get('owner')) && (await meta.get('owner')) !== session.user) await wipe();   // inne konto na tym urządzeniu
  if (session) await meta.set('owner', session.user);
}
export const login = (path = location.pathname) => { location.href = `${SB_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin + path)}`; };
export async function logout() {
  if (session) fetch(SB_URL + '/auth/v1/logout', { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + session.at } }).catch(() => {});
  await wipe();
  session = null; await meta.set('session', null); await meta.set('owner', null);
}
async function wipe() { rows.clear(); await req(store('items', 'readwrite').clear()); await meta.set('since', null); status.pending = 0; }
let refreshing;
async function fresh() {
  if (session.exp - Date.now() > 60000) return;
  refreshing = refreshing || (async () => {   // token odświeżania działa raz: jedno odświeżenie naraz
    const r = await fetch(`${SB_URL}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: session.rt }) });
    if (r.status === 400 || r.status === 401) { session = null; await meta.set('session', null); throw new Error('Sesja wygasła, zaloguj się ponownie (dane w telefonie zostają)'); }
    if (!r.ok) throw new Error('Odświeżenie sesji: ' + r.status);
    const j = await r.json(); session = mk(j.access_token, j.refresh_token, j.expires_in); await meta.set('session', session);
  })().finally(() => { refreshing = null; });
  return refreshing;
}
async function api(method, path, body, prefer) {
  const r = await fetch(SB_URL + path, { method, headers: { apikey: SB_KEY, Authorization: 'Bearer ' + session.at, 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.status === 204 || r.headers.get('content-length') === '0' ? null : r.json();
}

// ---------- synchronizacja: wyślij zmienione, pobierz nowsze od ostatniego razu ----------
export async function sync() {
  if (!SB_URL || !session || syncing || !navigator.onLine) return;
  syncing = true; let changed = false;
  try {
    await fresh();
    const dirty = [...rows.values()].filter(r => r.dirty);
    for (let i = 0; i < dirty.length; i += 200) {
      const part = dirty.slice(i, i + 200);
      await api('POST', '/rest/v1/items?on_conflict=user_id,kind,id', part.map(({ kind, id, data, updated_at, deleted_at }) => ({ user_id: session.user, kind, id, data, updated_at, deleted_at })), 'resolution=merge-duplicates,return=minimal');
      for (const r of part) { const cur = rows.get(KEY(r)); if (cur && cur.updated_at === r.updated_at) { cur.dirty = 0; await save(cur); } }
    }
    let since = await meta.get('since'), first = true;
    for (;;) {
      // ponytail: zakładka 60 s na wiersze zapisane równolegle; pętla zakłada < 500 wierszy z tym samym synced_at
      const from = since ? new Date(Date.parse(since) - (first ? 60000 : 0)).toISOString() : '1970-01-01T00:00:00Z';
      const got = await api('GET', `/rest/v1/items?select=kind,id,data,updated_at,deleted_at,synced_at&synced_at=gt.${encodeURIComponent(from)}&order=synced_at.asc&limit=500`);
      for (const r of got) {   // serwer zwraca „+00:00”, telefon „Z”: porównujemy liczby, nie napisy
        const cur = rows.get(KEY(r)), ts = Date.parse(r.updated_at), tc = cur ? Date.parse(cur.updated_at) : -1;
        const iso = v => v ? new Date(Date.parse(v)).toISOString() : null;
        if (!cur || ts > tc || (ts === tc && !cur.dirty)) {
          if (!cur || ts !== tc || iso(cur.deleted_at) !== iso(r.deleted_at)) changed = true;
          const x = { kind: r.kind, id: r.id, data: r.data, updated_at: iso(r.updated_at), deleted_at: iso(r.deleted_at), dirty: 0 };
          rows.set(KEY(x), x); await save(x);
        }
        since = r.synced_at;
      }
      first = false;
      if (got.length < 500) break;
    }
    if (since) await meta.set('since', since);
    status.last = Date.now(); status.error = null;
  } catch (e) { status.error = e.message; }
  finally { syncing = false; status.pending = [...rows.values()].filter(x => x.dirty).length; onChange(changed); }
}
addEventListener('online', () => sync());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
setInterval(() => sync(), 60000);
