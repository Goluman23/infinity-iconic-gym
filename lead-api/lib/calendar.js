// Infinity campaign calendar — the ONE place for season windows, offer text and festival dates.
// Everything else (concierge replies, follow-up copy, the sheet engine, the older brain) reads from here.
// Dates are IST, inclusive. Edit this file when a date or offer changes, then run the tests and
// `node apps-script/build-followup-gs.mjs` so the sheet gets the same calendar.
// No imports: this file is also pasted into the Apps Script engine.

// Per-month equivalent of the 14 Dec 2026 price list (3 months ₹12,000 · 6 months ₹18,000 · 12 months ₹24,000, + 5% GST).
// Used when no priced offer is live. Was ₹1,000–1,300 (1 Nov 2026).
export const PRICE_RANGE = { en: '₹2,000–4,000 a month (+ 5% GST)', hinglish: '₹2,000–4,000 mahina (+ 5% GST)' };

// Festival days (2026–27, Drik Panchang, New Delhi). Used for greetings and holiday-hours answers.
const PRERENO_NAME = { en: 'Pre-Renovation Offer', hinglish: 'Pre-Renovation Offer' };
const PRERENO_OFFER = { en: 'Pre-Renovation Offer: 18 months for ₹22,222 or 9 months for ₹14,444',
  hinglish: 'Pre-Renovation Offer: 18 mahine sirf ₹22,222 ya 9 mahine ₹14,444',
  short: { en: '18 months for ₹22,222 or 9 months for ₹14,444', hinglish: '18 mahine ₹22,222 ya 9 mahine ₹14,444' } };

// Day Zero (1 Jan 2027) — one place for the event details the bot and the AI use.
// TODO(client): confirm time and bonus before 29 Dec (the C1/C2/C4 sends use the same values).
export const DAY_ZERO = { dateLabel: '1 January', time: '7:00 AM',
  bonus: { en: 'an extra PT session', hinglish: 'ek extra PT session' } };

export const FESTIVALS = [
  { key: 'dhanteras', date: '2026-11-06', name: 'Dhanteras' },
  { key: 'diwali', date: '2026-11-08', name: 'Diwali' },
  { key: 'govardhan', date: '2026-11-10', name: 'Govardhan Puja' },
  { key: 'bhaidooj', date: '2026-11-11', name: 'Bhai Dooj' },
  { key: 'chhath', date: '2026-11-15', name: 'Chhath Puja' },
  { key: 'xmas', date: '2026-12-25', name: 'Christmas' },
  { key: 'newyear', date: '2027-01-01', name: 'New Year' },
];

