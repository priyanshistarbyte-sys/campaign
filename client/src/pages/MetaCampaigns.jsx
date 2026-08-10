import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

/* ── Option lists (mirror the Laravel bulk builder) ────────────────────── */
const opt = (v, l) => ({ v, l });
const SPECIAL_CATS = [opt('NONE', 'None'), opt('CREDIT', 'Credit'), opt('EMPLOYMENT', 'Employment'), opt('HOUSING', 'Housing'), opt('ISSUES_ELECTIONS_POLITICS', 'Social/Politics'), opt('FINANCIAL_PRODUCTS_SERVICES', 'Financial'), opt('ONLINE_GAMBLING_AND_GAMING', 'Gambling')];
const BUDGET_MODES = [opt('CBO', 'CBO'), opt('ABO', 'ABO')];
const BUDGET_TYPES = [opt('DAILY', 'Daily'), opt('LIFETIME', 'Lifetime')];
const CONV_LOCATIONS = [opt('WEBSITE', 'Website'), opt('APP', 'App'), opt('MESSENGER', 'Messenger'), opt('WHATSAPP', 'WhatsApp'), opt('INSTAGRAM', 'Instagram'), opt('CALLS', 'Calls')];
const PERF_GOALS = [opt('LINK_CLICKS', 'Link clicks'), opt('LANDING_PAGE_VIEWS', 'Landing page views'), opt('IMPRESSIONS', 'Impressions'), opt('REACH', 'Reach'), opt('DAILY_UNIQUE_REACH', 'Daily unique reach'), opt('OFFSITE_CONVERSIONS', 'Conversions'), opt('THRUPLAY', 'ThruPlay')];
const BILLING = [opt('IMPRESSIONS', 'Impressions'), opt('LINK_CLICKS', 'Link clicks')];
const EVENT_TYPES = [opt('PURCHASE', 'Purchase'), opt('LEAD', 'Lead'), opt('COMPLETE_REGISTRATION', 'Registration'), opt('ADD_TO_CART', 'Add to cart'), opt('INITIATE_CHECKOUT', 'Checkout'), opt('VIEW_CONTENT', 'View content'), opt('CONTACT', 'Contact')];
const ATTRIBUTION = [opt('7d_click_1d_view', '7d click, 1d view'), opt('1d_click', '1-day click'), opt('7d_click', '7-day click'), opt('1d_view', '1-day view')];
const GENDERS = [opt('all', 'All'), opt('male', 'Male'), opt('female', 'Female')];
const DEVICES = [opt('all', 'All'), opt('mobile', 'Mobile'), opt('desktop', 'Desktop')];
const OSES = [opt('all', 'All'), opt('iOS', 'iOS'), opt('Android', 'Android')];
const PLACEMENTS = [opt('automatic', 'Automatic'), opt('manual', 'Manual')];
const PLATFORMS = [opt('all', 'All platforms'), opt('fb_ig', 'Facebook + Instagram'), opt('facebook', 'Facebook only'), opt('instagram', 'Instagram only'), opt('fb_ig_msg', 'FB + IG + Messenger'), opt('fb_ig_threads', 'FB + IG + Threads')];
const FB_POSITIONS = [opt('feed', 'Feed'), opt('story', 'Stories'), opt('facebook_reels', 'Reels'), opt('marketplace', 'Marketplace'), opt('search', 'Search Results'), opt('instream_video', 'In-Stream Video'), opt('right_hand_column', 'Right Column')];
const IG_POSITIONS = [opt('stream', 'Feed'), opt('story', 'Stories'), opt('reels', 'Reels'), opt('explore', 'Explore'), opt('profile_feed', 'Profile Feed'), opt('ig_search', 'Search')];
const AN_POSITIONS = [opt('classic', 'Native, Banner, Interstitial'), opt('rewarded_video', 'Rewarded Video')];
const MSG_POSITIONS = [opt('messenger_home', 'Messenger Inbox'), opt('story', 'Messenger Stories')];
const THREADS_POSITIONS = [opt('threads_feed', 'Feed')];
const LANGUAGES = [opt('en', 'English (EN)'), opt('hi', 'Hindi (HI)'), opt('es', 'Spanish (ES)'), opt('fr', 'French (FR)'), opt('ar', 'Arabic (AR)'), opt('pt', 'Portuguese (PT)')];
const POST_TYPES = [opt('NEW', 'New Post'), opt('EXISTING', 'Existing Post')];

