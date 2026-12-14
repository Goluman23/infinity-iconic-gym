// Fast rules: catch the messages that matter most without calling the AI
// (instant, free, and the wording is always the approved one).
// If nothing matches, intent is '' and the AI classifies the message.
export function fastRules(message) {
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
    callback: /\b(call ?me|call back|callback|ring me|phone (kar|karo|karna|kijiye)|call (kar|karo|karna|kijiye|karein|karu|kar sakte)|mujhe call)\b/,
    visit: /\b(aa(u|o)nga|aa(u|o)ngi|aayenge|aaenge|aa (raha|rahi|rahe)|aata (hu|hoon)|aati (hu|hoon)|pahunch\w*|i'?ll come|we'?ll come|will come|i'?ll visit|we'?ll visit|will visit|will drop|i'?ll drop|drop (in|by)|come (by|over|today|tomorrow|in the)|coming (today|tomorrow|tonight|in the|at|on|this|next|around|by))\b/,
    human: /\b(human|real person|agent|manager|koi hai|baat kar(ni|na)|talk to (someone|the team|a person|team))\b/,
    timing: /\b(baje|timing|timings|time kya|kab (khul|band)|open|close)\b/,
    optout: /\b(stop|stop promotions|unsubscribe|not interested|no thanks|don'?t message|band karo|mat bhejo|nahi chahiye|interest nahi)\b/,
    interested: /^(yes+|yes please|yes,? i'?m interested|yes interested|i'?m interested|i am interested|interested|haan+|han|haan ji|ji haan|ji|ok interested|claim|claim offer|i want (this|the|that) offer|offer chahiye|mujhe offer chahiye|book (my|the) offer)[!. 👍🙂]*$/,
    price: /\b(price|prices|pricing|how much|fee|fees|kitn[aei]|cost|charges?|rate|package|membership (fee|cost|price))\b/,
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
    greet: /^(hi+|hii+|hey+|hello+|helo|hlo|hellow|namaste|namaskar|hii there|hi there|hello there|good (morning|afternoon|evening)|gm|hey there|yo)[!. 👋🙂🙏]*$/,
    adClick: /(more info|more information|info on this|details on this|know more about (this|the gym|membership)|tell me (more|about)|details (chahiye|bhejo|send)|send details|i want details)/,
    location: /\b(location|address|kaha(n)? (hai|ho|pe)|kidhar|where (is|are) (the gym|you|it)|which sector|map link|location bhejo|address bhejo)\b/,
    hours: /\b(timing|timings|time kya|kab (khul|band)|opening (time|hours)|closing time|gym hours|kitne baje (khul|band)|open (on )?(sunday|today|tomorrow)|are you open)\b/,
    offerQ: /\b(offer|offers|discount|deal|scheme|promo|new year special)\b/,
    classesQ: /\b(zumba|yoga|crossfit|hyrox|group class(es)?|ladies batch|female trainer|women batch|classes)\b/,
    facilitiesQ: /\b(parking|steam|shower|locker|changing room|air.?conditioned|facilities|amenities)\b/,
    complaintish: /\b(not|nahi|nhi|never|broken|issue|problem|dirty|bad|worst|rude|refund|cancel|complain|kharab|band (tha|hai)|working)\b/,
    trialQ: /\b(trial|free session|free trial|demo session|first session free|try (the gym|once))\b/,
    joinQ: /\b(i want to join|i wanna join|want to join|wanna join|join karna (hai|chahta|chahti)|join karni hai|membership (lena|leni) (hai|chahta|chahti)|interested in (joining|the membership|membership)|how (do|can) i join|ready to join)\b/,
    ack: /^(thanks?|thank you|thank u|thx|ty|tysm|shukriya|dhanyavad|ok+|okay|okk+|k|done|sure|great|nice|cool|👍|🙏|🙂|😊|👌|❤️|🔥)[!. 👍🙏🙂]*$/,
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
  else if (RX.interested.test(m) || RX.btnInterested.test(m)) intent = 'interested';
  else if (sharedPhone) { intent = 'phone_shared'; w = when(m.replace(/(?:\+?91[\s-]*)?[6-9](?:[\s-]*\d){9}/, ' ')); }
  else if (RX.callback.test(m)) intent = 'callback';
  else if (RX.visit.test(m)) { intent = 'visit_plan'; w = when(m); }
  else if (slotOnly(m)) { intent = 'visit_plan'; w = when(m); }
  else if (RX.human.test(m)) intent = 'human';
  else if (RX.joinQ.test(m)) intent = 'interested';
  else if (RX.price.test(m) && !RX.timing.test(m)) intent = 'price';
  // Quick answers only for short, plain questions; longer or unhappy messages go to the AI (complaint, specifics).
  else if (short && RX.trialQ.test(m)) intent = 'trial';
  else if (short && RX.offerQ.test(m)) intent = 'offer';
  else if (short && RX.location.test(m)) intent = 'location';
  else if (short && (RX.hours.test(m) || /^(timing|timings|time|hours)[?.!]*$/.test(m))) intent = 'timings';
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
