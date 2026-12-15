// The true latest WhatsApp message per phone, written by /api/es/webhook and read by /api/es/concierge.
// Why: when someone taps a template button (e.g. "Renew now"), EasySocial calls the concierge with the
// chat's previous text (seen 15 Dec: "Weekend"), while its webhook carries the real tap a moment earlier.
// Vercel Runtime Cache is shared by functions in the region; entries live 2 minutes.
import { getCache } from '@vercel/functions';
import { normalizePhone } from './rules.js';

const TTL = 120, FRESH_MS = 45_000;
const cache = () => { try { return getCache({ namespace: 'lastmsg' }); } catch { return null; } };

export async function rememberMessage(phone, text, at = Date.now()) {
  const p = normalizePhone(phone), c = cache();
  if (!p || !text || !c) return;
  try { await c.set(p, { text: String(text).slice(0, 1000), at }, { ttl: TTL }); } catch (e) { console.log('[lastmsg] set failed', e.message); }
}

export async function freshMessage(phone, now = Date.now()) {
  const p = normalizePhone(phone), c = cache();
  if (!p || !c) return null;
  try { const v = await c.get(p); return v && v.text && now - v.at < FRESH_MS ? v : null; } catch (e) { console.log('[lastmsg] get failed', e.message); return null; }
}