/* ── Column model — g: c=campaign, s=ad set, r=creative (ad) ────────────── */
const LEAD = [
  { k: 'user', h: 'User', g: 'c', type: 'select', source: 'users', empty: 'Select user', w: 130 },
  { k: 'account', h: 'Account', g: 'c', type: 'select', source: 'accounts', empty: 'Select account', w: 160 },
  { k: 'page', h: 'Fan Page', g: 'c', type: 'select', source: 'pages', empty: 'Select page', w: 140 },
  { k: 'pixel', h: 'Pixel', g: 'c', type: 'select', source: 'pixels', empty: 'None (no pixel)', w: 150 },
];

const GROUPS = [
  { key: 'campaign', label: 'CAMPAIGN', color: '#60a5fa', cols: [
    { k: 'camp_name', h: 'Camp. name', g: 'c', type: 'text', ph: 'Campaign name', w: 150 },
    { k: 'objective', h: 'Objective', g: 'c', type: 'select', source: 'objectives', w: 130 },
    { k: 'special_category', h: 'Special cat.', g: 'c', type: 'select', options: SPECIAL_CATS, w: 130 },
    { k: 'budget_mode', h: 'Budget mode', g: 'c', type: 'select', options: BUDGET_MODES, w: 100 },
    { k: 'budget', h: 'Budget', g: 'c', type: 'money', w: 95 },
    { k: 'budget_type', h: 'Budget type', g: 'c', type: 'select', options: BUDGET_TYPES, w: 120 },
    { k: 'camp_bid_strategy', h: 'Bid strategy', g: 'c', type: 'select', source: 'bidStrategies', w: 150 },
    { k: 'camp_bid_roas', h: 'Bid/ROAS', g: 'c', type: 'money', w: 95 },
    { k: 'accelerated', h: 'Accel.', g: 'c', type: 'checkbox', w: 60 },
    { k: 'adv_campaign', h: 'ADV+ Camp', g: 'c', type: 'checkbox', w: 80 },
  ] },
  { key: 'adset', label: 'AD SET', color: '#fbbf24', cols: [
    { k: 'adset_name', h: 'Ad set name', g: 's', type: 'text', ph: 'AdSet 1', w: 120 },
    { k: 'adset_budget', h: 'Adset budget', g: 's', type: 'money', w: 110 },
    { k: 'spend_pct', h: 'Spend %', g: 's', type: 'percent', w: 85 },
    { k: 'bid_strategy', h: 'Bid strategy', g: 's', type: 'select', source: 'bidStrategies', w: 150 },
    { k: 'bid_roas', h: 'Bid/ROAS', g: 's', type: 'money', w: 95 },
    { k: 'conv_location', h: 'Conv. location', g: 's', type: 'select', options: CONV_LOCATIONS, w: 130 },
    { k: 'performance_goal', h: 'Performance goal', g: 's', type: 'select', options: PERF_GOALS, w: 150 },
    { k: 'cost_per_result', h: 'Cost/result', g: 's', type: 'money', w: 90 },
    { k: 'billing', h: 'Billing', g: 's', type: 'select', options: BILLING, w: 120 },
    { k: 'event_type', h: 'Event type', g: 's', type: 'select', options: EVENT_TYPES, empty: 'Select…', w: 130 },
    { k: 'attribution', h: 'Attribution', g: 's', type: 'select', options: ATTRIBUTION, w: 140 },
    { k: 'start_date', h: 'Start date', g: 's', type: 'date', w: 140 },
    { k: 'start_time', h: 'Start time', g: 's', type: 'time', w: 105 },
    { k: 'end_date', h: 'End date', g: 's', type: 'date', w: 140 },
    { k: 'end_time', h: 'End time', g: 's', type: 'time', w: 105 },
  ] },
  { key: 'targeting', label: 'TARGETING', color: '#34d399', cols: [
    { k: 'country', h: 'Country', g: 's', type: 'tags', ph: 'Select countries', w: 160 },
    { k: 'regions_cities', h: 'Regions/Cities', g: 's', type: 'text', ph: 'Search region/city', w: 140 },
    { k: 'age_min', h: 'Age min', g: 's', type: 'number', w: 70 },
    { k: 'age_max', h: 'Age max', g: 's', type: 'number', w: 70 },
    { k: 'gender', h: 'Gender', g: 's', type: 'select', options: GENDERS, w: 95 },
    { k: 'device', h: 'Device', g: 's', type: 'select', options: DEVICES, w: 105 },
    { k: 'os', h: 'OS', g: 's', type: 'select', options: OSES, w: 100 },
    { k: 'placement', h: 'Placement', g: 's', type: 'select', options: PLACEMENTS, w: 115 },
    { k: 'platforms', h: 'Platforms', g: 's', type: 'select', options: PLATFORMS, w: 125 },
    { k: 'fb_positions', h: 'FB positions', g: 's', type: 'multi', options: FB_POSITIONS, ph: 'All', w: 140 },
    { k: 'ig_positions', h: 'IG positions', g: 's', type: 'multi', options: IG_POSITIONS, ph: 'All', w: 140 },
    { k: 'an_positions', h: 'AN positions', g: 's', type: 'multi', options: AN_POSITIONS, ph: 'All', w: 150 },
    { k: 'msg_positions', h: 'Msg positions', g: 's', type: 'multi', options: MSG_POSITIONS, ph: 'All', w: 150 },
    { k: 'threads_positions', h: 'Threads positions', g: 's', type: 'multi', options: THREADS_POSITIONS, ph: 'All', w: 140 },
    { k: 'include_audience', h: 'Incl. audience', g: 's', type: 'text', ph: '+ audience', w: 120 },
    { k: 'exclude_audience', h: 'Excl. audience', g: 's', type: 'text', ph: '+ audience', w: 120 },
  ] },
  { key: 'metaai', label: 'META AI', color: '#a78bfa', cols: [
    { k: 'ai', h: 'AI', g: 's', type: 'aicount', w: 50 },
    { k: 'adv_audience', h: 'A+ Aud', g: 's', type: 'checkbox', w: 60 },
    { k: 'adv_age', h: 'A+ Age', g: 's', type: 'checkbox', w: 60 },
    { k: 'adv_gender', h: 'A+ Gen', g: 's', type: 'checkbox', w: 60 },
    { k: 'multi_advertiser', h: 'Multi', g: 's', type: 'checkbox', w: 58 },
    { k: 'adv_creative', h: 'A+ Cr', g: 's', type: 'checkbox', w: 58 },
    { k: 'dynamic_creative', h: 'Dyn', g: 's', type: 'checkbox', w: 52 },
  ] },
  { key: 'multilanguage', label: 'MULTILANGUAGE', color: '#f472b6', cols: [
    { k: 'ml', h: 'ML', g: 'c', type: 'checkbox', w: 50 },
    { k: 'default_language', h: 'Default language', g: 'c', type: 'select', options: LANGUAGES, empty: 'Language', w: 150 },
    { k: 'secondary_languages', h: 'Secondary languages', g: 'c', type: 'tags', ph: 'Languages', w: 170 },
    { k: 'ml_video', h: 'Video', g: 'c', type: 'asset', accept: 'video/*', w: 140 },
    { k: 'ml_image', h: 'Image', g: 'c', type: 'asset', accept: 'image/*', w: 140 },
    { k: 'ml_link', h: 'Link', g: 'c', type: 'text', ph: 'https://', w: 130 },
    { k: 'ml_message', h: 'Message', g: 'c', type: 'text', ph: 'Ad text', w: 130 },
    { k: 'ml_title', h: 'Title', g: 'c', type: 'text', ph: 'Title', w: 120 },
    { k: 'ml_desc', h: 'Desc.', g: 'c', type: 'text', ph: 'Description', w: 130 },
  ] },
  { key: 'creative', label: 'CREATIVE', color: '#22d3ee', cols: [
    { k: 'ad_name', h: 'Ad name', g: 'r', type: 'text', ph: 'Ad 1', w: 100 },
    { k: 'post', h: 'Post', g: 'r', type: 'select', options: POST_TYPES, w: 130 },
    { k: 'catalog', h: 'Catalog', g: 'r', type: 'checkbox', w: 65 },
    { k: 'creatives', h: 'Creatives', g: 'r', type: 'checkbox', w: 75 },
    { k: 'stories_reels', h: 'Stories', g: 'r', type: 'checkbox', w: 65 },
    { k: 'cta', h: 'CTA', g: 'r', type: 'select', source: 'ctas', w: 130 },
    { k: 'video', h: 'Video', g: 'r', type: 'asset', accept: 'video/*', w: 140 },
    { k: 'image', h: 'Image', g: 'r', type: 'asset', accept: 'image/*', w: 140 },
    { k: 'dest_url', h: 'Destination URL', g: 'r', type: 'text', ph: 'https://', w: 150 },
    { k: 'url_params', h: 'URL params', g: 'r', type: 'text', ph: 'utm_source=…', w: 140 },
    { k: 'message', h: 'Message', g: 'r', type: 'text', ph: 'Ad text', w: 140 },
    { k: 'title', h: 'Title', g: 'r', type: 'text', ph: 'Title', w: 120 },
    { k: 'description', h: 'Description', g: 'r', type: 'text', ph: 'Description', w: 140 },
  ] },
];

