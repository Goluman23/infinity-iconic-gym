import { SPECIAL_HOURS, offerAt, DAY_ZERO } from '../calendar.js';
// Claude classifies the messages the fast rules didn't catch.
// It only LABELS the message and pulls out details; customers see approved
// templates. Claude writes words only for a general question, and compose()
// still blocks any price in them. Any failure → intent "unclear" (helpful menu).
const BASE = `You classify messages sent to the Instagram/WhatsApp inbox of Infinity Gym by EQ Iconic (Sector 86, Faridabad, India). People write in English, Hindi or Hinglish, often with typos.

Facts (use ONLY these for replies):
- Address: 2nd Floor, Plot 4P, Main Bypass Road, above Mittal Foam House, near Amolik Chowk, Sector 86, Faridabad.
- Hours: Mon–Sat 5 AM–11 PM, Sunday 12–9 PM.
- Special days: ${SPECIAL_HOURS.map(x => x.en).join('; ')}.
- 10,000 sq ft; strength, cardio, functional zone, rooftop CrossFit box, HYROX training.
- 50+ group classes a month: Zumba, yoga, functional; ladies-only batches with female trainers.
- Personal training, diet guidance, in-house physiotherapy, body-composition scans.
- Steam, showers, lockers, changing rooms, fully air-conditioned, valet parking.
- First session is free. Couple and family passes exist.
- Exact prices are NEVER given in chat.

Dec 2026 – Jan 2027 campaign facts (use when asked):
- Infinity is getting a major upgrade (equipment, interiors, studio classes, training). Upgrade dates or whether the gym closes on any day are NOT known here: say the team will confirm the schedule.
- Infinity Accountability Promise: if Infinity does not deliver a service it promised, the member gets a pro-rata refund for the unused period, subject to the membership terms. For details or a claim, the desk explains.
- 2027 Blueprint = body-composition scan + personalised diet plan + PT sessions on select plans. New members can start any day till 15 Jan.
__DATED__- Day Zero: ${DAY_ZERO.dateLabel}, ${DAY_ZERO.time}: early group workout, free body-composition scan for everyone, friends welcome. Joining between 1 and 3 Jan adds a joining bonus (${DAY_ZERO.bonus.en}).
- Quit-Proof (4–10 Jan): train 16 times in the first 30 days and get 1 month free.

Return ONLY a JSON object, no other text:
{"intent": one of "visit_plan","callback","frustrated","price","offer","location","timings","classes","facilities","renewal","referral","member_service","complaint","human","greeting","thanks","other_question","unclear","optout",
 "lang": "en" or "hinglish",
 "when": short English phrase for WHEN they plan to visit (e.g. "tomorrow evening", "Saturday at 7 AM") or "",
 "hours_conflict": true if that time is outside opening hours, else false,
 "reply": ONLY for "other_question": a warm reply of at most 280 characters in the same language style as the message, using only the facts above, never any price or number of rupees; otherwise ""}

Intent guide:
- visit_plan: they say when they will come / drop in / visit ("kal shaam ko aata hu", "will come after office", "Sunday ko aayenge").
- callback: they want us to call them, or ask for a number to call.
- renewal: existing member wants to renew or extend their membership ("renew karna hai", "my plan is ending").
- referral: member wants to refer or bring a friend, or asks about the referral reward.
- member_service: existing member — freeze, pause, refund, cancel, attendance, trainer change.
- complaint: unhappy about service, staff, cleanliness, billing, equipment.
- human: wants a real person.
- frustrated: annoyed with our replies ("same reply again", "you're not answering", "irrelevant", "is this a bot").
- optout: wants no more messages/offers (stop, unsubscribe, not interested).
- unclear: emoji only, gibberish, or not about the gym.`;
// Today's date lets Claude judge "tomorrow" / "Sunday" against the special days.
// The live campaign (from the calendar) so general questions like "what is the 2027 Blueprint?" get a correct answer.
const liveFact = now => { const o = offerAt(now, 'en'); return o ? `\n\nRunning now (till ${o.endLabel}): ${o.text}.${/Blueprint/.test(o.text) ? ' The 2027 Blueprint = body-composition scan + personalised diet plan + PT sessions on select plans.' : ''} Never add prices to this.` : ''; };
// Offers that end: only mention them while they run, so the AI never offers something that has closed.
const DATED = [
  { end: '2027-01-01', en: '- Join Together (till 1 Jan): join with a spouse, sibling, parent or friend; both get the 2027 Blueprint and a joint PT session every month.' },
  { end: '2027-01-01', en: '- Gift Pass (till 1 Jan): gift a 2027 membership; the team sends a payment link; the receiver gets a personal message and starts any day from 1 Jan.' },
  { end: '2026-12-31', en: '- Members: renew on the 18-month plan before 31 Dec for 1 extra month free.' },
  { end: '2027-01-10', en: '- Members: refer a friend who joins before 10 Jan for 1 extra month.' },
];
const istDay = now => new Date(new Date(now).getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
const datedFacts = now => DATED.filter(x => istDay(now) <= x.end).map(x => x.en + '\n').join('');
const systemFor = now => `${BASE.replace('__DATED__', datedFacts(now))}${liveFact(now)}\n\nToday is ${new Date(now).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} (India time).`;

export const INTENTS = ['visit_plan', 'callback', 'frustrated', 'price', 'offer', 'location', 'timings', 'classes', 'facilities',
  'renewal', 'referral', 'member_service', 'complaint', 'human', 'greeting', 'thanks', 'other_question', 'unclear', 'optout'];

export function parseAnswer(body) {
  let ai = {};
  try {
    const text = (body?.content || []).map(c => c.text || '').join('');
    ai = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  } catch { ai = {}; }
  const ok = INTENTS.includes(ai.intent);
  return {
    intent: ok ? ai.intent : 'unclear',
    source: ok ? 'ai' : 'ai-failed',
    lang: ai.lang === 'hinglish' || ai.lang === 'en' ? ai.lang : '',
    when: typeof ai.when === 'string' ? ai.when.slice(0, 60) : '',
    hoursConflict: ai.hours_conflict === true,
    aiReply: typeof ai.reply === 'string' ? ai.reply.slice(0, 400) : '',
  };
}

let fetchImpl = (...a) => fetch(...a);
export function setAiFetch(fn) { fetchImpl = fn; }

export async function classify(message, {
  apiKey = (process.env.ANTHROPIC_API_KEY || '').trim(),
  model = (process.env.CONCIERGE_MODEL || 'claude-haiku-5-5').trim(),
  timeoutMs = Number(process.env.CONCIERGE_AI_TIMEOUT_MS || 6000),
  now = new Date(),
} = {}) {
  // Skip Claude when the key is missing or clearly not a real key (placeholder, stray "…", spaces).
  if (!/^sk-ant-[\x21-\x7e]{30,}$/.test(apiKey)) return { ...parseAnswer(null), source: 'ai-off' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetchImpl('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: ctrl.signal,
      headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: 600, system: systemFor(now),
        messages: [{ role: 'user', content: `Message: """${String(message).slice(0, 1000)}"""` }] }),
    });
    if (!r.ok) {
      const err = await r.text().catch(() => '');
      console.log('[concierge] AI status', r.status, model, err.slice(0, 300));
      return parseAnswer(null);
    }
    const body = await r.json();
    const out = parseAnswer(body);
    if (out.source === 'ai-failed') console.log('[concierge] AI unparsed', body?.stop_reason, JSON.stringify(body?.content || []).slice(0, 400));
    else console.log('[concierge] AI ok', out.intent, out.lang);
    return out;
  } catch (e) {
    console.log('[concierge] AI failed', e.name === 'AbortError' ? 'timeout' : e.message);
    return parseAnswer(null);
  } finally { clearTimeout(timer); }
}
