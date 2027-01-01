// Concierge (AI fallback) against a fake Claude and a fake sheet script — nothing real is sent.
// Run: node test/concierge.test.js
process.env.CONCIERGE_KEY = 'k123';
process.env.ANTHROPIC_API_KEY = 'sk-ant-test-0123456789abcdefghijklmnopqrstuvwxyz';
process.env.SHEET_LOG_URL = 'https://script.google.com/macros/s/TEST/exec';
process.env.SHEET_LOG_SECRET = 's3cret';

const { handleMessage } = await import('../lib/concierge/index.js');
const { setAiFetch } = await import('../lib/concierge/ai.js');
const { setLogFetch } = await import('../lib/concierge/log.js');
const { default: handler, keyOk } = await import('../api/es/concierge.js');

let pass = 0, fail = 0;
const ok = (name, c, extra = '') => { if (c) pass++; else { fail++; console.log('  ✗', name, extra); } };
const NOW = new Date('2026-10-29T14:00:00Z'); // during the Diwali offer
const AFTER = new Date('2027-01-20T05:00:00Z'); // after every dated offer (Pre-Renovation 15 Dec, Reserve 2027, Day Zero, Quit-Proof 10 Jan) ended

const fakeAI = (answer) => async () => {
  if (answer === 'FAIL') return { intent: 'unclear', source: 'ai-failed', lang: '', when: '', hoursConflict: false, aiReply: '' };
  const { parseAnswer } = await import('../lib/concierge/ai.js');
  return parseAnswer({ content: [{ type: 'text', text: JSON.stringify(answer || { intent: 'unclear', lang: 'en' }) }] });
};
const run = async (message, { ai, phone = '919811112222', platform = 'whatsapp', name = 'Rohit Sharma', now = NOW } = {}) => {
  const r = await handleMessage({ message, phone, platform, name, leadId: '[leadId]' }, { now, classifyImpl: fakeAI(ai) });
  return { ...r.state, ...r.out, log: r.log };
};

// ── fast rules + templates ────────────────────────────────────────────────
const cases = [
  ['kal subah aaunga', 'visit_plan', o => o.reply.includes('*kal subah*') && o.reply.includes('CALL ME') && o.lang === 'hinglish'],
  ["I'll come in the evening", 'visit_plan', o => o.reply.includes('*evening*') && o.reply.startsWith('Thanks for letting us know') && o.reply.includes('eqiconic.com/map')],
  ['evening mein aata hu', 'visit_plan', o => o.reply.includes('*shaam ko*')],
  ['will come tomorrow at 7 pm', 'visit_plan', o => o.reply.includes('tomorrow at 7 PM') && !o.hoursConflict],
  ['sunday ko 10 am aayenge', 'visit_plan', o => o.hoursConflict && o.reply.includes('Ek chhota note')],
  ['kal 6 baje aaunga', 'visit_plan', o => o.when === 'tomorrow at 6' && !o.hoursConflict],
  ['CALL ME', 'callback', o => o.reply.includes('on this number') && !o.response.lead_attributes.inf_handoff],
  ['9876543210', 'phone_shared', o => o.sharedPhone === '9876543210' && o.alert],
  ['my no is +91 98765 43210 call after 6 pm', 'phone_shared', o => o.sharedPhone === '9876543210' && o.reply.includes('*after 6 PM*')],
  ['how much is the membership?', 'price', o => o.reply.includes('₹2,000–4,000')],
  ['fees kitni hai', 'price', o => o.reply.includes('₹2,000–4,000') && !/17,500|30,000|14,500/.test(o.reply)],
  ['talk to a real person', 'human', o => o.response.lead_attributes.inf_handoff === 'yes'],
];
for (const [msg, want, check] of cases) {
  const o = await run(msg);
  ok(`"${msg}" → ${want}`, o.intent === want, `(got ${o.intent})`);
  ok(`"${msg}" reply`, check(o), '\n' + o.reply);
  ok(`"${msg}" both response shapes`, o.response.message === o.reply && o.response.data.body_text === o.reply && o.response.last_response === o.reply);
}
let o = await run('call me', { platform: 'instagram', phone: '[phone]' });
ok('Instagram call-back asks for the number', o.reply.includes('mobile number'));
o = await run('kitne baje khulta hai', { ai: { intent: 'timings', lang: 'hinglish' } });
ok('"kitne baje" is timings, not price', o.intent === 'timings' && o.reply.includes('Sunday'));