// Campaign windows. Latest-starting window wins when two overlap. `offer` null = no dated offer line.
export const CAMPAIGNS = [
  { key: 'diwali', start: '2026-10-01', end: '2026-11-10', endLabel: '10 Nov', emoji: '🪔',
    // One festive offer (merged 1 Nov with the gym's own infinity_festive_offer_2026 template). Extended to 10 Nov on 9 Nov 2026 (client).
    offer: { en: 'Diwali special: up to 60% off on membership, 2 months extra on select plans, GST included, plus a free Infinity Fashion Show pass on eligible memberships',
             hinglish: 'Diwali special: membership par 60% tak off, select plans par 2 mahine extra, GST included, aur eligible memberships par Infinity Fashion Show ka free pass' } },
  // Infinity Detox Offer (client's own offer and poster, 11 Nov 2026; replaces the earlier Detox kit idea). Limited to the first 30 memberships.
  // Ended early on 25 Nov 2026 (client): replaced by the Pre-Renovation Offer from 26 Nov.
  { key: 'detox', start: '2026-11-11', end: '2026-11-25', endLabel: '25 Nov', emoji: '🏆',
    offer: { en: 'Infinity Detox Offer: Yearly membership gets 2 months extra + 1 month FREE for a friend or family member; 6-month membership gets 2 months extra + 15 days FREE for a friend or family member. Limited to the first 30 memberships',
             hinglish: 'Infinity Detox Offer: Yearly membership par 2 mahine extra + ek dost ya family member ke liye 1 mahina FREE; 6 mahine ki membership par 2 mahine extra + ek dost ya family member ke liye 15 din FREE. Sirf pehli 30 memberships ke liye',
             short: { en: '2 months extra + a FREE month for a friend or family member on yearly plans', hinglish: 'yearly plan par 2 mahine extra + dost ya family ke liye 1 mahina FREE' } } },
  // Pre-Renovation Offer (client's posters, 26 Nov 2026). The client approved quoting these exact prices in every channel.
  // Client: said "till 30 Nov" first, then extended (26 Nov) till 10 Dec and finally (4 Dec) till 15 Dec. Two windows: the first says 30 Nov,
  // from 1 Dec the same offer says 15 Dec. To change the dates, edit end + endLabel on these two lines.
  { key: 'prereno', start: '2026-11-26', end: '2026-11-30', endLabel: '30 Nov', emoji: '🔥', pricesQuoted: true, name: PRERENO_NAME, offer: PRERENO_OFFER },
  { key: 'prereno_ext', start: '2026-12-01', end: '2026-12-13', endLabel: '13 Dec', emoji: '🔥', pricesQuoted: true, name: PRERENO_NAME, offer: PRERENO_OFFER,
    bullets: { en: ['✅ 18 months: ₹22,222', '✅ 9 months: ₹14,444'], hinglish: ['✅ 18 mahine: ₹22,222', '✅ 9 mahine: ₹14,444'] } },
  // wedding window (11–15 Dec) dropped: the Pre-Renovation Offer runs to 15 Dec.
  // ── Dec 2026 – Jan 2027 campaign (decided 14 Dec 2026; Batch A templates confirmed by the client) ──
  // Phase 2 · New Year Special (client brief 14 Dec 2026): published prices before Infinity's big upgrade, the 2027 Blueprint,
  // start any day till 15 Jan, backed by the Accountability Promise. Prices ARE quoted (they are in the ads). Key stays reserve2027.
  { key: 'reserve2027', start: '2026-12-14', end: '2026-12-31', endLabel: '31 Dec', emoji: '✨', pricesQuoted: true, name: { en: 'New Year Special', hinglish: 'New Year Special' },
    bullets: { en: ['✅ 3 months ₹12,000 · 6 months ₹18,000 · 12 months ₹24,000 (+ 5% GST)', '✅ Start any day till 15 Jan', '✅ 2027 Blueprint: body-composition scan, diet plan, PT sessions on select plans', '🛡️ Accountability Promise: pro-rata refund if we don’t deliver a promised service (T&C apply)'],
               hinglish: ['✅ 3 mahine ₹12,000 · 6 mahine ₹18,000 · 12 mahine ₹24,000 (+ 5% GST)', '✅ 15 Jan tak kabhi bhi start karein', '✅ 2027 Blueprint: body-composition scan, diet plan, select plans par PT sessions', '🛡️ Accountability Promise: promise ki service na milne par pro-rata refund (T&C)'] },
    offer: { en: 'New Year Special, before Infinity’s big upgrade: 3 months ₹12,000 · 6 months ₹18,000 · 12 months ₹24,000 (+ 5% GST). Join in December, start any day till 15 Jan, and get the 2027 Blueprint (body-composition scan, personalised diet plan, PT sessions on select plans). Backed by the Infinity Accountability Promise: if we don’t deliver a service we promise, you get a pro-rata refund (subject to terms)',
             hinglish: 'New Year Special, Infinity ke bade upgrade se pehle: 3 mahine ₹12,000 · 6 mahine ₹18,000 · 12 mahine ₹24,000 (+ 5% GST). December mein join karein, 15 Jan tak kabhi bhi start karein, aur paayein 2027 Blueprint (body-composition scan, personalised diet plan, select plans par PT sessions). Saath mein Infinity Accountability Promise: agar hum promise ki hui service deliver na karein, toh pro-rata refund (terms ke hisaab se)',
             short: { en: '12 months ₹24,000 + GST, start any day till 15 Jan + the 2027 Blueprint', hinglish: '12 mahine ₹24,000 + GST, 15 Jan tak kabhi bhi start + 2027 Blueprint' } } },
  // Phase 3 · Day Zero (1–3 Jan). TODO(client): confirm the Day Zero joining bonus wording before 29 Dec.
  { key: 'dayzero', start: '2027-01-01', end: '2027-01-03', endLabel: '3 Jan', emoji: '🎆', name: { en: 'Day Zero joining bonus', hinglish: 'Day Zero joining bonus' },
    bullets: { en: ['✅ Join between 1 and 3 Jan', '✅ The 2027 Blueprint', '✅ Day Zero joining bonus: an extra PT session'], hinglish: ['✅ 1 se 3 Jan ke beech join karein', '✅ 2027 Blueprint', '✅ Day Zero joining bonus: ek extra PT session'] },
    summary: { en: 'join by 3 Jan and get the 2027 Blueprint plus an extra PT session', hinglish: '3 Jan tak join karein aur paayein 2027 Blueprint ke saath ek extra PT session' },
    offer: { en: 'Day Zero: join between 1 and 3 Jan and get the 2027 Blueprint plus a Day Zero joining bonus (an extra PT session)',
             hinglish: 'Day Zero: 1 se 3 Jan ke beech join karein aur paayein 2027 Blueprint ke saath Day Zero joining bonus (ek extra PT session)' } },
  // Phase 4 · Quit-Proof (4–10 Jan): attendance reward, counted from gym-software check-ins.
  { key: 'quitproof', start: '2027-01-04', end: '2027-01-10', endLabel: '10 Jan', emoji: '🏆', name: { en: 'Quit-Proof promise', hinglish: 'Quit-Proof promise' },
    bullets: { en: ['✅ Train 16 times in your first 30 days → 1 month free', '✅ The 2027 Blueprint', '🛡️ Accountability Promise: pro-rata refund if we don’t deliver a promised service (T&C apply)'], hinglish: ['✅ Pehle 30 din mein 16 baar train karein → 1 mahina free', '✅ 2027 Blueprint', '🛡️ Accountability Promise: promise ki service na milne par pro-rata refund (T&C)'] },
    summary: { en: 'train 16 times in your first 30 days and get 1 month free, plus the 2027 Blueprint', hinglish: 'pehle 30 din mein 16 baar train karein aur 1 mahina free paayein, saath mein 2027 Blueprint' },
    offer: { en: 'The Quit-Proof promise: train 16 times in your first 30 days and get 1 month free, plus the 2027 Blueprint and the Infinity Accountability Promise (a pro-rata refund if we don’t deliver a promised service, subject to terms)',
             hinglish: 'Quit-Proof promise: pehle 30 din mein 16 baar train karein aur 1 mahina free paayein, saath mein 2027 Blueprint aur Infinity Accountability Promise (promise ki service na milne par pro-rata refund, terms ke hisaab se)' } },
  { key: 'newyear', start: '2027-01-11', end: '2027-01-31', endLabel: '31 Jan', emoji: '🎆', offer: null },
  { key: 'valentine', start: '2027-02-01', end: '2027-02-14', endLabel: '14 Feb', emoji: '💞', offer: null },
];