const AI_TOGGLES = ['adv_audience', 'adv_age', 'adv_gender', 'multi_advertiser', 'adv_creative', 'dynamic_creative'];
// Which field-groups each visual row type renders.
const SHOW = { campaign: { c: 1, s: 1, r: 1 }, adset: { s: 1, r: 1 }, ad: { r: 1 } };

/* ── Factory rows ──────────────────────────────────────────────────────── */
const newAd = () => ({
  ad_name: 'Ad 1', post: 'NEW', catalog: false, creatives: false, stories_reels: false, cta: 'LEARN_MORE',
  video: '', image: '', dest_url: '', url_params: '', message: '', title: '', description: '',
  _src_ad_id: '', _src_creative_id: '',
});
const newAdset = () => ({
  adset_name: 'AdSet 1', adset_budget: '', spend_pct: '', bid_strategy: 'LOWEST_COST_WITHOUT_CAP', bid_roas: '',
  conv_location: 'WEBSITE', performance_goal: 'LANDING_PAGE_VIEWS', cost_per_result: '', billing: 'IMPRESSIONS', event_type: '', attribution: '7d_click_1d_view',
  start_date: '', start_time: '12:00', end_date: '', end_time: '',
  country: '', regions_cities: '', age_min: '18', age_max: '65', gender: 'all', device: 'all', os: 'all',
  placement: 'automatic', platforms: 'all',
  fb_positions: '', ig_positions: '', an_positions: '', msg_positions: '', threads_positions: '',
  include_audience: '', exclude_audience: '',
  adv_audience: false, adv_age: false, adv_gender: false, multi_advertiser: true, adv_creative: false, dynamic_creative: false,
  _src_adset_id: '',
  ads: [newAd()],
});
const newCampaign = () => ({
  _status: 'draft', selected: false,
  user: '', account: '', page: '', pixel: '',
  camp_name: '', objective: 'OUTCOME_TRAFFIC', special_category: 'NONE', budget_mode: 'ABO', budget: '', budget_type: 'DAILY',
  camp_bid_strategy: 'LOWEST_COST_WITHOUT_CAP', camp_bid_roas: '', accelerated: false, adv_campaign: false,
  ml: false, default_language: '', secondary_languages: '', ml_video: '', ml_image: '',
  ml_link: '', ml_message: '', ml_title: '', ml_desc: '',
  _src_campaign_id: '', live_status: '',
  adsets: [newAdset()],
});