// ── AI paths ──────────────────────────────────────────────────────────────
o = await run('is there parking for bikes?', { ai: { intent: 'other_question', lang: 'en', reply: 'Yes — we have valet parking right at the door 🚗' } });
ok('AI general answer used', o.reply.startsWith('Yes — we have valet parking') && o.reply.includes('first session is free'));
o = await run('1 saal ka?', { ai: { intent: 'other_question', lang: 'en', reply: 'One year is ₹14,999 only!' } });
ok('AI price blocked → approved range', !o.reply.includes('14,999') && o.reply.includes('₹2,000–4,000'));
o = await run('Yearly is 15000 per month?', { ai: { intent: 'other_question', lang: 'en', reply: 'It is 15,000 a month' } });
ok('AI price without ₹ blocked', !o.reply.includes('15,000'));
o = await run('trainer bahut rude tha', { ai: { intent: 'complaint', lang: 'hinglish' } });
ok('complaint → apology + alert', o.intent === 'complaint' && o.reply.includes('maafi') && o.alert);
o = await run('membership freeze karni hai', { ai: { intent: 'member_service', lang: 'hinglish' } });
ok('member request → hand-over', o.response.lead_attributes.inf_handoff === 'yes');
o = await run('asdfgh', { ai: 'FAIL' });
ok('AI failure → helpful fallback', o.intent === 'unclear' && o.source === 'ai-failed' && o.reply.includes('human'));
o = await run('😂😂', { ai: { intent: 'made_up' } });
ok('unknown AI label → unclear', o.intent === 'unclear');
o = await run('hey', { ai: { intent: 'greeting', lang: 'en' } });
ok('greeting uses first name, no alert', o.reply.startsWith('Hey Rohit 👋') && !o.alert && o.reply.includes('Diwali'));
o = await run('hey', { ai: { intent: 'greeting', lang: 'en' }, now: AFTER });
ok('offer line gone after 10 Nov', !o.reply.includes('Diwali'));
o = await run('offer?', { ai: { intent: 'offer', lang: 'en' }, now: AFTER });
ok('offer question after all offers says none running', /no running offer/.test(o.reply));
o = await run('timings?', { ai: { intent: 'timings', lang: 'en' }, now: new Date('2026-11-04T10:00:00Z') });
ok('timings before Diwali show festival hours', o.reply.includes('Sat 7 Nov: 5 AM – 1 PM') && o.reply.includes('Sun 8 Nov (Diwali): closed'));
o = await run('kab aau', { ai: { intent: 'visit_plan', lang: 'hinglish', when: 'Sunday' }, now: new Date('2026-11-04T10:00:00Z') });
ok('visit reply before Diwali carries festival hours (Hinglish)', o.reply.includes('Ravivaar 8 Nov (Diwali): band'));
o = await run('timings?', { ai: { intent: 'timings', lang: 'en' }, now: new Date('2026-11-20T10:00:00Z') });
ok('no festival-hours line after the festival', !o.reply.includes('Festival hours'));
o = await run('any offer?', { ai: { intent: 'offer', lang: 'en' }, now: new Date('2026-11-12T06:00:00Z') });
ok('Detox offer 11–25 Nov', o.reply.includes('Infinity Detox Offer') && o.reply.includes('25 Nov') && o.reply.includes('first 30 memberships') && !/₹\s?\d/.test(o.reply.split('Detox')[1] || ''));
o = await run('Stop promotions');
ok('"Stop promotions" button → polite opt-out, no menu', o.intent === 'optout' && o.reply.includes("won't get any more offers") && !o.reply.includes('Just type') && o.response.lead_attributes.inf_optout === 'yes');
o = await run('mat bhejo');
ok('Hinglish opt-out', o.intent === 'optout' && o.reply.includes('nahi bhejenge'));
o = await run('will the offer stop on 8 nov?', { ai: { intent: 'offer', lang: 'en' } });
ok('a question mentioning "stop" is not an opt-out', o.intent === 'offer');
{
  const { handleMessage } = await import('../lib/concierge/index.js');
  const noAI = async () => { throw new Error('AI must not be called for a fixed intent'); };
  let x = await handleMessage({ intent: 'offer', message: 'Diwali offer', platform: 'instagram' }, { now: new Date('2026-11-02T10:00:00+05:30'), classifyImpl: noAI });
  ok('flow block intent=offer → today\'s calendar offer, no AI', x.out.intent === 'offer' && /60% off/.test(x.out.reply) && /10 Nov/.test(x.out.reply) && !/31 Oct|14 months/.test(x.out.reply));
  x = await handleMessage({ intent: 'offer', message: '' }, { now: new Date('2026-11-12T10:00:00+05:30'), classifyImpl: noAI });
  ok('intent=offer during Detox → Infinity Detox Offer', /Infinity Detox Offer/.test(x.out.reply) && /25 Nov/.test(x.out.reply) && !/Starter Kit/.test(x.out.reply));
  x = await handleMessage({ intent: 'offer', message: '' }, { now: new Date('2027-01-20T10:00:00+05:30'), classifyImpl: noAI });
  ok('intent=offer between offers → honest "ended" reply', /no running offer/.test(x.out.reply) && !/Diwali special/.test(x.out.reply));
  x = await handleMessage({ intent: 'price', message: 'What the price' }, { now: new Date('2026-11-02T10:00:00+05:30'), classifyImpl: noAI });
  ok('intent=price → range + live offer line', /2,000–4,000/.test(x.out.reply) && /10 Nov/.test(x.out.reply) && !/31 Oct/.test(x.out.reply));
  x = await handleMessage({ intent: 'timings', message: '' }, { now: new Date('2026-11-05T10:00:00+05:30'), classifyImpl: noAI });
  ok('intent=timings in Diwali week → festival hours', /Sun 8 Nov \(Diwali\): closed/.test(x.out.reply));
  x = await handleMessage({ intent: 'offer', message: 'kya offer hai', lang: 'hinglish' }, { now: new Date('2026-11-02T10:00:00+05:30'), classifyImpl: noAI });
  ok('intent=offer in Hinglish', /60% tak off/.test(x.out.reply));
  x = await handleMessage({ intent: 'bogus', message: 'price' }, { now: new Date('2026-11-02T10:00:00+05:30'), classifyImpl: async () => ({ intent: 'price', lang: 'en', source: 'ai' }) });
  ok('unknown intent param is ignored (normal path)', x.out.intent === 'price');
}
o = await run('Shaam ko 5 baje aa jaunga', { ai: { intent: 'visit_plan', lang: 'hinglish', when: 'this evening at 5 PM', hours_conflict: false } });
ok('AI catches a visit the rules missed', o.intent === 'visit_plan' && o.reply.includes('*aaj shaam 5 baje*'));