// Opening hours. Normal: Mon–Sat 05:00–23:00, Sun 12:00–21:00. Special days override them.
export const NORMAL_HOURS = { en: 'Mon–Sat 5 AM–11 PM · Sun 12–9 PM', hinglish: 'Mon–Sat subah 5 – raat 11 · Sunday 12 – 9' };
export const SPECIAL_HOURS = [
  { date: '2026-11-07', open: 5, close: 13, en: 'Sat 7 Nov: 5 AM – 1 PM', hinglish: 'Shanivaar 7 Nov: subah 5 – dopahar 1' },
  { date: '2026-11-08', closed: true, en: 'Sun 8 Nov (Diwali): closed', hinglish: 'Ravivaar 8 Nov (Diwali): band' },
];

export function istYmd(date = new Date()) {
  const t = new Date(new Date(date).getTime() + 330 * 60000);
  return t.toISOString().slice(0, 10);
}

export function campaignAt(now = new Date()) {
  const ymd = istYmd(now);
  let hit = null;
  for (const c of CAMPAIGNS) if (ymd >= c.start && ymd <= c.end) hit = c;
  return hit;
}

// The offer running right now (only a verified, dated one), or null.
export function offerAt(now = new Date(), lang = 'en') {
  const c = campaignAt(now);
  if (!c || !c.offer) return null;
  const H = lang === 'hinglish';
  return { key: c.key, emoji: c.emoji, endLabel: c.endLabel, ends: `${c.end}T23:59:59+05:30`,
    name: c.name ? c.name[H ? 'hinglish' : 'en'] : (c.key === 'detox' ? 'Infinity Detox Offer' : 'offer'), pricesQuoted: !!c.pricesQuoted,
    text: c.offer[H ? 'hinglish' : 'en'],
    bullets: c.bullets ? c.bullets[H ? 'hinglish' : 'en'] : null,
    summary: c.summary ? c.summary[H ? 'hinglish' : 'en'] : '',
    line: H ? `${c.emoji} ${c.offer.hinglish}, sirf ${c.endLabel} tak.` : `${c.emoji} ${c.offer.en}, only till ${c.endLabel}.` };
}

