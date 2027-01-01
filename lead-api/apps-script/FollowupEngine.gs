/**
 * Infinity follow-up engine — GENERATED from lead-api/lib (calendar.js, concierge/rules.js, followup/copy.js,
 * followup/engine.js). Do not edit here; edit those files and run: node apps-script/build-followup-gs.mjs
 */
const FU = (() => {
const structuredClone = o => JSON.parse(JSON.stringify(o));
// Infinity campaign calendar — the ONE place for season windows, offer text and festival dates.
// Everything else (concierge replies, follow-up copy, the sheet engine, the older brain) reads from here.
// Dates are IST, inclusive. Edit this file when a date or offer changes, then run the tests and
// `node apps-script/build-followup-gs.mjs` so the sheet gets the same calendar.
// No imports: this file is also pasted into the Apps Script engine.

// Per-month equivalent of the 14 Dec 2026 price list (3 months ₹12,000 · 6 months ₹18,000 · 12 months ₹24,000, + 5% GST).
// Used when no priced offer is live. Was ₹1,000–1,300 (1 Nov 2026).
const PRICE_RANGE = { en: '₹2,000–4,000 a month (+ 5% GST)', hinglish: '₹2,000–4,000 mahina (+ 5% GST)' };

// Festival days (2026–27, Drik Panchang, New Delhi). Used for greetings and holiday-hours answers.
const PRERENO_NAME = { en: 'Pre-Renovation Offer', hinglish: 'Pre-Renovation Offer' };
const PRERENO_OFFER = { en: 'Pre-Renovation Offer: 18 months for ₹22,222 or 9 months for ₹14,444',
  hinglish: 'Pre-Renovation Offer: 18 mahine sirf ₹22,222 ya 9 mahine ₹14,444',
  short: { en: '18 months for ₹22,222 or 9 months for ₹14,444', hinglish: '18 mahine ₹22,222 ya 9 mahine ₹14,444' } };

// Day Zero (1 Jan 2027) — one place for the event details the bot and the AI use.
// TODO(client): confirm time and bonus before 29 Dec (the C1/C2/C4 sends use the same values).
const DAY_ZERO = { dateLabel: '1 January', time: '7:00 AM',
  bonus: { en: 'an extra PT session', hinglish: 'ek extra PT session' } };

const FESTIVALS = [
  { key: 'dhanteras', date: '2026-11-06', name: 'Dhanteras' },
  { key: 'diwali', date: '2026-11-08', name: 'Diwali' },
  { key: 'govardhan', date: '2026-11-10', name: 'Govardhan Puja' },
  { key: 'bhaidooj', date: '2026-11-11', name: 'Bhai Dooj' },
  { key: 'chhath', date: '2026-11-15', name: 'Chhath Puja' },
  { key: 'xmas', date: '2026-12-25', name: 'Christmas' },
  { key: 'newyear', date: '2027-01-01', name: 'New Year' },
];

// Campaign windows. Latest-starting window wins when two overlap. `offer` null = no dated offer line.
const CAMPAIGNS = [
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
const NORMAL_HOURS = { en: 'Mon–Sat 5 AM–11 PM · Sun 12–9 PM', hinglish: 'Mon–Sat subah 5 – raat 11 · Sunday 12 – 9' };
const SPECIAL_HOURS = [
  { date: '2026-11-07', open: 5, close: 13, en: 'Sat 7 Nov: 5 AM – 1 PM', hinglish: 'Shanivaar 7 Nov: subah 5 – dopahar 1' },
  { date: '2026-11-08', closed: true, en: 'Sun 8 Nov (Diwali): closed', hinglish: 'Ravivaar 8 Nov (Diwali): band' },
];

function istYmd(date = new Date()) {
  const t = new Date(new Date(date).getTime() + 330 * 60000);
  return t.toISOString().slice(0, 10);
}

function campaignAt(now = new Date()) {
  const ymd = istYmd(now);
  let hit = null;
  for (const c of CAMPAIGNS) if (ymd >= c.start && ymd <= c.end) hit = c;
  return hit;
}

// The offer running right now (only a verified, dated one), or null.
function offerAt(now = new Date(), lang = 'en') {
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
const MEMBER_OFFERS = [
  { key: 'renew18', start: '2026-12-15', end: '2026-12-31', endLabel: '31 Dec',
    price: '₹33,000', // 18-month renewal price (client, 15 Dec)
    en: 'Renew on the 18-month plan before 31 Dec and get 1 extra month free',
    hinglish: '31 Dec se pehle 18-month plan par renew karein aur 1 extra mahina free paayein' },
  { key: 'referral2027', start: '2026-12-15', end: '2027-01-10', endLabel: '10 Jan',
    en: 'When someone you refer joins before 10 Jan, you get 1 extra month on your membership',
    hinglish: 'Aapke refer kiye dost 10 Jan se pehle join karein, toh aapki membership mein 1 extra mahina judega' },
];
function memberOfferAt(kind, now = new Date(), lang = 'en') {
  const ymd = istYmd(now), o = MEMBER_OFFERS.find(x => x.key === kind && ymd >= x.start && ymd <= x.end);
  return o ? { key: o.key, endLabel: o.endLabel, price: o.price || '', text: o[lang === 'hinglish' ? 'hinglish' : 'en'] } : null;
}

function festivalOn(now = new Date()) {
  const ymd = istYmd(now);
  return FESTIVALS.find(f => f.date === ymd) || null;
}

// Is the gym open at this moment (IST)? Special days first, then normal hours.
function isOpenAt(date) {
  const ymd = istYmd(date);
  const t = new Date(new Date(date).getTime() + 330 * 60000);
  const h = t.getUTCHours() + t.getUTCMinutes() / 60, dow = t.getUTCDay();
  const sp = SPECIAL_HOURS.find(x => x.date === ymd);
  if (sp) return !sp.closed && h >= sp.open && h < sp.close;
  return dow === 0 ? h >= 12 && h < 21 : h >= 5 && h < 23;
}
function isClosedDay(date) { const sp = SPECIAL_HOURS.find(x => x.date === istYmd(date)); return !!(sp && sp.closed); }
function isSpecialDay(date) { return SPECIAL_HOURS.some(x => x.date === istYmd(date)); }

// "🪔 Diwali hours: Sat 7 Nov: 5 AM – 1 PM · Sun 8 Nov (Diwali): closed" while a special day is within the next 7 days.
function holidayNotice(now = new Date(), lang = 'en') {
  const today = istYmd(now), soon = istYmd(new Date(new Date(now).getTime() + 7 * 864e5));
  const up = SPECIAL_HOURS.filter(x => x.date >= today && x.date <= soon);
  if (!up.length) return '';
  const H = lang === 'hinglish';
  return (H ? '🪔 Tyohaar timings: ' : '🪔 Festival hours: ') + up.map(x => x[H ? 'hinglish' : 'en']).join(' · ');
}

// Fast rules: catch the messages that matter most without calling the AI
// (instant, free, and the wording is always the approved one).
// If nothing matches, intent is '' and the AI classifies the message.
function fastRules(message) {
  const m = (message || '').toLowerCase().replace(/\s+/g, ' ').trim();

  const HINGLISH = /\b(hai|hain|hu|hoon|kya|kal|aaj|subah|shaam|sham|raat|karo|karna|karu|mein|nahi|kitna|kitne|ji|bhai|aap|aapka|batao|chahiye|kaise|kab|wala|aaunga|aaungi|aayenge|aa raha|aa rahi|bhejo|bhejna|bhejiye)\b/;
  const lang = /[ऀ-ॿ]/.test(m) ? 'hinglish' : HINGLISH.test(m) ? 'hinglish' : 'en';

  // When are they coming? Builds a short English phrase like "tomorrow evening at 6 PM".
  function when(text) {
    const day =
      /\b(today|aaj)\b/.test(text) ? 'today' :
      /\b(tomorrow|kal)\b/.test(text) ? 'tomorrow' :
      /\b(tonight)\b/.test(text) ? 'tonight' :
      (text.match(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend)\b/) || [])[1] || '';
    const part =
      /\b(morning|subah|savere)\b/.test(text) ? 'morning' :
      /\b(afternoon|dopahar|dophar)\b/.test(text) ? 'afternoon' :
      /\b(evening|shaam|sham)\b/.test(text) ? 'evening' :
      /\b(night|raat)\b/.test(text) && day !== 'tonight' ? 'night' : '';
    const t = text.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|baje)?\b/);
    let hour = null, at = '';
    if (t && (t[3] || /baje|at|around|by|ko/.test(text))) {
      hour = Number(t[1]);
      const min = t[2] ? ':' + t[2] : '';
      let ap = t[3] === 'am' || t[3] === 'pm' ? t[3] : '';
      if (!ap && part) ap = part === 'morning' ? 'am' : 'pm';
      if (!ap) { // "6 baje" with no morning/evening — don't guess AM or PM
        at = hour >= 1 && hour <= 12 ? `${hour}${min}` : '';
        hour = null;
      } else if (hour >= 1 && hour <= 12) {
        at = `${hour}${min} ${ap.toUpperCase()}`;
        hour = ap === 'pm' && hour !== 12 ? hour + 12 : ap === 'am' && hour === 12 ? 0 : hour;
      } else { hour = null; }
    }
    const prep = (text.match(/\b(after|before|around|by)\s+\d/) || [])[1] || 'at';
    const phrase = [day, part && !(day === 'tonight') ? part : '', at ? prep + ' ' + at : ''].filter(Boolean).join(' ');
    return { phrase: phrase.replace(/^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/, d => d[0].toUpperCase() + d.slice(1)), day, part, hour };
  }

  // Opening hours: Mon–Sat 5 AM–11 PM, Sun 12–9 PM.
  function outsideHours(w) {
    if (w.hour == null) return w.day === 'sunday' && w.part === 'morning';
    if (w.day === 'sunday') return w.hour < 12 || w.hour >= 21;
    return w.hour < 5 || w.hour >= 23;
  }

  const RX = {
    callback: /\b(please call|call please|pls call|give me a call|call kar ?do|call back karo|call chahiye|call kariye|call me|call back|callback|ring me|phone (kar|karo|karna|kijiye)|call (kar|karo|karna|kijiye|karein|karu|kar sakte)|mujhe call)\b/,
    visit: /\b(aa(u|o)nga|aa(u|o)ngi|aayenge|aaenge|aa (raha|rahi|rahe)|aata (hu|hoon)|aati (hu|hoon)|pahunch\w*|i'?ll come|we'?ll come|will come|i'?ll visit|we'?ll visit|will visit|will drop|i'?ll drop|drop (in|by)|come (by|over|today|tomorrow|in the)|coming (today|tomorrow|tonight|in the|at|on|this|next|around|by))\b/,
    human: /\b(human|real person|agent|manager|koi hai|baat kar(ni|na)|talk to (someone|the team|a person|team))\b/,
    timing: /\b(baje|timing|timings|time kya|kab (khul|band)|open|close)\b/,
    optout: /\b(stop|stop promotions|unsubscribe|not interested|no thanks|don'?t message|band karo|mat bhejo|nahi chahiye|interest nahi)\b/,
    interested: /^(yes+|yes please|yes,? i'?m interested|yes interested|i'?m interested|i am interested|interested|haan+|han|haan ji|ji haan|ji|ok interested|claim|claim offer|i want (this|the|that) offer|offer chahiye|mujhe offer chahiye|book (my|the) offer)[!. 👍🙂]*$/,
    price: /\b(price|prices|pricing|prise|prize list|pric|prce|how much|fee|fees|fess|fes|kitn[aei]|cost|costs|charges?|rate|rates|package|packages|plans?|plan details|membership|memberships|tariff|subscription|monthly|yearly|quarterly|admission fee|registration fee)\b/,
    // Quick-reply buttons on the Dec 2026 – Jan 2027 WhatsApp templates (exact button text, both languages).
    btnInterested: /^(lock my price|price lock karein|reserve my spot|spot reserve karein|join now|abhi join karein|i['’]?m in|main ready hoon)[!. 👍🙂]*$/,
    btnDayZero: /^(save my spot|spot save karein)[!. 👍🙂]*$/,
    btnGift: /^(gift a membership|membership gift karein)[!. 👍🙂🎁]*$/,
    btnTogether: /^(join together|saath join karein)[!. 👍🙂]*$/,
    btnDirections: /^(get directions|directions|location bhejo|rasta batao)[!. 👍🙂]*$/,
    btnCantMake: /^(can['’]?t make it|cannot make it|nahi aa (paunga|paungi|payenge))[!. 🙏]*$/,
    btnReport: /^report[!. ]*$/,
    btnBook: /^(book (my )?first session|first session book karein)[!. 👍🙂]*$/,
    btnCallGym: /^(call the gym|call me now|gym ko call karein)[!. 👍🙂]*$/,
    btnOffer: /^(know more|details chahiye|tell me more|more details)[!. ?👍🙂]*$/,
    // Everyday first messages from new people (Instagram / WhatsApp / ad clicks): answered without the AI.
    greet: /^(hi+|hii+|hie|hy|hai|hey+|heyy+|hello+|helo|hllo|hlo|hlw|hellow|hola|namaste|namaskar|ram ram( ji)?|radhe radhe|jai shree (krishna|ram)|sat sri akal|hi there|hello there|hey there|good (morning|afternoon|evening)|gm|yo|hi sir|hello sir|hi mam|hello mam|info|details|information|enquiry|inquiry)[!.,? 👋🙂🙏]*$/,
    adClick: /(saw (your|the) (ad|post|reel|video)|from (instagram|facebook|your ad)|more info|more information|info on this|details on this|know more about (this|the gym|membership)|tell me (more|about)|details (chahiye|bhejo|send)|send details|i want details)/,
    location: /\b(location|address|kaha(n)? (hai|ho|pe)|kidhar|where (is|are) (the gym|you|it)|which sector|map link|location bhejo|address bhejo)\b/,
    hours: /(\btiming|\btimings|time kya|kab (khul|band)|khulta|khulti|khulega|band hota|opening (time|hours)|open time|closing time|close time|gym hours|kitne baje|what time|(sunday|saturday|today|tomorrow|aaj|kal) open|open (on )?(sunday|saturday|today|tomorrow)|are you open|is (the )?gym open|(morning|evening|subah|shaam) (batch|time|slot))/,
    offerQ: /\b(offer|offers|discount|deal|scheme|promo|new year special)\b/,
    classesQ: /\b(zumba|yoga|crossfit|hyrox|group class(es)?|ladies batch|female trainer|women batch|classes)\b/,
    facilitiesQ: /\b(parking|steam|shower|locker|changing room|air.?conditioned|facilities|amenities)\b/,
    complaintish: /\b(not|nahi|nhi|never|broken|issue|problem|dirty|bad|worst|rude|refund|cancel|complain|kharab|band (tha|hai)|working)\b/,
    trialQ: /\b(trial|free session|free trial|demo|demo session|trial class|first session free|try (the gym|once))\b/,
    joinQ: /\b(admission (lena|leni|karna|karwana|chahiye)|registration (karna|karwana)|enroll|enrol|sign me up|i want to join|i wanna join|want to join|wanna join|join karna (hai|chahta|chahti)|join karni hai|membership (lena|leni) (hai|chahta|chahti)|interested in (joining|the membership|membership)|how (do|can) i join|ready to join)\b/,
    ack: /^(thanks?|thank you|thank u|thx|ty|tysm|shukriya|dhanyavad|ok+|okay|okk+|k|done|sure|great|nice|cool|👍|🙏|🙂|😊|👌|❤️|🔥)[!. 👍🙏🙂]*$/,
    // The New Year Special (14–31 Dec) as people still quote it from the ads: compose() answers it as a price ask while it runs, and as closed from 1 Jan.
    nyold: /(new ?year special|new ?year (offer|price|deal)|ny special|lock (the|my) (new year|2027)|\b24,?000\b|\b24k\b|\b18,?000\b|\b12,?000\b|before 31 ?dec)/,
    prereno: /(pre.?reno|renovation (offer|wala|price)|22,?222|14,?444|15,?000|15k|old (offer|price)|purana offer|last (offer|price))/,
    // Annoyed with our replies → a person takes over.
    frustrated: /(same (reply|message|answer|thing)|already (told|asked|said)|not answering|no proper (reply|answer)|irrelevant|useless|stupid|are you a bot|is this a bot|\brobot\b|bakwas|faltu|reply (properly|sahi se|theek se)|answer (my|the) question|samajh nahi aa raha|kya bol rahe ho|\?\?\?+)/,
    blueprintQ: /\bblue ?print\b/,
    ptQ: /\b(personal trainer|personal training|pt session|pt sessions|\bpt\b|one on one|1 on 1|1-on-1)\b/,
    ladiesQ: /\b(ladies|lady trainer|female trainer|women|woman|girls|mahila|female batch)\b/,
    coupleQ: /\b(couple|family pass|family plan|family membership|husband|wife|spouse|with my (partner|friend|brother|sister|mother|father))\b/,
    planPick: /^(?:(?:i want|i'?ll take|i will take|mujhe|main|we want)\s+)?(?:the\s+)?(3|6|12|18|three|six|twelve|eighteen)\s*(?:months?|mahine|mahina|month plan|mahine ka( plan)?|m)\b/,
    renewQ: /\b(renew|renewal|renewing|membership (extend|badhana|badhani)|expir(e|ed|ing|y)|khatam ho (raha|rahi|gaya|gayi))/,
    btnRenewal: /^(renew now|renew karein|renew my membership|i want to renew)[!. 👍🙂]*$/,
    btnReferral: /^(refer a friend|dost refer karein|i want to refer( a friend)?)[!. 👍🙂]*$/,
  };

  // A short reply that is just a slot ("tomorrow evening at 7", "Saturday 7 AM", "kal subah 7 baje")
  // answers "which day suits you?" — treat it as a visit plan. Questions and price/timing asks are not.
  function slotOnly(text) {
    if (/\?/.test(text) || text.split(' ').length > 7 || RX.price.test(text) || RX.timing.test(text.replace(/\bbaje\b/g, ''))) return false;
    const x = when(text);
    return !!x.day && x.day !== 'tonight' ? !!(x.part || /\d/.test(x.phrase)) : x.day === 'tonight';
  }

  let intent = '';
  const short = m.split(' ').length <= 6 && !RX.complaintish.test(m);
  let w = { phrase: '', day: '', part: '', hour: null };
  // A typed Indian mobile number (usually the answer to "type your number") → log it and alert the desk.
  const num = m.replace(/[\s-]/g, '').match(/(?:\+?91)?([6-9]\d{9})(?!\d)/);
  const sharedPhone = num ? num[1] : '';
  // Opt-out first (incl. WhatsApp's "Stop promotions" button): short messages only, so "don't stop the offer" questions still reach Claude.
  if (RX.optout.test(m) && m.split(' ').length <= 6 && !/\?/.test(m)) intent = 'optout';
  else if (RX.frustrated.test(m)) intent = 'frustrated';
  else if (RX.btnRenewal.test(m)) intent = 'renewal';
  else if (RX.btnReferral.test(m)) intent = 'referral';
  else if (RX.btnOffer.test(m)) intent = 'offer';
  else if (RX.btnDayZero.test(m)) intent = 'dayzero_rsvp';
  else if (RX.btnGift.test(m)) intent = 'giftpass';
  else if (RX.btnTogether.test(m)) intent = 'together';
  else if (RX.btnDirections.test(m)) intent = 'location';
  else if (RX.btnCantMake.test(m)) intent = 'cant_make_it';
  else if (RX.btnReport.test(m)) intent = 'scan_report';
  else if (RX.btnBook.test(m)) intent = 'book_session';
  else if (RX.btnCallGym.test(m)) intent = 'callback';
  else if (RX.prereno.test(m) && !RX.complaintish.test(m)) intent = 'prereno';
  else if (RX.nyold.test(m) && !RX.complaintish.test(m)) intent = 'nyold';
  else if (RX.interested.test(m) || RX.btnInterested.test(m)) intent = 'interested';
  else if (sharedPhone) { intent = 'phone_shared'; w = when(m.replace(/(?:\+?91[\s-]*)?[6-9](?:[\s-]*\d){9}/, ' ')); }
  else if (RX.callback.test(m)) intent = 'callback';
  else if (RX.visit.test(m)) { intent = 'visit_plan'; w = when(m); }
  else if (slotOnly(m)) { intent = 'visit_plan'; w = when(m); }
  else if (RX.human.test(m)) intent = 'human';
  else if (short && RX.planPick.test(m)) intent = 'plan_pick';
  else if (RX.blueprintQ.test(m) && !RX.complaintish.test(m)) intent = 'blueprint';
  else if (RX.joinQ.test(m)) intent = 'interested';
  else if (short && RX.renewQ.test(m)) intent = 'renewal';
  else if (RX.coupleQ.test(m) && !RX.complaintish.test(m) && m.split(' ').length <= 12) intent = 'couple';
  else if (RX.price.test(m) && !RX.timing.test(m) && !/\b(freeze|pause|hold|transfer|cancel|refund|my membership|meri membership|mera membership|attendance|card|invoice|receipt)\b/.test(m)) intent = 'price';
  // Quick answers only for short, plain questions; longer or unhappy messages go to the AI (complaint, specifics).
  else if (short && RX.trialQ.test(m)) intent = 'trial';
  else if (short && RX.offerQ.test(m)) intent = 'offer';
  else if (short && RX.location.test(m)) intent = 'location';
  else if (short && (RX.hours.test(m) || /^(timing|timings|time|hours)[?.!]*$/.test(m))) intent = 'timings';
  else if (RX.ladiesQ.test(m) && !RX.complaintish.test(m) && m.split(' ').length <= 12) intent = 'ladies';
  else if (RX.ptQ.test(m) && !RX.complaintish.test(m) && m.split(' ').length <= 12) intent = 'pt';
  else if (short && RX.classesQ.test(m)) intent = 'classes';
  else if (short && m.split(' ').length <= 3 && RX.facilitiesQ.test(m)) intent = 'facilities';
  else if (RX.greet.test(m) || (RX.adClick.test(m) && m.split(' ').length <= 14)) intent = 'greeting';
  else if (RX.ack.test(m)) intent = 'thanks';

  return {
    lang,
    intent,
    source: intent ? 'rules' : 'ai',
    when: w.phrase,
    sharedPhone,
    hoursConflict: intent === 'visit_plan' ? outsideHours(w) : false,
  };
}

// Follow-up copy for Infinity Iconic. Every message: English + Hinglish; key nurture steps have
// A/B variants so the engine can learn which one gets more replies and bookings.
// Placeholders: {hi} greeting with first name, {when} session phrase, {time} clock time,
// {map} map link, {offer_line} current offer sentence (empty after it ends), {review} review link.

const PLACE = {
  address: '2nd Floor, Plot 4P, Main Bypass Road, above Mittal Foam House, near Amolik Chowk, Sector 86',
  map: 'https://eqiconic.com/map',
  review: 'https://search.google.com/local/writereview?placeid=ChIJYTG1AgDdDDkRoW254Z2Ly4A',
  hours: 'Mon–Sat 5 AM–11 PM · Sun 12–9 PM',
  desk: '+91 99530 04008',
};


// The offer line comes from lib/calendar.js and disappears automatically when its window ends.

// kind: 'nurture' (marketing template outside 24h) · 'utility' (booking/visit/member service template)
const COPY = {
  // ── New lead, no booking yet ─────────────────────────────────────────────
  new_30m: { kind: 'nurture', label: '30 min after their last message', variants: {
    A: { en: "{hi} 👋 just checking you got everything you needed. Would you like to come in for a *free session* this week? Tell me a day and time — morning or evening 🙂",
         hinglish: "{hi} 👋 bas check kar raha tha ki aapko sab info mil gayi? Is hafte *free session* ke liye aana chahenge? Bas din aur time bata dijiye — subah ya shaam 🙂" },
    B: { en: "{hi}, quick one — most people decide within 15 minutes of seeing the place 💪 Shall I keep a *free session* for you? Reply with a time, or type *CALL ME*.",
         hinglish: "{hi}, ek chhoti si baat — zyada log gym dekhte hi 15 minute mein decide kar lete hain 💪 Aapke liye *free session* rakh doon? Time bata dijiye, ya *CALL ME* likhiye." } } },
  new_ig_last: { kind: 'nurture', label: 'Instagram · before the 24 h window closes', channels: ['ig', 'fb'], variants: {
    A: { en: "{hi}, I can only message you here for a little longer 🙂 Want the details on WhatsApp instead? Send your number and our team will share timings, plans and your *free session*.",
         hinglish: "{hi}, yahan main thodi der hi message kar sakta hoon 🙂 WhatsApp par details chahiye? Apna number bhej dijiye — team timings, plans aur *free session* share kar degi." } } },
  new_d1: { kind: 'nurture', label: 'Day 1 · free session + value', variants: {
    A: { en: "{hi} 👋 Infinity Iconic, Sector 86 here. Your first session is on us — a coach shows you around, checks your goal and sets up your first workout. Mornings from 5 AM, evenings till 11 PM. Which day suits you?",
         hinglish: "{hi} 👋 Infinity Iconic, Sector 86 se. Aapka pehla session free hai — coach gym dikhayenge, goal samjhenge aur pehla workout set karenge. Subah 5 baje se raat 11 tak. Kaunsa din theek rahega?" },
    B: { en: "{hi}, quick question — what's your main goal right now: weight loss, strength, or just getting consistent? Tell me and I'll suggest the best batch and trainer for you 🙂",
         hinglish: "{hi}, ek sawaal — abhi aapka main goal kya hai: weight loss, strength, ya bas regular hona? Bataiye, main aapke liye best batch aur trainer suggest kar dunga 🙂" } } },
  new_d3: { kind: 'nurture', label: 'Day 3 · social proof', variants: {
    A: { en: "{hi} — our members say the rooftop CrossFit and 50+ classes a month are what keep them coming back 🔥 Try one free this week. Reply with a day, or type *CALL ME*.",
         hinglish: "{hi} — hamare members kehte hain rooftop CrossFit aur mahine ki 50+ classes hi unhe roz wapas laati hain 🔥 Is hafte ek class free try kijiye. Din bataiye, ya *CALL ME* likhiye." },
    B: { en: "{hi}, not sure which plan fits you? Our team does a free 2-minute call to suggest one — no pressure. Want a call? Just reply *YES*.",
         hinglish: "{hi}, plan samajh nahi aa raha? Hamari team 2 minute ki free call par sahi plan suggest kar deti hai — koi pressure nahi. Call chahiye? Bas *YES* likhiye." } } },
  new_d7: { kind: 'nurture', label: 'Day 7 · urgency or objection', variants: {
    A: { en: "{hi} {offer_line_or_fresh} Shall I keep a *free session* slot for you this week?",
         hinglish: "{hi} {offer_line_or_fresh} Is hafte aapke liye *free session* ka slot rakh doon?" },
    B: { en: "{hi}, honest question — is anything stopping you from starting? Timing, budget, or just not sure yet? Tell me and I'll help sort it out 🙂",
         hinglish: "{hi}, seedha sawaal — shuru karne mein kya rok raha hai? Timing, budget, ya abhi pakka nahi? Bataiye, hum milkar solve kar lenge 🙂" } } },

  // ── Session booked ───────────────────────────────────────────────────────
  book_eve: { kind: 'utility', label: 'Evening before the session (7:30 PM)', variants: {
    A: { en: "{hi} 👋 see you {when} at Infinity Iconic!\n📍 {address} · valet parking at the door.\nBring water and comfortable shoes 💪 Need a different time? Just reply.",
         hinglish: "{hi} 👋 {when} milte hain Infinity Iconic par!\n📍 {address} · valet parking hai.\nPaani ki bottle aur comfortable shoes le aaiye 💪 Time badalna ho to bas reply kar dijiye." } } },
  book_3h: { kind: 'utility', label: '3 hours before the session', variants: {
    A: { en: "{hi}, your free session is in about 3 hours ({time}). Our front desk is expecting you 🙂 Reply *1* to confirm or *2* to change the time.",
         hinglish: "{hi}, aapka free session lagbhag 3 ghante mein hai ({time}). Front desk aapka intezaar kar raha hai 🙂 Confirm ke liye *1*, time badalne ke liye *2* likhiye." } } },
  book_1h: { kind: 'utility', label: '1 hour before the session', variants: {
    A: { en: "See you in an hour{comma_name}! 🗺️ {map}\nValet parking at the door — ask for the front desk when you arrive.",
         hinglish: "Ek ghante mein milte hain{comma_name}! 🗺️ {map}\nValet parking hai — pahunch kar front desk par puchiye." } } },
  book_after: { kind: 'utility', label: '3 hours after the session', variants: {
    A: { en: "{hi}, how was your session? 🙂 If you couldn't make it, no worries — reply with a new day and time and we'll set it up again.",
         hinglish: "{hi}, session kaisa raha? 🙂 Agar aa nahi paaye to koi baat nahi — naya din aur time bata dijiye, hum phir se set kar denge." } } },

  // ── Visited, not joined (front desk marks "Visited") ────────────────────
  vis_2h: { kind: 'utility', label: 'After the visit (same evening or next morning)', variants: {
    A: { en: "Thanks for visiting Infinity Iconic{comma_name} 🙌 Hope you enjoyed it! Any questions about plans or timings, just ask here. {offer_line}",
         hinglish: "Infinity Iconic aane ke liye shukriya{comma_name} 🙌 Umeed hai accha laga! Plans ya timings ke baare mein kuch bhi poochna ho, yahin likhiye. {offer_line}" } } },
  vis_ask: { kind: 'nurture', label: 'Day 2 after visit · what matters most (lost reason)', variants: {
    A: { en: "{hi}, thanks again for visiting Infinity 🙂 Before we follow up, what matters most in your decision — membership price, timings, facilities, or something else? Just reply in a word.",
         hinglish: "{hi}, Infinity aane ke liye phir se shukriya 🙂 Aage baat karne se pehle — aapke decision mein sabse zaroori kya hai: membership price, timings, facilities, ya kuch aur? Bas ek word mein bata dijiye." } } },
  vis_d1: { kind: 'nurture', label: 'Day 1 after visit', variants: {
    A: { en: "{hi}, had a chance to think it over? I can ask the team to hold your plan and price for you — just reply *HOLD*.",
         hinglish: "{hi}, sochne ka mauka mila? Main team se aapka plan aur price hold karwa sakta hoon — bas *HOLD* likhiye." },
    B: { en: "{hi}, what did you like most at Infinity — the trainers, the classes or the space? And is there anything holding you back? 🙂",
         hinglish: "{hi}, Infinity mein sabse accha kya laga — trainers, classes ya space? Aur kya kuch hai jo rok raha hai? 🙂" } } },

  // ── Joined (front desk marks "Joined") ───────────────────────────────────
  join_1h: { kind: 'utility', label: 'Welcome, 1 hour after joining', variants: {
    A: { en: "Welcome to Infinity Iconic{comma_name}! 🎉 Your coach will set up your plan on day one. Timings: {hours}. Save this number — message us anytime.",
         hinglish: "Infinity Iconic mein swagat hai{comma_name}! 🎉 Pehle din coach aapka plan set karenge. Timings: {hours}. Ye number save kar lijiye — kabhi bhi message kijiye." } } },
  join_d7: { kind: 'utility', label: 'Day 7 check-in', variants: {
    A: { en: "{hi}, one week in! 💪 How's it going? If anything isn't right — timing, trainer or equipment — tell me and we'll fix it.",
         hinglish: "{hi}, ek hafta ho gaya! 💪 Kaisa chal raha hai? Timing, trainer ya equipment mein kuch theek na lage to bataiye, hum fix kar denge." } } },
  join_d30: { kind: 'nurture', label: 'Day 30 · review + referral', variants: {
    A: { en: "{hi}, one month at Infinity! 🙌 If you're enjoying it, a quick Google review would mean a lot: {review}\nAnd bring a friend for a free session anytime.",
         hinglish: "{hi}, Infinity mein ek mahina ho gaya! 🙌 Accha lag raha ho to ek chhota sa Google review de dijiye: {review}\nAur kisi dost ko free session ke liye kabhi bhi laaiye." } } },

  // ── Opt-out confirmation (sent once, then nothing) ─────────────────────
  optout_ack: { kind: 'utility', label: 'After they opt out', variants: {
    A: { en: "No problem{comma_name} — we won't message again. If you ever want a free session, just say hi 🙂",
         hinglish: "Koi baat nahi{comma_name} — hum dobara message nahi karenge. Kabhi free session chahiye ho to bas hi likhiye 🙂" } } },
};

function offerLines(now, lang) {
  const o = offerAt(now, lang === 'hinglish' ? 'hinglish' : 'en');
  const line = o ? o.line : '';
  const fresh = lang === 'hinglish' ? ', naya mahina, nayi shuruaat 💪 Free session ke slots khule hain — subah aur shaam.' : ', new month, fresh start 💪 Free session slots are open — mornings and evenings.';
  return { line, orFresh: line || fresh };
}

function render(stepId, variant, lead, now, extra = {}) {
  const step = COPY[stepId];
  const v = step.variants[variant] || step.variants.A;
  const lang = lead.lang === 'hinglish' ? 'hinglish' : 'en';
  const first = (lead.name || '').trim().split(/\s+/)[0] || '';
  const { line, orFresh } = offerLines(now, lang);
  const map = {
    hi: first ? `Hi ${first}` : 'Hi', comma_name: first ? `, ${first}` : '',
    when: extra.when || (lang === 'hinglish' ? 'jaldi' : 'soon'), time: extra.time || '',
    address: PLACE.address, map: PLACE.map, review: PLACE.review, hours: PLACE.hours, desk: PLACE.desk,
    offer_line: line, offer_line_or_fresh: orFresh,
  };
  return v[lang].replace(/\{(\w+)\}/g, (_, k) => map[k] ?? '').replace(/ +\n/g, '\n').replace(/\s+$/,'').replace(/ {2,}/g, ' ').replace(/ ,/g, ',');
}

// Infinity follow-up engine — decides WHAT to send, WHEN, and HOW (free-form vs template),
// for every lead, from a small state object. Pure functions: no I/O, so the same code runs in
// Vercel, in Google Apps Script (the scheduler) and in the browser simulator.
//
// Stages:  new → booked → visited → joined      (any stage → optout / closed; members → member)
// Rules:   stop on reply (nurture clock restarts from their last message), stop on opt-out,
//          quiet hours, ≥3 h between messages (reminders excepted), ≤1 nurture per 20 h,
//          WhatsApp: free-form inside 24 h of their last message, approved template after;
//          Instagram/Messenger: only inside the 24 h window (no messages after it closes).



const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;
const IST = 330 * MIN; // UTC+05:30, no daylight saving

// ── time helpers (all decisions in India time) ─────────────────────────────
function istParts(d) { const t = new Date(d.getTime() + IST); return { y: t.getUTCFullYear(), mo: t.getUTCMonth(), d: t.getUTCDate(), h: t.getUTCHours(), mi: t.getUTCMinutes(), dow: t.getUTCDay() }; }
function istDate(y, mo, d, h, mi = 0) { return new Date(Date.UTC(y, mo, d, h, mi) - IST); }
function dayStart(d, addDays = 0) { const p = istParts(d); return istDate(p.y, p.mo, p.d + addDays, 0, 0); }
function at(d, h, mi = 0, addDays = 0) { const p = istParts(d); return istDate(p.y, p.mo, p.d + addDays, h, mi); }
const hm = d => { const p = istParts(d); return p.h + p.mi / 60; };
function fmtTime(d) { const p = istParts(d); const h12 = ((p.h + 11) % 12) + 1; return `${h12}${p.mi ? ':' + String(p.mi).padStart(2, '0') : ''} ${p.h < 12 ? 'AM' : 'PM'}`; }
function fmtWhen(d, from, lang = 'en') {
  const days = Math.round((dayStart(d) - dayStart(from)) / DAY);
  const p = istParts(d); const hi = lang === 'hinglish';
  const dayWord = days === 0 ? (hi ? 'aaj' : 'today') : days === 1 ? (hi ? 'kal' : 'tomorrow')
    : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][p.dow] + (hi ? ' ko' : '');
  return hi ? `${dayWord} ${fmtTime(d)} baje`.replace(' AM baje', ' baje subah').replace(' PM baje', ' baje') : `${dayWord} at ${fmtTime(d)}`;
}

// Quiet hours (India time). Nurture never at night; reminders may go early for early sessions.
const WINDOWS = { nurture: [10, 20.5], active: [8, 22.5], reminder: [5, 21.5] };
function fitWindow(due, kind, prefHour) {
  const [a, b] = WINDOWS[kind];
  const h = hm(due);
  if (h >= a && h <= b) return due;
  // too late → next morning slot; too early → same day's opening (or preferred hour)
  const target = prefHour != null && prefHour >= a && prefHour <= b ? prefHour : a;
  return h > b ? at(due, Math.floor(target), Math.round((target % 1) * 60), 1) : at(due, Math.floor(target), Math.round((target % 1) * 60), 0);
}
// Gym closed that day (e.g. Diwali): no messages — move to the next day's window start.
function skipClosed(due, kind) {
  let d = due, n = 0;
  while (isClosedDay(d) && n++ < 7) d = at(d, WINDOWS[kind][0], 0, 1);
  return d;
}
// Nurture goes out at the hour they usually talk to us (if sensible), else 11:00 or 18:30.
function prefHourOf(lead) { const h = lead.firstInbound ? hm(new Date(lead.firstInbound)) : null; return h != null && h >= 10 && h <= 20.5 ? h : (h != null && h > 15 ? 18.5 : 11); }

// ── session time from what the customer said ("tomorrow evening at 6 PM") ──
function parseSession(phrase, from) {
  const t = String(phrase || '').toLowerCase();
  let addDays = null, approx = false;
  if (/\btoday\b|\btonight\b|\bthis (morning|evening|afternoon)\b/.test(t)) addDays = 0;
  else if (/\btomorrow\b/.test(t)) addDays = 1;
  else { const w = t.match(/\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday|weekend)\b/); if (w) { const target = w[1] === 'weekend' ? 6 : ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(w[1]); const dow = istParts(from).dow; addDays = (target - dow + 7) % 7 || 7; } }
  const part = /morning/.test(t) ? 'morning' : /afternoon/.test(t) ? 'afternoon' : /evening/.test(t) ? 'evening' : /night|tonight/.test(t) ? 'night' : '';
  const m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/);
  let h = null, mi = 0;
  if (m) {
    h = +m[1]; mi = +(m[2] || 0);
    if (m[3] === 'pm' && h < 12) h += 12; else if (m[3] === 'am' && h === 12) h = 0;
    else if (!m[3]) { if (part === 'morning') { /* as is */ } else if (part) { if (h < 12) h += 12; } else { approx = true; if (h >= 1 && h <= 9) h += 12; } }
  } else { approx = true; h = part === 'morning' ? 7 : part === 'afternoon' ? 13 : part === 'night' ? 20 : /weekend|saturday|sunday/.test(t) ? (/sunday/.test(t) ? 12 : 10) : 18; }
  if (h > 23) return null;
  if (addDays == null) { addDays = 0; const cand = at(from, h, mi, 0); if (cand.getTime() < from.getTime() + HOUR) addDays = 1; }
  let s = at(from, h, mi, addDays);
  // keep inside opening hours (Sun 12–21, else 5–23)
  const p = istParts(s), sun = p.dow === 0;
  if (sun && hm(s) < 12) { s = at(s, 12); approx = true; } else if (!sun && hm(s) < 5) { s = at(s, 6); approx = true; }
  if (s.getTime() <= from.getTime()) return null;
  // Closed day or outside special hours (e.g. 8 Nov Diwali, 7 Nov after 1 PM): don't book reminders for it.
  if (isSpecialDay(s) && !isOpenAt(s)) return null;
  return { at: s.toISOString(), approx, phrase: phrase || '' };
}

// ── sequences ─────────────────────────────────────────────────────────────
// anchor: 'quiet' = max(stage start, their last message) · 'session' · 'stage'
const SEQUENCES = {
  // New lead: playbook cadence — 30 min, day 1, 3, 7, then stop (no long drip).
  new: [
    { id: 'new_30m', anchor: 'quiet', after: 30 * MIN, window: 'active', repeatOnReply: 2 },
    { id: 'new_ig_last', anchor: 'quiet', after: 21 * HOUR, window: 'active', channels: ['ig', 'fb'] },
    { id: 'new_d1', anchor: 'quiet', after: DAY, window: 'nurture' },
    { id: 'new_d3', anchor: 'quiet', after: 3 * DAY, window: 'nurture' },
    { id: 'new_d7', anchor: 'quiet', after: 7 * DAY, window: 'nurture', last: true },
  ],
  // Booked: reminders; after the session a check-in, then ONE reschedule offer (no-show), then stop.
  booked: [
    { id: 'book_eve', anchor: 'session', rule: 'eveBefore', window: 'reminder', reminder: true },
    { id: 'book_3h', anchor: 'session', after: -3 * HOUR, window: 'reminder', reminder: true, minLead: 4 * HOUR, strictWindow: [8, 21.5] },
    { id: 'book_1h', anchor: 'session', after: -HOUR, window: 'reminder', reminder: true, minLead: 90 * MIN },
    { id: 'book_after', anchor: 'session', after: 3 * HOUR, window: 'active' },
    { id: 'nb_d2', copy: 'new_d3', anchor: 'sessionOrReply', after: 2 * DAY, window: 'nurture', last: true },
  ],
  // Visited, not joined: thank-you, day-2 "what matters most?" (lost reason), day-5 hold offer, stop.
  visited: [
    { id: 'vis_2h', anchor: 'stage', after: 2 * HOUR, window: 'nurture' },
    { id: 'vis_ask', anchor: 'quiet', after: 2 * DAY, window: 'nurture' },
    { id: 'vis_d5', copy: 'vis_d1', anchor: 'quiet', after: 5 * DAY, window: 'nurture', last: true },
  ],
  joined: [
    { id: 'join_1h', anchor: 'stage', after: HOUR, window: 'active' },
    { id: 'join_d7', anchor: 'stage', after: 7 * DAY, window: 'nurture' },
    { id: 'join_d30', anchor: 'stage', after: 30 * DAY, window: 'nurture', last: true },
  ],
  member: [], // existing members: service only — never acquisition messages
  optout: [{ id: 'optout_ack', anchor: 'stage', after: 0, window: 'reminder', ackOnly: true }],
};
const ALL_STEPS = Object.entries(SEQUENCES).flatMap(([stage, s]) => s.map(x => ({ stage, ...x })));

// ── lead state ────────────────────────────────────────────────────────────
function newLead({ id, name = '', phone = '', channel = 'wa', lang = 'en', at }) {
  const t = new Date(at).toISOString();
  return { id: String(id || phone || name), name, phone, channel, lang, stage: 'new', stageAt: t, firstInbound: t, lastInbound: t, lastOutbound: null, lastNurture: null, session: null, sent: {}, skipped: {}, history: [], lastStep: null };
}

const OPTOUT = /\b(stop|stop promotions|unsubscribe|not interested|no thanks|don'?t message|band karo|mat bhejo|nahi chahiye|interest nahi)\b/i;
// Existing members writing about their membership (never put them into acquisition).
const MEMBER = /\b(my membership|membership (is )?(expir|end|renew)|renew(al)?|freeze|pause (my )?membership|refund|cancel (my )?membership|attendance|change (my )?trainer|already (a )?member|i am a member|i'?m a member|member hu|member hoon)\b/i;
const HUMAN = /\b(human|real person|agent|manager|talk to (someone|the team|a person|team)|koi hai|baat kar(ni|na))\b/i;
const HANDOFF_INTENTS = ['human', 'complaint', 'callback', 'member_service'];
const LOST_REASONS = ['Price', 'Timing', 'Competitor', 'Facilities', 'Not ready', 'Uncontactable', 'Other'];
function lostReasonOf(text) {
  const t = String(text || '').toLowerCase();
  if (/price|cost|fee|expensive|mehenga|mahanga|budget|afford|discount|paise/.test(t)) return 'Price';
  if (/time|timing|schedule|shift|busy|office|travel|far|door/.test(t)) return 'Timing';
  if (/other gym|another gym|compar|cult|anytime fitness|gold'?s/.test(t)) return 'Competitor';
  if (/facilit|equipment|crowd|clean|space|machine/.test(t)) return 'Facilities';
  if (/later|not ready|next month|baad mein|soch/.test(t)) return 'Not ready';
  return t.length > 2 ? 'Other' : '';
}
// Tags EasySocial must carry so broadcasts and its own automations respect the journey.
function suppressionTags(lead) {
  const t = [];
  if (lead.stage === 'optout') t.push('SUPPRESS_OPT_OUT', 'SUPPRESS_MARKETING');
  if (lead.stage === 'joined' || lead.stage === 'member') t.push('SUPPRESS_ACTIVE_MEMBER');
  return t;
}
const SUPPRESS_ALL = ['SUPPRESS_OPT_OUT', 'SUPPRESS_MARKETING', 'SUPPRESS_ACTIVE_MEMBER'];
const PAUSE = 48 * HOUR;

function applyEvent(lead, ev) {
  const L = structuredClone(lead), credits = [], alerts = [];
  const t = new Date(ev.at); const iso = t.toISOString();
  if (ev.type === 'inbound') {
    const text = String(ev.text || '').trim();
    if (L.lastStep && t - new Date(L.lastStep.at) < 2 * DAY && !L.lastStep.credited) { credits.push({ step: L.lastStep.copy, variant: L.lastStep.variant, kind: 'replied' }); L.lastStep.credited = true; }
    // answer to the post-visit "what matters most?" question → lost reason
    if (L.lastStep && L.lastStep.copy === 'vis_ask' && t - new Date(L.lastStep.at) < 3 * DAY && !L.lostReason) { const r = lostReasonOf(text); if (r) { L.lostReason = r; alerts.push(`lost reason: ${r}`); } }
    L.lastInbound = iso; if (!L.firstInbound) L.firstInbound = iso;
    if (ev.lang) L.lang = ev.lang;
    if (ev.source && !L.firstSource) L.firstSource = ev.source;
    if (ev.source) L.lastSource = ev.source;
    if (OPTOUT.test(text) || /^\s*close\s*$/i.test(text)) { L.stage = /^\s*close/i.test(text) ? 'closed' : 'optout'; L.stageAt = iso; L.pausedUntil = null; alerts.push(L.stage === 'optout' ? 'opted out' : 'asked to close'); return { lead: L, credits, alerts }; }
    // existing member → service only, desk handles it
    if ((ev.intent === 'member_service' || MEMBER.test(text)) && ['new', 'closed'].includes(L.stage)) { L.stage = 'member'; L.stageAt = iso; alerts.push('existing member — no sales messages'); }
    // human handoff / complaint / call request → pause automation so bot and desk don't both message
    if (HANDOFF_INTENTS.includes(ev.intent) || HUMAN.test(text)) { L.pausedUntil = new Date(t.getTime() + PAUSE).toISOString(); alerts.push('handed to desk — follow-ups paused 48 h'); }
    if (/^\s*2\s*$/.test(text) && L.stage === 'booked') { alerts.push('wants to reschedule'); }
    else if (/^\s*(join|hold)\s*$/i.test(text)) { alerts.push(`replied ${text.toUpperCase()} — call to close`); }
    if (ev.intent === 'visit_plan' && ev.when && !['optout', 'closed', 'joined', 'member'].includes(L.stage)) {
      const s = parseSession(ev.when, t);
      if (s) { s.unconfirmed = true; L.stage = 'booked'; L.stageAt = iso; L.session = s; L.sent = Object.fromEntries(Object.entries(L.sent).filter(([k]) => !k.startsWith('book_') && !k.startsWith('nb_'))); alerts.push('visit requested — desk to confirm'); if (L.lastStep) credits.push({ step: L.lastStep.copy, variant: L.lastStep.variant, kind: 'booked' }); }
    }
  } else if (['booked', 'visited', 'joined', 'lost', 'optout', 'closed', 'member'].includes(ev.type)) {
    if (ev.type === 'booked') { const s = ev.session || parseSession(ev.when, t); if (!s) return { lead: L, credits, alerts: ['could not read the session time'] }; L.session = { ...s, unconfirmed: false }; }
    if ((ev.type === 'visited' || ev.type === 'joined') && L.lastStep) credits.push({ step: L.lastStep.copy, variant: L.lastStep.variant, kind: ev.type });
    if (ev.type === 'joined') { if (ev.amount != null && ev.amount !== '') L.amount = Number(ev.amount) || 0; L.paidOn = ev.paidOn || iso; if (L.amount) credits.forEach(c => { if (c.kind === 'joined') c.amount = L.amount; }); }
    if (ev.type === 'lost' && ev.reason) L.lostReason = ev.reason;
    L.stage = ev.type === 'lost' ? 'closed' : ev.type; L.stageAt = iso;
    L.pausedUntil = null; // desk has acted — automation resumes on the new stage
  }
  return { lead: L, credits, alerts };
}

// ── learning: pick the variant that converts best (with a little exploration) ──
const LEARN = { minSends: 20, explore: 0.15, bookedWeight: 3 };
function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function pickVariant(copyId, leadId, stats = {}) {
  const vs = Object.keys(COPY[copyId].variants); if (vs.length === 1) return vs[0];
  const st = vs.map(v => ({ v, ...(stats[copyId]?.[v] || {}), sent: stats[copyId]?.[v]?.sent || 0 }));
  const under = st.filter(x => x.sent < LEARN.minSends);
  if (under.length) return under.sort((a, b) => a.sent - b.sent || hash(leadId + a.v) - hash(leadId + b.v))[0].v;
  if (hash(leadId + copyId) < LEARN.explore) return vs[Math.floor(hash(copyId + leadId) * vs.length)];
  const score = x => ((x.replied || 0) + LEARN.bookedWeight * (x.booked || 0)) / x.sent;
  return st.sort((a, b) => score(b) - score(a))[0].v;
}

// ── channel rules ─────────────────────────────────────────────────────────
const PRICE_INR = { free_form: 0, utility: 0.145, marketing: 1.09 }; // Meta India rates from 1 Oct 2026; first 1,000 service messages/month free
function deliveryFor(lead, kind, now) {
  const inWindow = lead.lastInbound && now - new Date(lead.lastInbound) < DAY;
  if (lead.channel === 'wa') return inWindow ? { mode: 'free_form', cost: PRICE_INR.free_form } : { mode: 'template', category: kind === 'utility' ? 'utility' : 'marketing', cost: kind === 'utility' ? PRICE_INR.utility : PRICE_INR.marketing };
  return inWindow ? { mode: 'free_form', cost: 0 } : { mode: 'blocked', reason: `${lead.channel === 'ig' ? 'Instagram' : 'Messenger'} only allows messages within 24 h of their last message` };
}

// ── the planner ───────────────────────────────────────────────────────────
function anchorTime(lead, step) {
  const stageAt = new Date(lead.stageAt), last = new Date(lead.lastInbound || lead.stageAt);
  if (step.anchor === 'session' || step.anchor === 'sessionOrReply') {
    const s = new Date(lead.session.at);
    return step.anchor === 'sessionOrReply' ? new Date(Math.max(s, last)) : s;
  }
  if (step.anchor === 'quiet') return new Date(Math.max(stageAt, last));
  return stageAt;
}
function dueTime(lead, step) {
  if (step.rule === 'eveBefore') {
    const s = new Date(lead.session.at), booked = new Date(lead.stageAt);
    if (hm(s) >= 11) return null; // only for morning sessions
    const eve = at(s, 19, 30, -1);
    return booked < eve ? eve : null;
  }
  const a = anchorTime(lead, step);
  return new Date(a.getTime() + step.after);
}

// Returns the next thing to do for this lead (or null). `send` tells the scheduler whether it's due now.
function plan(lead, now, stats = {}) {
  const seq = SEQUENCES[lead.stage]; if (!seq || !seq.length) return null;
  if (lead.stage === 'optout') { if (lead.sent.optout_ack) return null; }
  const candidates = [];
  const paused = lead.pausedUntil && now < new Date(lead.pausedUntil);
  for (const step of seq) {
    if (paused && !step.reminder) continue; // handed to the desk — only visit reminders still go
    if (step.channels && !step.channels.includes(lead.channel)) continue;
    const copyId = step.copy || step.id;
    const prev = lead.sent[step.id];
    if (prev) {
      if (!step.repeatOnReply) continue;
      const count = lead.history.filter(h => h.step === step.id).length;
      if (count >= step.repeatOnReply || new Date(prev) >= new Date(lead.lastInbound)) continue;
    }
    if (lead.skipped[step.id] && !step.repeatOnReply) continue;
    let due = dueTime(lead, step); if (!due) continue;
    if (step.reminder) {
      const s = new Date(lead.session.at), booked = new Date(lead.stageAt);
      if (step.minLead && s - booked < step.minLead) continue;
      if (step.strictWindow && (hm(due) < step.strictWindow[0] || hm(due) > step.strictWindow[1])) continue;
      if (hm(due) < WINDOWS.reminder[0] || hm(due) > WINDOWS.reminder[1]) continue; // never in the middle of the night
      if (now >= s) continue; // session started — reminder no longer useful
    } else {
      due = skipClosed(fitWindow(due, step.window, step.window === 'nurture' ? prefHourOf(lead) : null), step.window);
      if (step.id === 'new_ig_last') { const close = new Date(new Date(lead.lastInbound).getTime() + DAY - 30 * MIN); if (due > close) continue; }
    }
    // Instagram/Messenger: nothing can be sent after the 24 h window closes, so drop those steps.
    if (lead.channel !== 'wa' && lead.lastInbound && due.getTime() >= new Date(lead.lastInbound).getTime() + DAY - 15 * MIN) continue;
    candidates.push({ step, copyId, due });
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => a.due - b.due);
  // If several are overdue, send only the most recent one and mark the older ones skipped.
  const overdue = candidates.filter(c => c.due <= now);
  const pick = overdue.length ? overdue[overdue.length - 1] : candidates[0];
  const skip = overdue.slice(0, -1).map(c => c.step.id);
  let due = pick.due;
  // spacing rules (reminders exempt)
  if (!pick.step.reminder && !pick.step.ackOnly) {
    if (lead.lastOutbound) due = new Date(Math.max(due, new Date(lead.lastOutbound).getTime() + 3 * HOUR));
    if (pick.step.window === 'nurture' && lead.lastNurture) due = new Date(Math.max(due, new Date(lead.lastNurture).getTime() + 20 * HOUR));
    if (due > pick.due) due = skipClosed(fitWindow(due, pick.step.window, pick.step.window === 'nurture' ? prefHourOf(lead) : null), pick.step.window);
  }
  const kind = COPY[pick.copyId].kind;
  const variant = pickVariant(pick.copyId, lead.id, stats);
  const when = lead.session ? (lead.session.approx ? lead.session.phrase || fmtWhen(new Date(lead.session.at), due, lead.lang) : fmtWhen(new Date(lead.session.at), due, lead.lang)) : '';
  const text = render(pick.copyId, variant, lead, due, { when, time: lead.session ? fmtTime(new Date(lead.session.at)) : '' });
  const delivery = deliveryFor(lead, kind, due);
  return { stepId: pick.step.id, copyId: pick.copyId, label: COPY[pick.copyId].label, stage: lead.stage, variant, due: due.toISOString(), send: due <= now, skip, kind, delivery, text, last: !!pick.step.last };
}

// Record that an action was sent (or blocked/skipped) and return the new lead state.
function markSent(lead, action, now) {
  const L = structuredClone(lead), iso = new Date(now).toISOString();
  for (const s of action.skip || []) L.skipped[s] = iso;
  if (action.delivery.mode === 'blocked') { L.skipped[action.stepId] = iso; L.history.push({ step: action.stepId, at: iso, blocked: action.delivery.reason }); return L; }
  L.sent[action.stepId] = iso; L.lastOutbound = iso;
  if (action.kind === 'nurture') L.lastNurture = iso;
  L.lastStep = { step: action.stepId, copy: action.copyId, variant: action.variant, at: iso };
  L.history.push({ step: action.stepId, copy: action.copyId, variant: action.variant, at: iso, mode: action.delivery.mode });
  if (action.last && L.stage !== 'joined') { L.stage = 'closed'; L.stageAt = iso; }
  return L;
}

return { fastRules, newLead, applyEvent, plan, markSent, parseSession, istParts, fmtTime, fmtWhen, COPY, SEQUENCES, suppressionTags, SUPPRESS_ALL, lostReasonOf };
})();