// ── what goes to the sheet ────────────────────────────────────────────────
o = await run('kal subah aaunga');
ok('conversation row', o.log.conversation['They wrote'] === 'kal subah aaunga' && o.log.conversation['Understood as'] === 'visit_plan' && o.log.conversation['Caught by'] === 'rules');
ok('alert built', o.log.alert && o.log.alert.subject.includes('Visit planned') && o.log.alert.text.includes('919811112222') && o.log.alert.row.When === 'tomorrow morning');
ok('alert repeat key', o.log.alert.key === '919811112222|visit_plan');
o = await run('hey', { ai: { intent: 'greeting' } });
ok('no alert for a greeting', o.log.alert === null && o.log.conversation['Understood as'] === 'greeting');

// ── HTTP endpoint ─────────────────────────────────────────────────────────
const aiCalls = [], sheetCalls = [];
setAiFetch(async (url, opt) => {
  aiCalls.push({ url, opt });
  return { ok: true, status: 200, json: async () => ({ content: [{ type: 'text', text: '{"intent":"complaint","lang":"en","when":"","hours_conflict":false,"reply":""}' }] }) };
});
setLogFetch(async (url, opt) => { sheetCalls.push({ url, body: JSON.parse(opt.body) }); return { ok: true, status: 200, text: async () => '{"ok":true}' }; });

