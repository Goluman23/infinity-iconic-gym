// Chat memory, repeats, frustration and the new answers (blueprint, PT, ladies, couple, plan length).
import { handleMessage } from '../lib/concierge/index.js';
import { setMemoryStore, mapStore } from '../lib/concierge/memory.js';
import { fastRules } from '../lib/concierge/rules.js';

let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) pass++; else { fail++; console.log('  ✗', name); } };
const noAi = async () => ({ intent: 'unclear', source: 'ai-off' });
const at = (d, h = 12) => new Date(`${d}T${String(h).padStart(2, '0')}:00:00+05:30`);
const say = (message, who, d = '2027-01-02', h = 12) => handleMessage({ message, name: who.name, phone: who.phone, platform: who.platform || 'whatsapp', leadId: who.leadId }, { now: at(d, h), classifyImpl: noAi });

setMemoryStore(mapStore());

// 1. Offer asked three times
{
  const p = { name: 'Rohit Sharma', phone: '919800000001' };
  let r = await say('hi', p);
  ok('1st "hi" → full welcome with the live offer', r.out.intent === 'greeting' && /Day Zero/.test(r.out.reply));
  r = await say('any offer?', p);
  ok('"any offer?" after the welcome → short offer_again, not the same block', r.out.intent === 'offer_again' && r.out.reply.length < 300 && /YES/.test(r.out.reply));
  r = await say('offer?', p);
  ok('offer asked again → short again', r.out.intent === 'offer_again');
  r = await say('offer kya hai', p);
  ok('offer asked a 3rd time → repeat: team will call, desk alert', r.out.intent === 'repeat' && r.out.alert && /call/.test(r.out.reply));
  ok('repeat row is marked for review', /review/.test(r.log.conversation['Caught by']));
}
// 2. Price twice, then picks a plan
{
  const p = { name: 'Neha', phone: '919800000002' };
  let r = await say('price?', p);
  ok('1st price → range + team shares exact price', r.out.intent === 'price' && /2,000–4,000/.test(r.out.reply));
  r = await say('fees kitni hai', p);
  ok('2nd price → quick answer asking 3, 6 or 12 months', r.out.intent === 'price_again' && /3, 6 ya 12|3, 6 or 12/.test(r.out.reply));
  r = await say('12 months', p);
  ok('"12 months" → plan_pick, exact price from team, desk alert', r.out.intent === 'plan_pick' && /12/.test(r.out.reply) && r.out.alert);
}
// 2b. Language carries over
{
  const p = { name: 'Sunita', phone: '919800000022' };
  await say('price kya hai', p);
  const r = await say('12 months', p);
  ok('"12 months" after Hinglish → Hinglish reply', r.out.intent === 'plan_pick' && /mahine ka plan/.test(r.out.reply));
}
// 3. Price after the welcome doesn't repeat the offer block
{
  const p = { name: 'Aman', phone: '919800000003' };
  await say('hello', p);
  const r = await say('price', p);
  ok('price after welcome → no second offer block', r.out.intent === 'price' && !/Day Zero joining bonus\* — only/.test(r.out.reply));
}
// 4. Frustration → person takes over
{
  const p = { name: 'Vikas', phone: '919800000004' };
  const r = await say('you keep sending the same reply', p);
  ok('"same reply" → frustrated, handoff + alert', r.out.intent === 'frustrated' && r.out.alert && r.out.response.lead_attributes.inf_handoff === 'yes');
}
// 5. Second greeting is short
{
  const p = { name: 'Priya', leadId: 'ig-55', platform: 'instagram' };
  await say('hi', p);
  const r = await say('hello', p);
  ok('Instagram 2nd greeting → "Hi again", no asterisks', r.out.intent === 'greeting_again' && /Hi again/.test(r.out.reply) && !/\*/.test(r.out.reply));
}
// 6. Memory expires after 24 h
{
  const p = { name: 'Karan', phone: '919800000006' };
  await say('hi', p, '2027-01-02');
  const r = await say('hi', p, '2027-01-04');
  ok('two days later → full welcome again', r.out.intent === 'greeting');
}
// 7. New answers
for (const [msg, want, re] of [
  ['what is the 2027 blueprint?', 'blueprint', /body-composition scan/],
  ['do you have ladies batch?', 'ladies', /female trainers/],
  ['female trainer hai kya', 'ladies', /female trainers|Female trainers/],
  ['couple membership for me and my wife', 'couple', /couple/i],
  ['do you have personal trainer', 'pt', /personal trainers/],
  ['is this a bot', 'frustrated', /real person|Sorry/],
]) {
  const r = await say(msg, { name: 'Test', phone: '9198000' + Math.floor(Math.random() * 1e5).toString().padStart(5, '0') });
  ok(`"${msg}" → ${want}`, r.out.intent === want && re.test(r.out.reply));
}
ok('"membership freeze karni hai" → member_service', fastRules('membership freeze karni hai').intent === 'member_service');
ok('"dost refer karna hai" → referral', fastRules('dost refer karna hai').intent === 'referral');
ok('Hinglish detected in "same reply kyun bhej rahe ho"', fastRules('same reply kyun bhej rahe ho').lang === 'hinglish');
ok('Hinglish detected in "6 mahine"', fastRules('6 mahine').lang === 'hinglish');
ok('"6 mahine" → plan_pick', fastRules('6 mahine').intent === 'plan_pick');
ok('"I want to join" still → interested', fastRules('I want to join').intent === 'interested');

// 8. No memory store → behaves as before
setMemoryStore(null);
{
  const p = { name: 'Solo', phone: '919800000009' };
  await say('hi', p);
  const r = await say('hi', p);
  ok('without a store the second "hi" is a normal welcome', r.out.intent === 'greeting');
}
console.log(`${pass}/${pass + fail} memory checks passed`);
if (fail) process.exit(1);
