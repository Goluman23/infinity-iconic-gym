// Fast rules: catch the messages that matter most without calling the AI
// (instant, free, and the wording is always the approved one).
// If nothing matches, intent is '' and the AI classifies the message.
export function fastRules(message) {
  const m = (message || '').toLowerCase().replace(/\s+/g, ' ').trim();

  const HINGLISH = /\b(hai|hain|hu|hoon|kya|kal|aaj|subah|shaam|sham|raat|karo|karna|karu|mein|nahi|kitna|kitne|ji|bhai|aap|aapka|batao|chahiye|kaise|kab|wala|aaunga|aaungi|aayenge|aa raha|aa rahi|bhejo|bhejna|bhejiye|kyun|kyu|mahine|mahina|shukriya|dhanyavad|theek|accha|acha|haan|milega|milegi|rahe|raha|rahi)\b/;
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
    memberQ: /\b(freeze|unfreeze|pause my|refund|cancel my membership|transfer my membership|membership (freeze|transfer|cancel)|attendance|my trainer|trainer change|change (my )?trainer)\b/,
    referQ: /\b(refer|referral|refer karna|dost ko (laana|lana|join))\b/,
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
  else if (RX.memberQ.test(m) && !RX.complaintish.test(m.replace(/\b(refund|cancel|freeze)\b/g, ''))) intent = 'member_service';
  else if (RX.referQ.test(m) && m.split(' ').length <= 10) intent = 'referral';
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