// Rehydrate a draft loaded from the DB into a full campaign object.
const hydrate = (d) => ({
  ...newCampaign(), ...d,
  adsets: (d.adsets && d.adsets.length ? d.adsets : [{}]).map((a) => ({
    ...newAdset(), ...a,
    ads: (a.ads && a.ads.length ? a.ads : [{}]).map((ad) => ({ ...newAd(), ...ad })),
  })),
});

export default function MetaCampaigns() {
  const { user } = useAuth();
  const [ref, setRef] = useState({ adAccounts: [], pages: [], pixels: [], objectives: [], ctas: [], bidStrategies: [] });
  const [campaigns, setCampaigns] = useState([]);
  const [collapsed, setCollapsed] = useState({});
  const [flash, setFlash] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const data = await api('/campaigns');
    setRef(data);
    setCampaigns(data.drafts.length ? data.drafts.map(hydrate) : [newCampaign()]);
  };
  useEffect(() => { load().catch((e) => setFlash({ type: 'error', msg: e.message })); }, []);

  /* ── mutations ── */
  const setField = (ci, si, ai, g, k, v) => setCampaigns((cs) => cs.map((c, i) => {
    if (i !== ci) return c;
    if (g === 'c') return { ...c, [k]: v };
    return {
      ...c,
      adsets: c.adsets.map((a, j) => {
        if (j !== si) return a;
        if (g === 's') return { ...a, [k]: v };
        return { ...a, ads: a.ads.map((ad, m) => (m === ai ? { ...ad, [k]: v } : ad)) };
      }),
    };
  }));
  const setCampField = (ci, k, v) => setCampaigns((cs) => cs.map((c, i) => (i === ci ? { ...c, [k]: v } : c)));

  const addCampaigns = (n = 1) => setCampaigns((cs) => [...cs, ...Array.from({ length: n }, newCampaign)]);
  const addAdset = (ci) => setCampaigns((cs) => cs.map((c, i) => (i === ci ? { ...c, adsets: [...c.adsets, newAdset()] } : c)));
  const addAd = (ci, si) => setCampaigns((cs) => cs.map((c, i) => (i === ci
    ? { ...c, adsets: c.adsets.map((a, j) => (j === si ? { ...a, ads: [...a.ads, newAd()] } : a)) } : c)));

  const removeAdset = (ci, si) => setCampaigns((cs) => cs.map((c, i) => (i === ci
    ? { ...c, adsets: c.adsets.filter((_, j) => j !== si) } : c)));
  const removeAd = (ci, si, ai) => setCampaigns((cs) => cs.map((c, i) => (i === ci
    ? { ...c, adsets: c.adsets.map((a, j) => (j === si ? { ...a, ads: a.ads.filter((_, m) => m !== ai) } : a)) } : c)));

  // Activate / pause a published campaign on Meta. Only meaningful once a
  // campaign has been published (has _src_campaign_id) — wired to the Meta API
  // in the publishing phase.
  const toggleLive = (ci) => {
    const c = campaigns[ci];
    if (!c._src_campaign_id) { setFlash({ type: 'success', msg: 'Publish this campaign to Meta first, then you can activate/pause it here.' }); return; }
    const next = c.live_status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    setCampField(ci, 'live_status', next);
    setFlash({ type: 'success', msg: `Live status set to ${next} (syncs to Meta in the publishing phase).` });
  };

  const removeCampaign = async (ci) => {
    const c = campaigns[ci];
    if (!confirm(`Delete campaign #${ci + 1}${c.camp_name ? ` — “${c.camp_name}”` : ''}?`)) return;
    if (c._id) {
      try { await api(`/campaigns/${c._id}`, { method: 'DELETE' }); setFlash({ type: 'success', msg: 'Campaign deleted.' }); }
      catch (e) { setFlash({ type: 'error', msg: e.message }); return; }
    }
    setCampaigns((cs) => { const next = cs.filter((_, i) => i !== ci); return next.length ? next : [newCampaign()]; });
  };

  const removeSelected = async () => {
    const chosen = campaigns.filter((c) => c.selected);
    if (!chosen.length || !confirm(`Delete ${chosen.length} selected campaign${chosen.length > 1 ? 's' : ''}?`)) return;
    try {
      await Promise.all(chosen.filter((c) => c._id).map((c) => api(`/campaigns/${c._id}`, { method: 'DELETE' })));
      setCampaigns((cs) => { const next = cs.filter((c) => !c.selected); return next.length ? next : [newCampaign()]; });
      setFlash({ type: 'success', msg: `${chosen.length} campaign${chosen.length > 1 ? 's' : ''} deleted.` });
    } catch (e) { setFlash({ type: 'error', msg: e.message }); }
  };

  /* ── groups / selection ── */
  const toggleGroup = (key) => setCollapsed((c) => ({ ...c, [key]: !c[key] }));
  const allCollapsed = GROUPS.every((g) => collapsed[g.key]);
  const collapseAll = () => setCollapsed(allCollapsed ? {} : Object.fromEntries(GROUPS.map((g) => [g.key, true])));

  const allSelected = campaigns.length > 0 && campaigns.every((c) => c.selected);
  const toggleAll = () => setCampaigns((cs) => cs.map((c) => ({ ...c, selected: !allSelected })));

  const syncAssets = async () => {
    setFlash(null);
    try { await load(); setFlash({ type: 'success', msg: 'Assets synced from database.' }); }
    catch (e) { setFlash({ type: 'error', msg: e.message }); }
  };

  const save = async () => {
    setBusy(true); setFlash(null);
    try {
      const clean = campaigns.filter((c) => c._id || (c.camp_name || '').trim() !== '');
      const res = await api('/campaigns', { method: 'POST', body: { rows: clean } });
      setFlash({ type: 'success', msg: res.msg });
      await load();
    } catch (e) { setFlash({ type: 'error', msg: e.message }); }
    finally { setBusy(false); }
  };

  /* ── option sources ── */
  const sources = useMemo(() => ({
    users: user ? [{ v: String(user.id), l: user.name }] : [],
    accounts: ref.adAccounts.map((a) => ({ v: a.act_id, l: a.label, ma: a.ma })),
    objectives: ref.objectives.map((o) => ({ v: o.id, l: o.name })),
    ctas: ref.ctas.map((c) => ({ v: c, l: c.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) })),
    bidStrategies: ref.bidStrategies.map((b) => ({ v: b.id, l: b.name })),
  }), [ref, user]);

  const optionsFor = (col, camp) => {
    if (col.options) return col.options;
    if (col.source === 'pages' || col.source === 'pixels') {
      const list = col.source === 'pages' ? ref.pages : ref.pixels;
      const ma = ref.adAccounts.find((a) => a.act_id === camp.account)?.ma;
      return list.filter((p) => !ma || p.ma === ma).map((p) => ({ v: String(p.id), l: p.name }));
    }
    return sources[col.source] || [];
  };

  /* ── flatten campaigns → visual rows ── */
  const visualRows = useMemo(() => {
    const out = [];
    campaigns.forEach((c, ci) => {
      out.push({ type: 'campaign', ci, si: 0, ai: 0 });
      (c.adsets[0]?.ads || []).forEach((_, ai) => { if (ai >= 1) out.push({ type: 'ad', ci, si: 0, ai }); });
      c.adsets.forEach((a, si) => {
        if (si >= 1) {
          out.push({ type: 'adset', ci, si, ai: 0 });
          (a.ads || []).forEach((_, ai) => { if (ai >= 1) out.push({ type: 'ad', ci, si, ai }); });
        }
      });
    });
    return out;
  }, [campaigns]);

  /* ── footer stats ── */
  const ready = campaigns.filter((c) => (c.camp_name || '').trim() && c.account).length;
  const selectedCount = campaigns.filter((c) => c.selected).length;
  const dailyBudget = campaigns.reduce((s, c) => s + (c.budget_type === 'DAILY' ? Number(c.budget) || 0 : 0), 0);

  const leadShown = (type) => !!SHOW[type].c;

  return (
    <div>
      <div className="mc-hero">
        <div>
          <h1>📢 Meta Campaigns <span className="mc-sub-h">· bulk builder (draft)</span></h1>
          <p className="muted">Build campaigns in bulk, then publish to Meta. Draft-only for now — nothing is sent to Meta yet.</p>
        </div>
        <div className="mc-actions">
          <button className="btn" onClick={syncAssets}>⟳ Sync assets</button>
          <button className="btn" onClick={() => setFlash({ type: 'success', msg: 'Pulling from Meta is a later phase (draft-only for now).' })}>⤓ Pull from Meta</button>
          <button className="btn" onClick={collapseAll}>⇎ {allCollapsed ? 'Expand all' : 'Collapse all'}</button>
          <button className="btn" onClick={() => addCampaigns(1)}>＋ Add row</button>
          <button className="btn" onClick={() => addCampaigns(5)}>+5</button>
          {selectedCount > 0 && <button className="btn danger" onClick={removeSelected}>🗑 Delete selected ({selectedCount})</button>}
          <button className="btn primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : '⭳ Save drafts'}</button>
        </div>
      </div>

      {flash && <div className={`alert ${flash.type}`}>{flash.msg}</div>}

      {ref.adAccounts.length === 0 && (
        <div className="alert warn">
          ⚠ No Meta ad accounts synced yet — the Account/Page/Pixel dropdowns will be empty. Add a Meta account with an API
          token on the <a href="/accounts">Accounts</a> page, then click <strong>Sync assets</strong>.
        </div>
      )}

      <div className="mc-wrap">
        <table className="mc-grid">
          <thead>
            <tr>
              <th className="stick stick0" rowSpan={2}><input type="checkbox" checked={allSelected} onChange={toggleAll} /></th>
              <th className="stick stick1" rowSpan={2}>#</th>
              <th className="stick stick2" rowSpan={2}>Status</th>
              <th className="stick stick3" rowSpan={2} title="Activate / pause live Meta campaign">Live</th>
              {LEAD.map((c) => <th key={c.k} className="mc-colh" rowSpan={2} style={{ minWidth: c.w }}>{c.h}</th>)}
              {GROUPS.map((g) => collapsed[g.key] ? (
                <th key={g.key} className="mc-group collapsed" style={{ color: g.color }} onClick={() => toggleGroup(g.key)} title="Expand">▸ {g.label}</th>
              ) : (
                <th key={g.key} className="mc-group" colSpan={g.cols.length} style={{ color: g.color }} onClick={() => toggleGroup(g.key)} title="Collapse">
                  {g.label} <span className="chev">▾</span>
                </th>
              ))}
              <th className="mc-group mc-actions-col" rowSpan={2}>+SET / +AD</th>
            </tr>
            <tr>
              {GROUPS.map((g) => collapsed[g.key]
                ? <th key={g.key} className="mc-colh mc-collapsed-col">…</th>
                : g.cols.map((c) => <th key={c.k} className="mc-colh" style={{ minWidth: c.w }}>{c.h}</th>))}
            </tr>
          </thead>
          <tbody>
            {(() => {
              let campNo = 0;
              return visualRows.map((vr) => {
                const camp = campaigns[vr.ci];
                const adset = camp.adsets[vr.si];
                const adObj = adset.ads[vr.ai];
                const objFor = (g) => (g === 'c' ? camp : g === 's' ? adset : adObj);
                const show = SHOW[vr.type];
                if (vr.type === 'campaign') campNo += 1;
                const filled = (camp.camp_name || '').trim() && camp.account;
                const rowKey = `${vr.ci}-${vr.type}-${vr.si}-${vr.ai}`;

                const renderCol = (c) => {
                  if (!show[c.g]) return <td key={c.k} className="mc-blank" />;
                  const src = objFor(c.g);
                  return (
                    <td key={c.k}>
                      <Cell col={c} row={src} value={src[c.k]}
                            onChange={(v) => setField(vr.ci, vr.si, vr.ai, c.g, c.k, v)}
                            options={c.type === 'select' ? optionsFor(c, camp) : null} />
                    </td>
                  );
                };

                return (
                  <tr key={rowKey} className={`mc-row-${vr.type}`}>
                    <td className="stick stick0">
                      {vr.type === 'campaign'
                        ? <input type="checkbox" checked={!!camp.selected} onChange={(e) => setCampField(vr.ci, 'selected', e.target.checked)} />
                        : null}
                    </td>
                    <td className="stick stick1 mc-num">{vr.type === 'campaign' ? campNo : ''}</td>
                    <td className="stick stick2">
                      {vr.type === 'campaign'
                        ? <span className={`pill ${filled ? 'ok' : 'off'}`}>{filled ? 'Ready' : 'Empty'}</span>
                        : <span className="mc-subrow">↳ {vr.type === 'adset' ? 'Set' : 'Ad'}</span>}
                    </td>
                    <td className="stick stick3 mc-live">
                      {vr.type === 'campaign' && (camp._src_campaign_id
                        ? <button type="button" className={`mc-livebtn ${camp.live_status === 'ACTIVE' ? 'on' : 'off'}`}
                                  onClick={() => toggleLive(vr.ci)} title="Activate / pause on Meta">
                            {camp.live_status === 'ACTIVE' ? '● Active' : '⏸ Paused'}
                          </button>
                        : <span className="mc-dash" title="Publish to Meta first">—</span>)}
                    </td>

                    {LEAD.map((c) => (leadShown(vr.type)
                      ? (
                        <td key={c.k}>
                          <Cell col={c} row={camp} value={camp[c.k]}
                                onChange={(v) => setField(vr.ci, vr.si, vr.ai, 'c', c.k, v)}
                                options={optionsFor(c, camp)} />
                        </td>
                      )
                      : <td key={c.k} className="mc-blank" />))}

                    {GROUPS.map((g) => collapsed[g.key]
                      ? <td key={g.key} className="mc-collapsed-col">·</td>
                      : g.cols.map(renderCol))}

                    <td className="mc-row-actions">
                      {vr.type === 'campaign' && <>
                        <button type="button" className="mc-action-btn" onClick={() => addAdset(vr.ci)} title="Add ad set">+SET</button>
                        <button type="button" className="mc-action-btn" onClick={() => addAd(vr.ci, 0)} title="Add ad">+AD</button>
                        <button type="button" className="mc-icon-btn" onClick={() => setFlash({ type: 'success', msg: 'Publishing is a later phase (draft-only).' })} title="Publish" aria-label="Publish">&#128640;</button>
                        <button type="button" className="mc-icon-btn danger" onClick={() => removeCampaign(vr.ci)} title="Delete campaign" aria-label="Delete campaign">&#128465;</button>
                      </>}
                      {vr.type === 'adset' && <>
                        <button type="button" className="mc-action-btn" onClick={() => addAd(vr.ci, vr.si)} title="Add ad">+AD</button>
                        <button type="button" className="mc-icon-btn danger" onClick={() => removeAdset(vr.ci, vr.si)} title="Delete ad set" aria-label="Delete ad set">&#128465;</button>
                      </>}
                      {vr.type === 'ad' && (
                        <button type="button" className="mc-icon-btn danger" onClick={() => removeAd(vr.ci, vr.si, vr.ai)} title="Delete ad" aria-label="Delete ad">&#128465;</button>
                      )}
                    </td>
                  </tr>
                );
              });
            })()}
            {campaigns.length === 0 && <tr><td colSpan={99} className="empty">No campaigns. Click “Add row”.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="mc-foot">
        <strong>{campaigns.length}</strong> campaign{campaigns.length !== 1 ? 's' : ''}
        <span className="ok-txt">{ready} ready</span>
        <span className="err-txt">0 with errors</span>
        <span>Daily budget: <strong>${dailyBudget.toFixed(2)}</strong></span>
        <span>{selectedCount} selected</span>
      </div>
    </div>
  );
}

