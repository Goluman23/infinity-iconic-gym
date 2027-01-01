import { offerAt, holidayNotice, memberOfferAt, DAY_ZERO } from '../calendar.js';
// Compose the reply from approved templates, decide whether to hand over
// to the team, and whether the front desk needs an alert.
// ─── Edit these when details change ───────────────────────────────────────
// Offer text and dates live in lib/calendar.js (one calendar for every channel).
const ADDRESS = '2nd Floor, Plot 4P, Main Bypass Road, above Mittal Foam House, near Amolik Chowk, Sector 86';
const MAP = 'https://www.google.com/maps/search/?api=1&query=INFINITY+GYM+BY+EQ+ICONIC&query_place_id=ChIJYTG1AgDdDDkRoW254Z2Ly4A';
const HOURS = 'Mon–Sat 5 AM–11 PM · Sun 12–9 PM';
const DESK = '+91 99530 04008';
// ──────────────────────────────────────────────────────────────────────────

export function compose(j, now = new Date()) {
  const H = j.lang === 'hinglish';
  // Visit time in Hinglish: "tomorrow evening at 6 PM" → "kal shaam 6 baje"
  const hiWhen = w => w.toLowerCase()
    .replace(/\btomorrow\b/, 'kal').replace(/\btoday\b/, 'aaj').replace(/\btonight\b/, 'aaj raat')
    .replace(/\bthis evening\b/, 'aaj shaam').replace(/\bthis morning\b/, 'aaj subah')
    .replace(/\bmorning\b/, 'subah').replace(/\bevening\b/, 'shaam').replace(/\bafternoon\b/, 'dopahar').replace(/\bnight\b/, 'raat')
    .replace(/\bat (\d{1,2}(?::\d{2})?)\s*(am|pm)?/, (_, t) => t + ' baje')
    .replace(/\bafter (\d{1,2}(?::\d{2})?)\s*(am|pm)?/, (_, t) => t + ' baje ke baad').replace(/\b(?:around|by|before) (\d{1,2}(?::\d{2})?)\s*(am|pm)?/, (_, t) => t + ' baje tak')
    .replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend)\b/, d => d[0].toUpperCase() + d.slice(1) + ' ko');
  const WHEN = j.when ? (H ? hiWhen(j.when).replace(/^(subah|shaam|dopahar|raat)$/, '$1 ko') : j.when) : '';
  const OFFER = offerAt(now, H ? 'hinglish' : 'en');
  const offerLive = !!OFFER;
  const first = (j.name || '').split(' ')[0];
  const hasPhone = /\d{10}/.test(j.phone || '');
  const hoursNote = j.hoursConflict
    ? (H ? `\n\nℹ️ Ek chhota note: hamare timings ${HOURS} hain — team aapke liye sahi time set kar degi.`
         : `\n\nℹ️ Quick note: we're open ${HOURS} — the team will help you pick a time that works.`)
    : '';
  // Offer as a short block: name + end date, then bullet lines (easy to read on a phone).
  const offerBlock = !offerLive ? '' : OFFER.bullets
    ? `${OFFER.emoji} *${OFFER.name}* — ${H ? `sirf *${OFFER.endLabel}* tak` : `only till *${OFFER.endLabel}*`}\n${OFFER.bullets.join('\n')}`
    : (H ? `${OFFER.emoji} *${OFFER.text}* — sirf *${OFFER.endLabel}* tak.` : `${OFFER.emoji} *${OFFER.text}* — only till *${OFFER.endLabel}*.`);
  const offerLine = offerLive ? `\n\n${offerBlock}` : '';
  const HOLI = holidayNotice(now, H ? 'hinglish' : 'en');
  const holiLine = HOLI ? `\n\n${HOLI}` : '';
  const place = `📍 ${ADDRESS}\n🗺️ ${MAP}\n🕔 ${HOURS}${HOLI ? '\n' + HOLI : ''}`;
  const MENU_HINT = H
    ? 'Bas likhiye: *price*, *offer*, *location*, *timings* — ya bataiye aap kab aana chahenge 🙂'
    : 'Just type *price*, *offer*, *location* or *timings* — or tell us when you\'d like to drop in 🙂';

  // Never let a written reply contain a price.
  const hasPrice = s => /₹|\brs\.?\s*\d|\binr\b|\d[\d,]{2,}\s*(\/-|rupees|per month|a month|\/month|pm\b)/i.test(s);

  const T = {
    visit_plan: () => (H
      ? `Shukriya batane ke liye${WHEN ? ` ki aap *${WHEN}* aa rahe hain` : ' ki aap gym aa rahe hain'} 🙌\n\nFront desk par hamare executive aapka welcome karenge, gym ka tour denge aur membership options aur pricing aaram se samjhayenge.\n\n${place}\n\nPehle call par baat karni ho? Bas *CALL ME* likh dijiye.`
      : `Thank you for letting us know${j.when ? ` you'll drop in *${j.when}*` : ' you\'ll drop in'} 🙌\n\nOne of our executives will be at the front desk to welcome you, show you around the gym and help you with membership options and pricing.\n\n${place}\n\nWould you like to speak on a call first? Just type *CALL ME*.`) + hoursNote,
    interested: () => offerLive
      ? (H ? `Badhiya${first ? ' ' + first : ''}! 🎉 Aapka *${OFFER.name}* hum hold kar rahe hain — hamari team jaldi aapko call karke ${OFFER.pricesQuoted ? 'plan confirm karegi' : 'plan aur exact price batayegi'}.\n\n⏳ Offer *${OFFER.endLabel}* tak${OFFER.key === 'detox' ? ' aur sirf pehli 30 memberships ke liye' : ''}.\n\nPehle gym dekhna hai? Bataiye kab aayenge — pehla session free hai. Abhi baat karni ho to *${DESK}*.`
           : `Great choice${first ? ', ' + first : ''}! 🎉 We're holding your *${OFFER.name}* — our team will call you shortly ${OFFER.pricesQuoted ? 'to confirm your plan' : 'with the right plan and exact price'}.\n\n⏳ Valid till *${OFFER.endLabel}*${OFFER.key === 'detox' ? ' and only for the first 30 memberships' : ''}.\n\nWant to see the gym first? Tell us when you'd like to drop in — your first session is free. Or call *${DESK}* now.`)
      : (H ? `Shukriya${first ? ' ' + first : ''} 🙌 Hamari team aapko jaldi call karegi. Abhi baat karni ho to *${DESK}*.`
           : `Thanks${first ? ', ' + first : ''} 🙌 Our team will call you shortly. Prefer to call now? *${DESK}*.`),
    callback: () => hasPhone
      ? (H ? `Zaroor 📞 Hamari team isi number par aapko jaldi call karegi. Koi khaas time ho to likh dijiye (jaise *aaj 6 baje*).\n\nAbhi baat karni ho? *${DESK}* (${HOURS}).`
           : `Of course 📞 Our team will call you on this number shortly. If a particular time suits you, just type it (e.g. *today 6 PM*).\n\nPrefer to call now? *${DESK}* (${HOURS}).`)
      : (H ? `Zaroor 📞 Apna *mobile number* aur call ka sahi *time* likh dijiye — hamari team aapko call karegi.\n\nAbhi baat karni ho? *${DESK}* (${HOURS}).`
           : `Of course 📞 Just type your *mobile number* and a good *time* — our team will call you.\n\nPrefer to call now? *${DESK}* (${HOURS}).`),
    phone_shared: () => H
      ? `Shukriya${first ? ' ' + first : ''} 🙌 Number mil gaya — hamari team${WHEN ? ` *${WHEN}*` : ' jaldi'} aapko call karegi.\n\nTab tak koi sawaal ho to yahin likhiye.`
      : `Thanks${first ? ' ' + first : ''} 🙌 Got your number — our team will call you${j.when ? ` *${j.when}*` : ' shortly'}.\n\nAnything you'd like to know meanwhile? Just ask here.`,
    price: () => (offerLive && OFFER.pricesQuoted) ? (H
      ? `Accha sawaal 🙂 Abhi chal raha hai:\n\n${offerBlock}\n\nHar plan mein physio support, body-composition scan, steam, valet parking aur mahine ki 50+ group classes.\n\nYe price lock karna hai? *YES* likhiye, ya bataiye kab *free session* ke liye aayenge 💪`
      : `Great question 🙂 Here's what's on right now:\n\n${offerBlock}\n\nEvery plan includes physio support, body-composition scans, steam, valet parking and 50+ group classes a month.\n\nWant to lock this price? Type *YES* — or tell us when you'd like to drop in for a *free session* 💪`)
      : (H
      ? `Accha sawaal 🙂 Hamari membership lagbhag *₹2,000–4,000 mahina (+ 5% GST)* padti hai — exact price aapke plan, duration aur add-ons (personal training, physio, couple/family pass) par depend karti hai.`
      : `Great question 🙂 Our memberships work out to roughly *₹2,000–4,000 a month (+ 5% GST)* — the exact price depends on your plan, duration and what you'd like included (personal training, physio, couple or family passes).`)
      + offerLine
      + (H ? `\n\nSahi plan sahi price par mile, isliye exact pricing hamari team personally batati hai — call par, chat par, ya jab aap *free session* ke liye aayein 💪 *CALL ME* likhiye ya bataiye kab aayenge.`
           : `\n\nTo make sure you get the right plan at the best price, our team shares exact pricing personally — on a quick call or when you drop in for your *free session* 💪 Type *CALL ME*, or tell us when you'd like to visit.`),
    offer: () => offerLive
      ? (H ? `${offerBlock}\n\nHar plan mein physio support, body-composition scan, steam, valet parking aur mahine ki 50+ group classes. Couple aur family pass par aur bachat.\n\n${OFFER.pricesQuoted ? 'Ye price lock karna hai? *YES* likhiye' : 'Exact price ke liye *CALL ME* likhiye'}, ya bataiye kab *free session* ke liye aayenge 💪`
           : `${offerBlock}\n\nEvery plan includes physio support, body-composition scans, steam, valet parking and 50+ group classes a month. Couple and family passes save even more.\n\n${OFFER.pricesQuoted ? 'Want to lock this price? Type *YES*' : 'For exact pricing, type *CALL ME*'} — or tell us when you'd like to drop in for a *free session* 💪`)
      : (H ? `Abhi koi chalu offer nahi hai, par nayi membership par team ke paas hamesha kuch na kuch hota hai 🙂 *CALL ME* likhiye, ya bataiye kab *free session* ke liye aayenge.`
           : `There's no running offer right now, but the team always has something for new members 🙂 Type *CALL ME*, or tell us when you'd like to drop in for a *free session*.`),
    location: () => (H ? `Hum yahan hain 👇\n\n${place}\n🚗 Valet parking\n\nKabhi bhi aaiye — pehla session free hai 🙂`
                       : `Here's where to find us 👇\n\n${place}\n🚗 Valet parking at the door\n\nCome by anytime — your first session is free 🙂`),
    timings: () => (H ? `🕔 Hum *Mon–Sat subah 5 – raat 11* aur *Sunday 12 – 9* khule rehte hain — morning, evening aur weekend batches.\n\n📍 ${ADDRESS}\n\nBataiye kab aayenge — pehla session free hai 🙂`
                      : `🕔 We're open *Mon–Sat 5 AM – 11 PM* and *Sunday 12 – 9 PM* — morning, evening and weekend batches.\n\n📍 ${ADDRESS}\n\nTell us when you'd like to drop in — your first session is free 🙂`) + holiLine,
    classes: () => (H ? `🔥 *HYROX aur rooftop CrossFit*\n💃 *Mahine ki 50+ group classes* — Zumba, yoga, functional, ladies-only batches female trainers ke saath\n🧑‍⚕️ *Personal training, diet aur in-house physio*\n\nEk class free try karni hai? Bataiye kab aayenge 💪`
                      : `🔥 *HYROX & rooftop CrossFit*\n💃 *50+ group classes a month* — Zumba, yoga, functional, ladies-only batches with female trainers\n🧑‍⚕️ *Personal training, diet & in-house physio*\n\nWant to try a class free? Tell us when you'd like to come 💪`),
    facilities: () => (H ? `✨ 10,000 sq ft premium gym — strength, cardio, functional aur rooftop zone.\n🧖 Steam, showers, lockers, changing rooms · ❄️ fully AC · 🚗 valet parking.\n\nKhud dekhiye — pehla session free hai. Bataiye kab aayenge 🙂`
                         : `✨ 10,000 sq ft of premium kit — strength, cardio, functional and a rooftop zone.\n🧖 Steam, showers, lockers and changing rooms · ❄️ fully air-conditioned · 🚗 valet parking.\n\nBest seen in person — your first session is free. When would you like to come? 🙂`),
    renewal: () => {
      const r = memberOfferAt('renew18', now, H ? 'hinglish' : 'en');
      const price = r && r.price ? (H ? `\n💳 18 mahine ka renewal: *${r.price}*` : `\n💳 18-month renewal: *${r.price}*`) : '';
      return H
        ? `Shukriya${first ? ' ' + first : ''} 💪 Hamari membership desk aapko jaldi call karke renewal options batayegi.${r ? `\n\n🎁 *${r.text}*.${price}` : ''}\n\nAbhi baat karni ho to *${DESK}*.`
        : `Thanks${first ? ', ' + first : ''} 💪 Our membership desk will call you shortly with your renewal options.${r ? `\n\n🎁 *${r.text}*.${price}` : ''}\n\nPrefer to call now? *${DESK}*.`;
    },
    referral: () => {
      const r = memberOfferAt('referral2027', now, H ? 'hinglish' : 'en');
      return H
        ? `Bahut badhiya${first ? ' ' + first : ''} 🙌 Apne dost ka *naam* aur *mobile number* yahin bhej dijiye — hamari team unhe invite karegi.${r ? `\n\n🎁 ${r.text}.` : ''}\n\nYa unhe desk par aapka naam batane ko kahiye.`
        : `Love that${first ? ', ' + first : ''} 🙌 Just send your friend's *name* and *mobile number* here and our team will invite them.${r ? `\n\n🎁 ${r.text}.` : ''}\n\nOr ask them to mention your name at the desk.`;
    },
    // Day Zero / gift-pass / together template buttons
    dayzero_rsvp: () => (H ? `Aapki jagah pakki${first ? ' ' + first : ''} 🎆 *Day Zero* — *${DAY_ZERO.dateLabel}, ${DAY_ZERO.time}*.\n\n✅ Saal ki shuruaat ek group workout se\n✅ Sabke liye free body-composition scan\n✅ Dost ko saath laaiye — bas uska naam yahin likh dijiye\n\n31 Dec ko hum reminder bhejenge.\n\n📍 ${ADDRESS}`
                           : `You're on the list${first ? ', ' + first : ''} 🎆 *Day Zero* — *${DAY_ZERO.dateLabel}, ${DAY_ZERO.time}*.\n\n✅ An early group workout to kick off the year\n✅ A free body-composition scan for everyone\n✅ Bring a friend — just send their name here\n\nWe'll send you a reminder on 31 Dec.\n\n📍 ${ADDRESS}`),
    giftpass: () => (H ? `Kya khoobsurat gift hai${first ? ' ' + first : ''} 🎁 Bas yeh bhej dijiye:\n1️⃣ Jinhe gift karna hai unka *naam* aur *mobile number*\n2️⃣ Kaunsa plan (3, 6 ya 12 mahine)\n\nHamari team aapko call karke payment link bhejegi, aur hum unhe aapke naam se personal message bhejenge. Woh 1 Jan se kabhi bhi start kar sakte hain.`
                       : `What a lovely gift${first ? ', ' + first : ''} 🎁 Just send us:\n1️⃣ The *name* and *mobile number* of the person you're gifting\n2️⃣ Which plan (3, 6 or 12 months)\n\nOur team will call you with a secure payment link, and we'll send them a personal message from you. They can start any day from 1 Jan.`),
    together: () => (H ? `Saath mein fit — badhiya${first ? ' ' + first : ''} 💪 Apne partner, sibling, parent ya dost ka *naam* aur *mobile number* yahin bhejiye.\n\nAap *dono* ko milega 2027 Blueprint aur har mahine ek joint PT session. Hamari team couple/family plan ke saath aapko call karegi — offer *1 Jan* tak.`
                       : `Training together — love it${first ? ', ' + first : ''} 💪 Send your partner's, sibling's, parent's or friend's *name* and *mobile number* here.\n\nYou *both* get the 2027 Blueprint and a joint PT session every month. Our team will call you with the couple/family plan — available till *1 Jan*.`),
    cant_make_it: () => (H ? `Koi baat nahi${first ? ' ' + first : ''} 🙏 Aapka free body-composition scan pending rahega — bataiye kab aa sakte hain, hum naya slot rakh denge.\n\n🕔 ${HOURS}`
                           : `No problem${first ? ', ' + first : ''} 🙏 Your free body-composition scan stays open — just tell us when suits you and we'll set a new slot.\n\n🕔 ${HOURS}`),
    scan_report: () => (H ? `Shukriya${first ? ' ' + first : ''} 💪 Hamare coach aapka scan report yahin samjhayenge aur batayenge pehle kis par focus karna hai — jaldi reply karenge.\n\nAbhi baat karni ho to *${DESK}*.`
                          : `Thanks${first ? ', ' + first : ''} 💪 One of our coaches will walk you through your scan here and tell you what to focus on first — they'll reply shortly.\n\nPrefer a call? *${DESK}*.`),
    book_session: () => (H ? `Swagat hai${first ? ' ' + first : ''} 🎁 Bataiye aap kab aana chahenge (jaise *kal shaam 7 baje*) — hum aapka pehla session aur gym tour ready rakhenge.\n\n${place}`
                           : `Welcome${first ? ', ' + first : ''} 🎁 Tell us when you'd like to come in (e.g. *tomorrow 7 PM*) and we'll have your first session and gym tour ready.\n\n${place}`),
    member_service: () => (H ? `Infinity family ka hissa banne ke liye shukriya 💪 Main ye hamari membership desk ko de raha hoon — woh yahin jaldi reply karenge.\n\nUrgent ho to call karein: *${DESK}*.`
                             : `Thanks for being part of Infinity 💪 I'm passing this to our membership desk — they'll reply here shortly.\n\nUrgent? Call *${DESK}*.`),
    complaint: () => (H ? `Iske liye sach mein maafi chahte hain 🙏 Maine ye seedha hamare manager ko bhej diya hai — woh yahin jaldi aapse baat karenge.\n\nUrgent ho to: *${DESK}*.`
                        : `We're really sorry about this 🙏 I've passed it straight to our manager — they'll get back to you here shortly.\n\nIf it's urgent, please call *${DESK}*.`),
    human: () => (H ? `Zaroor 🙌 Team ko bata diya hai — koi yahin jaldi reply karega (${HOURS}).\n\nJaldi ho to call karein: *${DESK}*.`
                    : `Sure 🙌 I've let the team know — someone will reply right here shortly (${HOURS}).\n\nIn a hurry? Call *${DESK}*.`),
    greeting: () => (H ? `Namaste${first ? ' ' + first : ''} 👋 *Infinity Iconic* mein swagat hai — Sector 86 ka 10,000 sq ft premium gym.${offerLine}\n\n${MENU_HINT}`
                       : `Hey${first ? ' ' + first : ''} 👋 Welcome to *Infinity Iconic* — Sector 86's 10,000 sq ft premium gym.${offerLine}\n\n${MENU_HINT}`),
    optout: () => (H ? `Theek hai${first ? ' ' + first : ''} 🙏 Ab aapko offers ke messages nahi bhejenge. Kabhi free session chahiye ho to bas *hi* likhiye.`
                     : `Done${first ? ', ' + first : ''} 🙏 You won't get any more offers from us. If you ever want a free session, just say *hi*.`),
    prereno: () => (H
      ? `Haan ji${first ? ' ' + first : ''} 🙂 Pre-Renovation Offer ab band ho chuka hai — par aap pareshan na hon, hamari team aapko jaldi call karke dekhegi ki aapke liye best kya ho sakta hai.${offerLive ? `\n\nAbhi chal raha hai:\n\n${offerBlock}` : ''}\n\nAbhi baat karni ho to *${DESK}*.`
      : `Thanks for asking${first ? ', ' + first : ''} 🙂 The Pre-Renovation Offer has now closed — but don't worry, our team will call you shortly to see what we can do for you.${offerLive ? `\n\nHere's what's on right now:\n\n${offerBlock}` : ''}\n\nPrefer to call now? *${DESK}*.`),
    nyold: () => (H
      ? `Shukriya${first ? ' ' + first : ''} 🙂 New Year Special *31 Dec* ko band ho gaya — par aap pareshan na hon, hamari team aapko jaldi call karke dekhegi ki aapke liye best kya ho sakta hai.${offerLive ? `\n\nAbhi chal raha hai:\n\n${offerBlock}` : ''}\n\nAbhi baat karni ho to *${DESK}*.`
      : `Thanks for asking${first ? ', ' + first : ''} 🙂 The New Year Special closed on *31 Dec* — but don't worry, our team will call you shortly to see what we can do for you.${offerLive ? `\n\nHere's what's on right now:\n\n${offerBlock}` : ''}\n\nPrefer to call now? *${DESK}*.`),
    trial: () => (H ? `Haan ji${first ? ' ' + first : ''} 🙌 Aapka *pehla session free* hai — gym tour, ek workout aur hamare trainer se baat.\n\nBas bataiye kab aana chahenge (jaise *kal shaam 7 baje*).\n\n📍 ${ADDRESS}\n🕔 ${HOURS}`
                     : `Yes${first ? ', ' + first : ''} 🙌 Your *first session is free* — a tour, a workout and a chat with our trainer.\n\nJust tell us when you'd like to come (e.g. *tomorrow 7 PM*).\n\n📍 ${ADDRESS}\n🕔 ${HOURS}`),
    thanks: () => (H ? `Aapka swagat hai 🙌 Kabhi bhi zarurat ho, hum yahin hain. Bas bataiye kab aana chahenge 🙂`
                     : `Anytime 🙌 We're here whenever you need us — just tell us when you'd like to drop in 🙂`),
    other_question: () => {
      const r = (j.aiReply || '').trim();
      if (hasPrice(r)) return T.price();   // it was really a price question — give the approved range
      if (!r) return T.unclear();
      return r + (H ? `\n\nKhud dekhna ho to bataiye kab aayenge — pehla session free hai 🙂` : `\n\nWant to see it for yourself? Tell us when you'd like to drop in — your first session is free 🙂`);
    },
    unclear: () => (H ? `Hey 👋 Main yahan madad ke liye hoon. ${MENU_HINT}\n\nTeam se baat karni ho to *human* likhiye.`
                      : `Hey 👋 Here's how I can help. ${MENU_HINT}\n\nTo chat with our team, type *human*.`),
  };

  // While the New Year Special runs, quoting it is just a price ask; from 1 Jan it gets the "closed, team will call" reply.
  const asked = j.intent === 'nyold' && OFFER && OFFER.key === 'reserve2027' ? 'price' : j.intent;
  const intent = T[asked] ? asked : 'unclear';
  const message = T[intent]();
  // referral stays with the bot (it asks for the friend's number next); renewal goes to the desk.
  // Only these move the chat to the team inbox (bot goes quiet there until someone clicks End Chat). Everything else
  // alerts the desk by email but the bot keeps answering, so chats don't get stuck with nobody replying.
  const HANDOFF = ['member_service', 'complaint', 'human'];
  const ALERT = ['interested', 'visit_plan', 'callback', 'phone_shared', 'renewal', 'referral', 'member_service', 'complaint', 'human', 'scan_report', 'cant_make_it', 'book_session', 'dayzero_rsvp', 'giftpass', 'together', 'prereno', 'nyold'];

  const lead_attributes = {
    inf_intent: intent,
    inf_lang: j.lang,
    inf_last_msg: (j.message || '').slice(0, 200),
    ...(j.when ? { inf_visit_when: j.when } : {}),
    ...(j.sharedPhone ? { inf_callback_number: j.sharedPhone } : {}),
    ...(HANDOFF.includes(intent) ? { inf_handoff: 'yes' } : {}),
    ...(intent === 'optout' ? { inf_optout: 'yes' } : {}),
    ...(intent === 'interested' ? { inf_offer_interest: OFFER ? OFFER.key : 'yes' } : {}),
    ...(intent === 'dayzero_rsvp' ? { inf_dayzero: 'yes' } : {}),
    ...(intent === 'giftpass' ? { inf_offer_interest: 'giftpass' } : {}),
    ...(intent === 'together' ? { inf_offer_interest: 'together2027' } : {}),
  };

  return {
    intent,
    reply: message,
    alert: ALERT.includes(intent),
    // What EasySocial reads: "message" for the Webhook (n8n) node, "data.body_text" for API Basic Message.
    response: { message, last_response: message, lead_attributes, data: { body_text: message } },
  };
}