function call(path) {
  return new Promise(resolve => {
    const req = { method: 'GET', url: path, headers: {} };
    const res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { resolve({ status: this.statusCode, body: b ? JSON.parse(b) : null }); } };
    handler(req, res);
  });
}
let r = await call('/api/es/concierge?key=nope&message=hi');
ok('wrong key → 401', r.status === 401);
ok('keyOk rejects empty', !keyOk({ headers: {} }, {}));
r = await call('/api/es/concierge?key=k123&message=' + encodeURIComponent('kal shaam aaunga') + '&phone=919800000001&name=Asha&platform=instagram&debug=1');
ok('visit via HTTP', r.status === 200 && r.body.message.includes('kal shaam') && r.body.data.body_text === r.body.message && r.body.debug.source === 'rules');
ok('rules path skips Claude', aiCalls.length === 0);
await new Promise(res => setTimeout(res, 20));
ok('sheet got the conversation + alert', sheetCalls.length === 1 && sheetCalls[0].body.secret === 's3cret' && sheetCalls[0].body.alert.subject.includes('Asha') && sheetCalls[0].body.conversation.Platform === 'Instagram');
r = await call('/api/es/concierge?key=k123&message=' + encodeURIComponent('the AC was not working today') + '&phone=919800000002&debug=1');
ok('complaint via Claude', r.body.debug.intent === 'complaint' && r.body.lead_attributes.inf_handoff === 'yes');
ok('Claude request is well-formed', aiCalls.length === 1 && aiCalls[0].url === 'https://api.anthropic.com/v1/messages'
  && aiCalls[0].opt.headers['x-api-key'].startsWith('sk-ant-test') && JSON.parse(aiCalls[0].opt.body).model === 'claude-haiku-5-5');
setAiFetch(async () => { throw new Error('network down'); });
r = await call('/api/es/concierge?key=k123&message=' + encodeURIComponent('qwerty') + '&debug=1');
ok('Claude down → still replies', r.status === 200 && r.body.debug.intent === 'unclear' && r.body.message.length > 20);
setLogFetch(async () => { throw new Error('sheet down'); });
r = await call('/api/es/concierge?key=k123&message=CALL%20ME&phone=919800000003');
ok('sheet down → reply still sent', r.status === 200 && r.body.message.includes('call you'));

const { classify } = await import('../lib/concierge/ai.js');
ok('placeholder key "sk-ant-…" skips Claude', (await classify('hi', { apiKey: 'sk-ant-…' })).source === 'ai-off');
ok('empty key skips Claude', (await classify('hi', { apiKey: '' })).source === 'ai-off');

const { pickMessage } = await import('../lib/concierge/index.js');
ok('message from last_message when message is an unfilled placeholder', pickMessage({ message: '[n8n_input_message]', last_message: 'kal aaunga' }).value === 'kal aaunga');
ok('first filled wins', pickMessage({ message: 'hi', last_message: 'x' }).key === 'message');
r = await call('/api/es/concierge?key=k123&message=%5Bn8n_input_message%5D&last_message=' + encodeURIComponent('evening mein aata hu') + '&debug=1');
ok('visit read from last_message via HTTP', r.body.debug.intent === 'visit_plan');