/* ── Generic cell renderer ─────────────────────────────────────────────── */
function Cell({ col, row, value, onChange, options }) {
  switch (col.type) {
    case 'text':
      return <input className="mc-in" value={value ?? ''} placeholder={col.ph} onChange={(e) => onChange(e.target.value)} />;
    case 'number':
      return <input className="mc-in mc-center" type="number" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'money':
      return <div className="mc-affix"><span>$</span><input className="mc-in" value={value ?? ''} onChange={(e) => onChange(e.target.value)} /></div>;
    case 'percent':
      return <div className="mc-affix suffix"><input className="mc-in" value={value ?? ''} onChange={(e) => onChange(e.target.value)} /><span>%</span></div>;
    case 'date':
      return <input className="mc-in" type="date" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'time':
      return <input className="mc-in" type="time" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'checkbox':
      return <div className="mc-center"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /></div>;
    case 'select':
      return (
        <select className="mc-in" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          {(col.empty || !options?.some((o) => o.v === value)) && <option value="">{col.empty || '—'}</option>}
          {(options || []).map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
        </select>
      );
    case 'tags':
      return <TagCell value={value} onChange={onChange} ph={col.ph} />;
    case 'multi':
      return <MultiSelectCell value={value} onChange={onChange} options={col.options} ph={col.ph} />;
    case 'asset':
      return <AssetCell value={value} onChange={onChange} accept={col.accept} />;
    case 'aicount': {
      const on = AI_TOGGLES.filter((k) => row[k]).length;
      return <span className="mc-ai">{on}/{AI_TOGGLES.length}</span>;
    }
    default:
      return null;
  }
}

/* Compact chip input */
function TagCell({ value, onChange, ph }) {
  const [draft, setDraft] = useState('');
  const tags = String(value || '').split(',').map((t) => t.trim()).filter(Boolean);
  const commit = (list) => onChange(list.join(','));
  const add = () => { const v = draft.trim().replace(/,+$/, ''); if (v && !tags.includes(v)) commit([...tags, v]); setDraft(''); };
  const onChangeInput = (e) => {
    const val = e.target.value;
    if (val.includes(',')) {
      const parts = val.split(','); const last = parts.pop(); const merged = [...tags];
      for (const p of parts.map((s) => s.trim()).filter(Boolean)) if (!merged.includes(p)) merged.push(p);
      commit(merged); setDraft(last);
    } else setDraft(val);
  };
  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
    else if (e.key === 'Backspace' && !draft && tags.length) commit(tags.slice(0, -1));
  };
  return (
    <div className="mc-tags">
      {tags.map((t) => <span key={t} className="mc-chip">{t}<button type="button" onClick={() => commit(tags.filter((x) => x !== t))}>×</button></span>)}
      <input value={draft} placeholder={tags.length ? '' : ph} onChange={onChangeInput} onKeyDown={onKey} onBlur={add} />
    </div>
  );
}

