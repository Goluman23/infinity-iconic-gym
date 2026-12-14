// Named EasySocial API campaigns you can add lists to by saying the name ("add this list to festive video").
// Each entry: id (also the key in ES_CAMPAIGNS, which holds the cURL spec EasySocial generates for the
// "Broadcast → Create API" campaign), a display name, aliases you might say, the WhatsApp template it uses,
// who may receive it (rule: offer | winback | members — see lib/contacts.js), when it stops accepting
// contacts, and earlier campaigns whose recipients must not get it again.
export const CAMPAIGN_REGISTRY = [
  {
    id: 'festive_video',
    name: 'Infinity Festive Offer – Video',
    aliases: ['festive video', 'festive offer video', 'infinity festive offer', 'festive offer', 'video offer', 'diwali video'],
    template: 'infinity_festive_video_offer',
    rule: 'offer',
    ends: '2026-11-10T23:59:59+05:30',
    excludeCampaigns: ['festive_100_test', 'festive_api'],
  },
  {
    // EasySocial campaign "Festive offer API" (Create API, made by the client 3 Nov 2026). Lists are added in batches.
    id: 'festive_api',
    name: 'Festive offer API',
    aliases: ['festive offer api', 'festive api', 'festive offer api campaign', 'api campaign'],
    template: 'set in EasySocial (Festive offer API campaign)',
    rule: 'offer',
    ends: '2026-11-10T23:59:59+05:30',
    excludeCampaigns: ['festive_100_test', 'festive_video'],
    // Overrides the matching fields in the ES_CAMPAIGNS body, so the offer timer follows `ends` without editing the secret.
    bodyOverride: { expiration_time_ms: String(Date.parse('2026-11-10T23:59:59+05:30')) },
  },
  {
    // EasySocial campaign "After festive detox" (Create API, 11 Nov 2026): the client's Infinity Detox Offer with the poster.
    // Sent to everyone who got the festive offer. EasySocial gives each API campaign its own key, so the send spec
    // lives in ES_CAMPAIGNS.after_festive_detox (added by the client in Vercel); es below is only a fallback.
    id: 'after_festive_detox',
    name: 'After festive detox',
    aliases: ['after festive detox', 'detox', 'detox offer', 'infinity detox offer', 'detox campaign', 'after festive detox campaign'],
    template: 'infinity_after_festive_detox', // approved by Meta 13 Nov 2026; EasySocial campaign 23779
    rule: 'offer',
    ends: '2026-11-25T23:59:59+05:30', // Detox ended early (client, 26 Nov 2026): replaced by the Pre-Renovation Offer
    excludeCampaigns: [],
    es: {
      from: 'festive_api', campaignId: '23779', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', header1: 'https://api.eqiconic.com/media/infinity-detox-offer.jpg', name: '{{first_name}}' },
    },
  },
  {
    // Pre-Renovation Offer (client, 26 Nov 2026): EasySocial API campaign 24157, template approved by Meta 26 Nov.
    // Uses the same EasySocial account key as after_festive_detox (derivedSpec), so no new Vercel key is needed.
    id: 'pre_renovation_offer',
    name: 'Pre-Renovation Offer API',
    aliases: ['pre renovation offer', 'pre-renovation offer', 'prereno', 'renovation offer', 'pre renovation', 'pre renovation offer api'],
    template: 'infinity_prereno_offer_nov26', // approved by Meta 26 Nov 2026; EasySocial template 36408, campaign 24157
    rule: 'offer',
    ends: '2026-12-15T23:59:59+05:30', // said "till 30 Nov" first; extended to 10 Dec (26 Nov), then finally 15 Dec (4 Dec)
    excludeCampaigns: [],
    es: {
      from: 'after_festive_detox', campaignId: '24157', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', header1: 'https://api.eqiconic.com/media/infinity-prereno-offer.jpg', name: '{{first_name}}' },
    },
  },
  {
    // Same Pre-Renovation Offer, template copy that says "Only till 10 Dec" (approved 4 Dec 2026); EasySocial API campaign 24360.
    // Used for the IG/EQI register leads Oct 2025 – Jan 2026 (client, 4 Dec). Spec lives in ES_CAMPAIGNS.pre_renovation_offer_dec10.
    id: 'pre_renovation_offer_dec10',
    name: 'Pre-Renovation Offer API (10 Dec)',
    aliases: ['pre renovation offer 10 dec', 'prereno dec10', 'pre-renovation offer api (10 dec)'],
    template: 'infinity_prereno_offer_dec10',
    rule: 'offer',
    ends: '2026-12-15T23:59:59+05:30',
    excludeCampaigns: ['pre_renovation_offer'],
  },
  {
    // Same Pre-Renovation Offer, template copy that says "Only till 15 Dec" (approved Dec 2026); EasySocial API campaign 24525.
    // Used for the IG/EQI register leads Jun–Sep 2025 (client, 12 Dec). Spec lives in ES_CAMPAIGNS.pre_renovation_offer_dec15.
    id: 'pre_renovation_offer_dec15',
    name: 'Pre-Renovation Offer API (15 Dec)',
    aliases: ['pre renovation offer 15 dec', 'prereno dec15', 'pre-renovation offer api (15 dec)'],
    template: 'infinity_prereno_offer_dec15',
    rule: 'offer',
    ends: '2026-12-15T23:59:59+05:30',
    excludeCampaigns: ['pre_renovation_offer', 'pre_renovation_offer_dec10'],
  },
  // ── Dec 2026 – Jan 2027 campaign · Batch A (templates confirmed by the client 14 Dec 2026) ──
  // Each reuses the EasySocial account key (es.from). Templates approved by Meta and API campaigns created 14 Dec 2026:
  // lastday 24531 · reserve2027 24532 · renew2027 24533 · renew2027_nodate 24534 · referral2027 24535 (template id 4510).
  {
    id: 'lastday_dec15',
    name: 'Last Day – Pre-Renovation',
    aliases: ['last day', 'lastday', 'last day offer', 'pre renovation last day', 'infinity lastday'],
    template: 'infinity_lastday', // header image: infinity-lastday.jpg
    rule: 'offer',
    ends: '2026-12-15T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24531', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', header1: 'https://api.eqiconic.com/media/infinity-lastday.jpg', name: '{{first_name}}' } },
  },
  {
    id: 'reserve2027',
    name: 'Reserve Your 2027',
    aliases: ['reserve 2027', 'reserve your 2027', 'reserve', 'infinity reserve2027', 'phase 2'],
    template: 'infinity_reserve2027', // header image: infinity-reserve2027.jpg
    rule: 'offer',
    ends: '2026-12-31T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24532', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', header1: 'https://api.eqiconic.com/media/infinity-reserve2027.jpg', name: '{{first_name}}' } },
  },
  {
    // Text-only template with the member's end date as {{2}}: each contact needs end_date (e.g. "15 Feb 2027").
    id: 'renew2027',
    name: 'Renew early for 2027',
    aliases: ['renew 2027', 'renewal', 'renew early', 'infinity renew2027'],
    template: 'infinity_renew2027',
    rule: 'members_marketing',
    ends: '2026-12-31T23:59:59+05:30',
    excludeCampaigns: ['renew2027_nodate'],
    needs: ['end_date'],
    es: { from: 'after_festive_detox', campaignId: '24533', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', body2: '{{end_date}}', name: '{{first_name}}' } },
  },
  {
    id: 'renew2027_nodate',
    name: 'Renew early for 2027 (no date)',
    aliases: ['renew 2027 no date', 'renewal no date', 'renew nodate', 'infinity renew2027 nodate'],
    template: 'infinity_renew2027_nodate',
    rule: 'members_marketing',
    ends: '2026-12-31T23:59:59+05:30',
    excludeCampaigns: ['renew2027'],
    es: { from: 'after_festive_detox', campaignId: '24534', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', name: '{{first_name}}' } },
  },
  {
    id: 'referral2027',
    name: 'Bring a friend into 2027',
    aliases: ['referral 2027', 'referral', 'refer a friend', 'bring a friend', 'infinity referral2027'],
    template: 'infinity_referral2027', // header image: infinity-referral2027.jpg
    rule: 'members_marketing',
    ends: '2027-01-10T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24535', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', header1: 'https://api.eqiconic.com/media/infinity-referral2027.jpg', name: '{{first_name}}' } },
  },
  // ── Batch B–D + New Year Special (14 Dec 2026). Fill campaignId/templateId + ES_CAMPAIGN_KEYS once Meta approves. ──
  {
    // Prices + Accountability Promise (client brief 14 Dec). winback = everyone who is not an active member (leads + lapsed).
    id: 'nyspecial',
    name: 'New Year Special',
    aliases: ['new year special', 'ny special', 'nyspecial', 'new year offer', 'infinity nyspecial'],
    template: 'infinity_nyspecial',
    rule: 'winback',
    ends: '2026-12-31T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24551', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', header1: 'https://api.eqiconic.com/media/infinity-nyspecial.jpg', name: '{{first_name}}' } },
  },
  {
    id: 'together2027',
    name: 'Join together in 2027',
    aliases: ['together 2027', 'join together', 'couple', 'train together', 'infinity together2027'],
    template: 'infinity_together2027',
    rule: 'winback',
    ends: '2027-01-01T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24552', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', header1: 'https://api.eqiconic.com/media/infinity-together2027.jpg', name: '{{first_name}}' } },
  },
  {
    id: 'giftpass_offer',
    name: 'Gift a 2027 membership',
    aliases: ['gift pass', 'giftpass', 'gift a membership', 'infinity giftpass offer'],
    template: 'infinity_giftpass_offer',
    rule: 'members_marketing',
    ends: '2027-01-01T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24553', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', header1: 'https://api.eqiconic.com/media/infinity-giftpass-offer.jpg', name: '{{first_name}}' } },
  },
  {
    // One-to-one: each row needs gifter (buyer first name) and code. Send only to receivers the buyer confirmed.
    id: 'giftpass_delivery',
    name: 'Gift pass delivery',
    aliases: ['gift delivery', 'giftpass delivery', 'deliver gift'],
    template: 'infinity_giftpass_delivery',
    rule: 'direct',
    ends: '2027-01-15T23:59:59+05:30',
    excludeCampaigns: [],
    needs: ['gifter', 'code'],
    es: { from: 'after_festive_detox', campaignId: '24557', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', body2: '{{gifter}}', body3: '{{code}}', header1: 'https://api.eqiconic.com/media/infinity-giftpass-delivery.jpg', name: '{{first_name}}' } },
  },
  {
    // TODO(client): confirm the Day Zero start time (body2) before 29 Dec.
    id: 'dayzero_invite',
    name: 'Day Zero invite',
    aliases: ['day zero', 'dayzero', 'day zero invite', 'infinity dayzero invite'],
    template: 'infinity_dayzero_invite',
    rule: 'all_marketing',
    ends: '2026-12-31T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24554', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', body2: '7:00 AM', header1: 'https://api.eqiconic.com/media/infinity-dayzero-invite.jpg', name: '{{first_name}}' } },
  },
  {
    // Utility: only people who tapped Save my spot. Same time as the invite.
    id: 'dayzero_reminder',
    name: 'Day Zero reminder',
    aliases: ['day zero reminder', 'dayzero reminder'],
    template: 'infinity_dayzero_reminder',
    rule: 'direct',
    ends: '2027-01-01T12:00:00+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24558', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', body2: '7:00 AM', name: '{{first_name}}' } },
  },
  {
    // Utility: each row needs summary, e.g. "Body fat 28% · Muscle mass 31 kg · Visceral fat 9".
    id: 'scan_report',
    name: 'Day Zero scan report',
    aliases: ['scan report', 'scan summary', 'day zero scan'],
    template: 'infinity_scan_report',
    rule: 'direct',
    ends: '2027-01-05T23:59:59+05:30',
    excludeCampaigns: [],
    needs: ['summary'],
    es: { from: 'after_festive_detox', campaignId: '24578', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', body2: '{{summary}}', name: '{{first_name}}' } },
  },
  {
    // TODO(client): confirm the bonus item (body3).
    id: 'dayzero_bonus_jan2',
    name: 'Day Zero bonus ends (2 Jan send)',
    aliases: ['day zero bonus jan2', 'dayzero bonus 2 jan'],
    template: 'infinity_dayzero_bonus',
    rule: 'winback',
    ends: '2027-01-02T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24555', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', body2: 'tomorrow at 9 PM', body3: 'an extra PT session', header1: 'https://api.eqiconic.com/media/infinity-dayzero-bonus.jpg', name: '{{first_name}}' } },
  },
  {
    // TODO(client): confirm the bonus item (body3).
    id: 'dayzero_bonus',
    name: 'Day Zero bonus ends (3 Jan send)',
    aliases: ['day zero bonus', 'dayzero bonus', 'infinity dayzero bonus'],
    template: 'infinity_dayzero_bonus',
    rule: 'winback',
    ends: '2027-01-03T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24555', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', body2: 'tonight at 9 PM', body3: 'an extra PT session', header1: 'https://api.eqiconic.com/media/infinity-dayzero-bonus.jpg', name: '{{first_name}}' } },
  },
  {
    id: 'quitproof',
    name: 'Quit-Proof promise',
    aliases: ['quit proof', 'quitproof', 'quit-proof', 'infinity quitproof'],
    template: 'infinity_quitproof',
    rule: 'winback',
    ends: '2027-01-10T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24556', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', header1: 'https://api.eqiconic.com/media/infinity-quitproof.jpg', name: '{{first_name}}' } },
  },
  {
    id: 'quittersday',
    name: "Quitter's Day",
    aliases: ['quitters day', "quitter's day", 'quittersday', 'infinity quittersday'],
    template: 'infinity_quittersday',
    rule: 'winback',
    ends: '2027-01-10T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24559', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', header1: 'https://api.eqiconic.com/media/infinity-quittersday.jpg', name: '{{first_name}}' } },
  },
  {
    id: 'lastcall_dec31',
    name: 'Last call – New Year Special',
    aliases: ['last call dec 31', 'last call 31 dec', 'lastcall dec31', 'new year last call'],
    template: 'infinity_lastcall',
    rule: 'winback',
    ends: '2026-12-31T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24560', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', body2: 'the New Year Special prices', header1: 'https://api.eqiconic.com/media/infinity-lastcall.jpg', name: '{{first_name}}' } },
  },
  {
    id: 'lastcall_jan10',
    name: 'Last call – 2027 joining bonuses',
    aliases: ['last call jan 10', 'last call 10 jan', 'lastcall jan10', 'final call'],
    template: 'infinity_lastcall',
    rule: 'winback',
    ends: '2027-01-10T23:59:59+05:30',
    excludeCampaigns: [],
    es: { from: 'after_festive_detox', campaignId: '24561', templateId: '4510',
      body: { mobileNumber: '{{phone}}', body1: '{{first_name}}', body2: 'our 2027 joining bonuses', header1: 'https://api.eqiconic.com/media/infinity-lastcall.jpg', name: '{{first_name}}' } },
  },
];

// Build the EasySocial send spec for a campaign from another campaign's spec (see es above).
// EasySocial gives every API campaign its own send key (the path segment after /send/). Keys live in the
// Vercel secret ES_CAMPAIGN_KEYS = {"<registry id>": "<key>"} and replace the base campaign's key; without one
// the base key is kept (older campaigns shared it).
export function derivedSpec(c, campaigns, keys = {}) {
  if (!c.es) return null;
  const base = campaigns[c.es.from];
  if (!base || !base.url || !c.es.campaignId || !c.es.templateId) return null;
  let url = base.url.replace(/\/\d+\/\d+\/?$/, `/${c.es.campaignId}/${c.es.templateId}`);
  const key = keys && keys[c.id];
  if (key) url = url.replace(/\/send\/[^/]+\/(\d+\/\d+\/?)$/, `/send/${key}/$1`);
  return { ...base, url, body: c.es.body || base.body };
}

// Recipients of earlier one-off broadcasts, kept in the ledger under these ids so they are never re-sent.
export const PAST_BROADCASTS = {
  festive_100_test: 'infinity_festive_offer_100_test (Excel, 1 Nov 2026)',
};

const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function resolveCampaign(said) {
  const q = norm(said);
  if (!q) return null;
  const exact = CAMPAIGN_REGISTRY.find(c => [c.id, c.name, c.template, ...c.aliases].some(a => norm(a) === q));
  if (exact) return exact;
  const hits = CAMPAIGN_REGISTRY.filter(c => [c.id, c.name, ...c.aliases].some(a => norm(a).includes(q) || q.includes(norm(a))));
  return hits.length === 1 ? hits[0] : null;
}

export function campaignOpen(c, now = new Date()) { return !c.ends || now <= new Date(c.ends); }