{
  const D = new Date('2026-11-12T12:00:00+05:30');
  const noAI = async () => ({ intent: 'price', lang: 'en' });
  for (const msg of ['YES', "Yes, I'm interested", 'interested', 'haan ji']) {
    const y = await handleMessage({ message: msg, name: 'Raj Kumar', phone: '919999999999' }, { now: D, classifyImpl: noAI });
    ok(`"${msg}" → interested, desk alert, team will call`, y.out.intent === 'interested' && y.out.alert && /call you shortly|call karke/.test(y.out.reply) && /25 Nov/.test(y.out.reply), y.out.intent + ' ' + y.out.reply.slice(0, 80));
  }
  const q = await handleMessage({ message: 'yes but what is the price?' }, { now: D, classifyImpl: noAI });
  ok('longer "yes …?" question is not treated as interested', q.out.intent !== 'interested');
}
// Pre-Renovation Offer 26–30 Nov 2026: prices are quoted (client-approved), Detox gone.
{
  const PR = new Date('2026-11-27T10:00:00+05:30');
  const noAIp = async () => ({ intent: 'offer', lang: 'en' });
  let p = await handleMessage({ intent: 'offer', message: '' }, { now: PR, classifyImpl: noAIp });
  ok('26–30 Nov: offer → Pre-Renovation prices till 30 Nov, no Detox', /Pre-Renovation Offer/.test(p.out.reply) && /₹22,222/.test(p.out.reply) && /₹14,444/.test(p.out.reply) && /30 Nov/.test(p.out.reply) && !/Detox/.test(p.out.reply) && /YES/.test(p.out.reply));
  p = await handleMessage({ message: 'how much is the membership?' }, { now: PR, classifyImpl: async () => ({ intent: 'price', lang: 'en' }) });
  ok('26–30 Nov: price → offer prices, not the ₹2,000–4,000 range', /₹22,222/.test(p.out.reply) && /18 months/.test(p.out.reply) && !/2,000–4,000/.test(p.out.reply));
  p = await handleMessage({ message: 'fees kitni hai' }, { now: PR, classifyImpl: async () => ({ intent: 'price', lang: 'hinglish' }) });
  ok('26–30 Nov: Hinglish price → 18 mahine ₹22,222', /18 mahine/.test(p.out.reply) && /₹22,222/.test(p.out.reply));
  p = await handleMessage({ message: 'YES', name: 'Raj Kumar', phone: '919999999999' }, { now: PR, classifyImpl: async () => ({ intent: 'price', lang: 'en' }) });
  ok('26–30 Nov: YES → holding the Pre-Renovation Offer, till 30 Nov, no "first 30"', p.out.intent === 'interested' && /Pre-Renovation Offer/.test(p.out.reply) && /30 Nov/.test(p.out.reply) && !/first 30/.test(p.out.reply));
  p = await handleMessage({ intent: 'offer', message: '' }, { now: new Date('2026-12-05T10:00:00+05:30'), classifyImpl: noAIp });
  ok('1–13 Dec: same offer, extended till 13 Dec', /Pre-Renovation Offer/.test(p.out.reply) && /₹22,222/.test(p.out.reply) && /13 Dec/.test(p.out.reply) && !/30 Nov/.test(p.out.reply));
  p = await handleMessage({ intent: 'offer', message: '' }, { now: new Date('2026-12-16T10:00:00+05:30'), classifyImpl: noAIp });
  ok('16 Dec: Pre-Renovation offer ended', !/22,222|Pre-Renovation/.test(p.out.reply));
}
// ── Dec 2026 – Jan 2027 campaign: template buttons + phases ─────────────────
{
  const noAI = async () => { throw new Error('AI must not be called for a template button'); };
  const at = d => new Date(d + 'T11:00:00+05:30');
  const B = async (message, d) => (await handleMessage({ message, phone: '919811112222', name: 'Rohit Sharma' }, { now: at(d), classifyImpl: noAI })).out;
  let b = await B('Lock my price', '2026-12-15');
  ok('15 Dec "Lock my price" → interested, holds the New Year Special till 31 Dec, desk alerted, bot keeps the chat', b.intent === 'interested' && /New Year Special/.test(b.reply) && /31 Dec/.test(b.reply) && b.alert && !b.response.lead_attributes.inf_handoff);
  b = await B('Reserve my spot', '2026-12-17');
  ok('17 Dec "Reserve my spot" → interested in the New Year Special', b.intent === 'interested' && /New Year Special/.test(b.reply) && /31 Dec/.test(b.reply) && b.response.lead_attributes.inf_offer_interest === 'reserve2027');
  b = await B('Lock my price', '2026-12-16');
  ok('a late "Lock my price" on 16 Dec gets the New Year Special, not the ended price', b.intent === 'interested' && /New Year Special/.test(b.reply) && !/22,222/.test(b.reply));
  b = await B('Know more', '2026-12-20');
  ok('"Know more" → live offer (Blueprint, start till 15 Jan), no AI', b.intent === 'offer' && /2027 Blueprint/.test(b.reply) && /15 Jan/.test(b.reply) && /31 Dec/.test(b.reply));
  b = await B('Renew now', '2026-12-18');
  ok('"Renew now" → renewal, +1 month on 18-month line, desk alerted, bot keeps chat', b.intent === 'renewal' && /18-month plan before 31 Dec/.test(b.reply) && /18-month renewal: \*₹33,000/.test(b.reply) && b.alert && !b.response.lead_attributes.inf_handoff);
  b = await B('Renew now', '2027-01-05');
  ok('renewal after 31 Dec has no expired bonus line', b.intent === 'renewal' && !/31 Dec/.test(b.reply));
  b = await B('Refer a friend', '2026-12-19');
  ok('"Refer a friend" → asks for name + number, alerts desk, bot keeps the chat', b.intent === 'referral' && /mobile number/.test(b.reply) && /10 Jan/.test(b.reply) && b.alert && !b.response.lead_attributes.inf_handoff);
  b = await B('Call me', '2026-12-15');
  ok('"Call me" button still → callback', b.intent === 'callback');
  b = await B('Stop promotions', '2026-12-15');
  ok('"Stop promotions" still → opt-out', b.intent === 'optout');
  // Batch B–D buttons (14 Dec templates)
  b = await B('Save my spot', '2026-12-29');
  ok('"Save my spot" → Day Zero sign-up with date, time, scan, reminder; desk alerted; no price', b.intent === 'dayzero_rsvp' && /Day Zero/.test(b.reply) && /1 January, 7:00 AM/.test(b.reply) && /31 Dec/.test(b.reply) && b.alert && !/₹/.test(b.reply) && b.response.lead_attributes.inf_dayzero === 'yes');
  b = await B('Gift a membership', '2026-12-23');
  ok('"Gift a membership" → asks receiver name/number + plan, payment link, handoff', b.intent === 'giftpass' && /mobile number/.test(b.reply) && /payment link/.test(b.reply) && b.alert && !b.response.lead_attributes.inf_handoff);
  b = await B('Join together', '2026-12-21');
  ok('"Join together" → asks partner details, both get Blueprint + joint PT, till 1 Jan, handoff', b.intent === 'together' && /both/.test(b.reply) && /joint PT/.test(b.reply) && /1 Jan/.test(b.reply) && !b.response.lead_attributes.inf_handoff);
  b = await B('Join now', '2027-01-02');
  ok('"Join now" on 2 Jan names the Day Zero joining bonus', b.intent === 'interested' && /Day Zero joining bonus/.test(b.reply));
  b = await B('Know more', '2026-12-15');
  ok('15 Dec "Know more": New Year Special, no Pre-Reno or ₹15,000', /New Year Special/.test(b.reply) && !/Pre-Renovation/.test(b.reply) && !/15,000/.test(b.reply));
  b = await B('pre renovation offer', '2026-12-15');
  ok('old Pre-Reno price asked → closed, desk will call, New Year Special shown, alert', b.intent === 'prereno' && /closed/.test(b.reply) && /New Year Special/.test(b.reply) && b.alert && !b.response.lead_attributes.inf_handoff);
  b = await B('Hi! I want to lock the New Year Special price.', '2026-12-28');
  ok('NY Special ad text before 31 Dec → price reply with the prices, no alert', b.intent === 'price' && /24,000/.test(b.reply) && !b.alert);
  b = await B('Hi! I want to lock the New Year Special price.', '2027-01-01');
  ok('NY Special ad text on 1 Jan → closed on 31 Dec, team will call, Day Zero shown, alert', b.intent === 'nyold' && /closed on \*31 Dec\*/.test(b.reply) && /Day Zero/.test(b.reply) && b.alert && !/24,000/.test(b.reply));
  b = await B('Hi! I want to lock my 2027 at Infinity before 31 Dec. Which plan suits me?', '2027-01-02');
  ok('"lock my 2027 before 31 Dec" on 2 Jan → closed reply', b.intent === 'nyold');
  b = await B('12 months 24000 wala plan chahiye', '2027-01-05');
  ok('₹24,000 quoted on 5 Jan → closed, Quit-Proof shown', b.intent === 'nyold' && /Quit-Proof/.test(b.reply));
  for (const [msg, want] of [['prise', 'price'], ['plans', 'price'], ['hy', 'greeting'], ['kab khulta hai', 'timings'], ['demo class', 'trial'], ['please call', 'callback'], ['admission lena hai', 'interested'], ['renew', 'renewal']]) {
    b = await B(msg, '2026-12-15');
    ok(`wording "${msg}" → ${want}`, want.split('|').includes(b.intent));
  }
  for (const btn of ['Join now', "I'm in", 'I’m in', 'Reserve my spot', 'Lock my price']) {
    b = await B(btn, '2026-12-20');
    ok(`"${btn}" → interested, desk alerted`, b.intent === 'interested' && b.alert);
  }
  {
    const ig = await handleMessage({ message: "I'll come in the evening", name: 'Riya', platform: 'instagram' }, { now: new Date('2027-01-02T12:00:00+05:30'), classifyImpl: async () => ({}) });
    ok('Instagram reply has no *bold* asterisks, short map link', !/\*/.test(ig.out.reply) && !/\*/.test(ig.out.response.data.body_text) && /eqiconic\.com\/map/.test(ig.out.reply));
  }
  b = await B('Get directions', '2026-12-31');
  ok('"Get directions" → address + map link', b.intent === 'location' && /Sector 86/.test(b.reply) && /eqiconic\.com\/map/.test(b.reply));
  b = await B("Can't make it", '2026-12-31');
  ok('"Can\'t make it" → keeps the scan open, asks for a new slot, alerts desk', b.intent === 'cant_make_it' && /new slot/.test(b.reply) && b.alert);
  b = await B('REPORT', '2027-01-01');
  ok('"REPORT" → coach explains the scan, handed to the desk', b.intent === 'scan_report' && /coach/.test(b.reply) && b.alert && !b.response.lead_attributes.inf_handoff);
  b = await B('Book first session', '2027-01-02');
  ok('"Book first session" → asks when, shows address, alerts desk', b.intent === 'book_session' && /first session/.test(b.reply) && /Sector 86/.test(b.reply) && b.alert);
  for (const btn of ['Call the gym', 'Call me now']) {
    b = await B(btn, '2026-12-31');
    ok(`"${btn}" → callback with the desk number`, b.intent === 'callback' && /99530 04008/.test(b.reply));
  }
  // New people messaging cold (Instagram / WhatsApp / ad click): instant replies, no AI
  for (const [msg, want] of [['Hi', 'greeting'], ['hello', 'greeting'], ['Hello! Can I get more info on this?', 'greeting'], ['any offer?', 'offer'],
      ['location', 'location'], ['address bhejo', 'location'], ['timing', 'timings'], ['are you open on sunday', 'timings'], ['is there free trial', 'trial'],
      ['zumba classes hai?', 'classes'], ['parking available?', 'facilities'], ['ok', 'thanks'], ['👍', 'thanks'], ['thank you', 'thanks'],
      ['I want to join', 'interested'], ['join karna hai', 'interested'], ['how much is the fee', 'price']]) {
    b = await B(msg, '2026-12-20');
    ok(`new person "${msg}" → ${want} (no AI)`, b.intent === want);
  }
  b = await B('Hi', '2026-12-20');
  ok('greeting shows the New Year Special as short bullets', /New Year Special\* — only till \*31 Dec\*\n✅ 3 months ₹12,000/.test(b.reply) && b.reply.length < 600);
  b = await B('price', '2026-12-20');
  ok('price reply is bullets, not one long paragraph', /\n✅ Start any day till 15 Jan\n/.test(b.reply) && b.reply.length < 650);
  b = await B('not interested in the offer', '2026-12-20');
  ok('"not interested in the offer" is still an opt-out', b.intent === 'optout');
  for (const r of ['book_session', 'cant_make_it', 'scan_report']) {
    const out = (await handleMessage({ intent: r, message: '' }, { now: at('2027-01-01'), classifyImpl: noAI })).out;
    ok(`${r} reply has no price`, !/₹|\d{2},\d{3}/.test(out.reply));
  }
  b = await B('Know more', '2027-01-02');
  ok('1–3 Jan → Day Zero window', /Day Zero/.test(b.reply) && /3 Jan/.test(b.reply));
  b = await B('Know more', '2027-01-07');
  ok('4–10 Jan → Quit-Proof promise', /16 times in your first 30 days/.test(b.reply) && /10 Jan/.test(b.reply));
}
console.log(`${pass}/${pass + fail} concierge checks passed`);
if (fail) process.exit(1);

// automated codes are ignored (no reply, no log); real enquiries still answered
{
  const { isAutomated, handleMessage: hm } = await import('../lib/concierge/index.js');
  const A = (await import('node:assert/strict')).default;
  A.ok(isAutomated('53979 is your Facebook confirmation code'));
  A.ok(isAutomated('Hi', '447710173736'));
  A.ok(isAutomated('Your OTP is 482913. Do not share it with anyone.'));
  A.ok(isAutomated('123456 is your WhatsApp verification code'));
  A.ok(!isAutomated('hi'));
  A.ok(!isAutomated('what is the code for the detox offer?'));
  A.ok(!isAutomated('I live in sector 86, house 1234, can I come at 6?'));
  A.ok(!isAutomated('my number is 9876543210 call me'));
  const r = await hm({ message: '53979 is your Facebook confirmation code', phone: '447710173736' }, { classifyImpl: async () => { throw new Error('AI must not be called'); } });
  A.equal(r.out.response.message, ''); A.equal(r.log, null);
  
console.log('automated-message checks passed');
}