// Offers for existing members (renewal, referral). Same IST inclusive dates. Used by the concierge
// renewal / referral replies; never shown to non-members as an acquisition offer.
export const MEMBER_OFFERS = [
  { key: 'renew18', start: '2026-12-15', end: '2026-12-31', endLabel: '31 Dec',
    price: '₹33,000', // 18-month renewal price (client, 15 Dec)
    en: 'Renew on the 18-month plan before 31 Dec and get 1 extra month free',
    hinglish: '31 Dec se pehle 18-month plan par renew karein aur 1 extra mahina free paayein' },
  { key: 'referral2027', start: '2026-12-15', end: '2027-01-10', endLabel: '10 Jan',
    en: 'When someone you refer joins before 10 Jan, you get 1 extra month on your membership',
    hinglish: 'Aapke refer kiye dost 10 Jan se pehle join karein, toh aapki membership mein 1 extra mahina judega' },
];
export function memberOfferAt(kind, now = new Date(), lang = 'en') {
  const ymd = istYmd(now), o = MEMBER_OFFERS.find(x => x.key === kind && ymd >= x.start && ymd <= x.end);
  return o ? { key: o.key, endLabel: o.endLabel, price: o.price || '', text: o[lang === 'hinglish' ? 'hinglish' : 'en'] } : null;
}

export function festivalOn(now = new Date()) {
  const ymd = istYmd(now);
  return FESTIVALS.find(f => f.date === ymd) || null;
}

// Is the gym open at this moment (IST)? Special days first, then normal hours.
export function isOpenAt(date) {
  const ymd = istYmd(date);
  const t = new Date(new Date(date).getTime() + 330 * 60000);
  const h = t.getUTCHours() + t.getUTCMinutes() / 60, dow = t.getUTCDay();
  const sp = SPECIAL_HOURS.find(x => x.date === ymd);
  if (sp) return !sp.closed && h >= sp.open && h < sp.close;
  return dow === 0 ? h >= 12 && h < 21 : h >= 5 && h < 23;
}
export function isClosedDay(date) { const sp = SPECIAL_HOURS.find(x => x.date === istYmd(date)); return !!(sp && sp.closed); }
export function isSpecialDay(date) { return SPECIAL_HOURS.some(x => x.date === istYmd(date)); }

// "🪔 Diwali hours: Sat 7 Nov: 5 AM – 1 PM · Sun 8 Nov (Diwali): closed" while a special day is within the next 7 days.
export function holidayNotice(now = new Date(), lang = 'en') {
  const today = istYmd(now), soon = istYmd(new Date(new Date(now).getTime() + 7 * 864e5));
  const up = SPECIAL_HOURS.filter(x => x.date >= today && x.date <= soon);
  if (!up.length) return '';
  const H = lang === 'hinglish';
  return (H ? '🪔 Tyohaar timings: ' : '🪔 Festival hours: ') + up.map(x => x[H ? 'hinglish' : 'en']).join(' · ');
}
