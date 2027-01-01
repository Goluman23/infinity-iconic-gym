// Short-term memory per chat, so the bot doesn't repeat the same block and notices when
// someone asks the same thing again. Kept 24 h in Vercel Runtime Cache (best effort: if the
// cache is unavailable the bot simply behaves as before). Tests swap in a Map.
import { getCache } from '@vercel/functions';

const TTL = 24 * 3600, WINDOW_MS = 24 * 3600 * 1000, MAX_TURNS = 20;
let override = null;
export function setMemoryStore(s) { override = s; }

const store = () => {
  if (override) return override;
  if (!process.env.VERCEL) return null; // local runs and tests: no memory unless a store is set
  try { return getCache({ namespace: 'chatmem' }); } catch { return null; }
};

// WhatsApp: last 10 digits of the phone. Instagram: EasySocial's lead id, else the name.
export function memKey(b = {}) {
  const phone = String(b.phone || '').replace(/\D/g, '').slice(-10);
  const id = phone || String(b.leadId || '').trim() || String(b.name || '').trim().toLowerCase();
  return id ? `${b.platform || 'whatsapp'}:${id}` : '';
}

export async function recall(key) {
  const s = store();
  if (!key || !s) return { turns: [] };
  try { const v = await s.get(key); return v && Array.isArray(v.turns) ? v : { turns: [] }; }
  catch (e) { console.log('[chatmem] get failed', e.message); return { turns: [] }; }
}

export async function remember(key, mem) {
  const s = store();
  if (!key || !s) return;
  try { await s.set(key, { turns: (mem.turns || []).slice(-MAX_TURNS) }, { ttl: TTL }); }
  catch (e) { console.log('[chatmem] set failed', e.message); }
}

// What compose() needs: how often each intent came up in the last 24 h, and whether the
// live offer block was already shown in this chat.
const OFFER_SHOWN = ['greeting', 'offer', 'price', 'offer_again', 'price_again'];
export function summarize(mem, now = new Date()) {
  const t = new Date(now).getTime();
  const recent = (mem.turns || []).filter(x => t - x.at < WINDOW_MS);
  const count = {};
  for (const x of recent) { const k = x.asked || x.i; count[k] = (count[k] || 0) + 1; }
  const lastLang = [...recent].reverse().find(x => x.lang)?.lang || '';
  return { lastLang, count, offerShown: recent.some(x => OFFER_SHOWN.includes(x.i)), turns: recent.length, last: recent.length ? recent[recent.length - 1] : null };
}

// A Map with the cache's get/set shape, for tests and local runs.
export function mapStore() {
  const m = new Map();
  return { get: async k => m.get(k), set: async (k, v) => { m.set(k, v); }, _m: m };
}