/* Multi-select from a fixed option list — stores comma-joined values, shows chips */
function MultiSelectCell({ value, onChange, options, ph }) {
  const [open, setOpen] = useState(false);
  const selected = String(value || '').split(',').map((s) => s.trim()).filter(Boolean);
  const labelFor = (v) => options.find((o) => o.v === v)?.l || v;
  const toggle = (v) => {
    const next = selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v];
    onChange(next.join(','));
  };
  return (
    <div className="mc-multi">
      <div className="mc-multi-box" onClick={() => setOpen((o) => !o)}>
        {selected.length === 0
          ? <span className="mc-multi-ph">{ph || 'All'}</span>
          : selected.map((v) => (
              <span key={v} className="mc-chip">{labelFor(v)}
                <button type="button" onClick={(e) => { e.stopPropagation(); toggle(v); }}>×</button>
              </span>
            ))}
        <span className="mc-multi-caret">▾</span>
      </div>
      {open && (
        <>
          <div className="mc-multi-backdrop" onClick={() => setOpen(false)} />
          <div className="mc-multi-menu">
            {options.map((o) => (
              <label key={o.v} className="mc-multi-item">
                <input type="checkbox" checked={selected.includes(o.v)} onChange={() => toggle(o.v)} />
                {o.l}
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* Image / video attach with thumbnail preview */
function AssetCell({ value, onChange, accept }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState('');
  const isImg = accept.includes('image');
  const pick = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    onChange(f.name);
    setPreview(f.type.startsWith('image/') ? URL.createObjectURL(f) : '');
  };
  return (
    <div className={`mc-asset ${value ? 'has' : ''}`} onClick={() => inputRef.current?.click()}>
      <input ref={inputRef} type="file" accept={accept} hidden onChange={pick} />
      {preview ? <img src={preview} alt="" className="mc-thumb" /> : <span className="mc-asset-ic">{isImg ? '🖼' : '🎬'}</span>}
      <span className="mc-asset-label">{value || (isImg ? 'Select image' : 'Select video')}</span>
      {value && <button type="button" className="mc-asset-x" onClick={(e) => { e.stopPropagation(); onChange(''); setPreview(''); }}>×</button>}
    </div>
  );
}
