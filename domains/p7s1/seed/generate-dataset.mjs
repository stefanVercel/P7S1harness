// Deterministic ProSiebenSat.1 media-intelligence demo dataset (in-memory only).
// Used by scripts/ingest.mjs — no files written. Channel identities are real
// P7S1 properties; shows blend real titles with synthesized formats; all
// numbers (reach, CPM, budgets) are synthesized for demo purposes.

const SEASON = "2026";

function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function slug(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function fmtEUR(v) {
  if (v >= 1_000_000) return `€${(v / 1_000_000).toFixed(v % 1_000_000 === 0 ? 0 : 1)}m`;
  if (v >= 1_000) return `€${Math.round(v / 1_000)}k`;
  return `€${v}`;
}

// --- Real P7S1 channels (identities real; metrics synthesized) ---------------
const CHANNELS = [
  {
    id: "sat1", name: "Sat.1", short: "Sat.1", type: "linear", launched: 1984,
    hq: "Unterföhring", flagship: "The Voice of Germany", demo: "A 14-49",
    weekly: 24.5, daily: 6.2, share: 8.1, ad: 720_000_000,
    colors: ["#E2001A", "#FFFFFF"],
  },
  {
    id: "prosieben", name: "ProSieben", short: "ProSieben", type: "linear", launched: 1989,
    hq: "Unterföhring", flagship: "Joko & Klaas", demo: "A 14-39",
    weekly: 22.8, daily: 5.6, share: 7.4, ad: 690_000_000,
    colors: ["#E5050E", "#111111"],
  },
  {
    id: "kabeleins", name: "Kabel Eins", short: "Kabel 1", type: "linear", launched: 1992,
    hq: "Unterföhring", flagship: "Mein Lokal, Dein Lokal", demo: "A 14-59",
    weekly: 13.1, daily: 3.0, share: 4.2, ad: 280_000_000,
    colors: ["#0A4DA6", "#FFFFFF"],
  },
  {
    id: "sixx", name: "sixx", short: "sixx", type: "linear", launched: 2010,
    hq: "Unterföhring", flagship: "Shopping Queen", demo: "W 14-39",
    weekly: 6.4, daily: 1.3, share: 1.6, ad: 95_000_000,
    colors: ["#E6007E", "#FFFFFF"],
  },
  {
    id: "prosiebenmaxx", name: "ProSieben Maxx", short: "P7 Maxx", type: "linear", launched: 2013,
    hq: "Unterföhring", flagship: "Anime Night", demo: "M 14-39",
    weekly: 5.9, daily: 1.1, share: 1.4, ad: 78_000_000,
    colors: ["#1A1A1A", "#E5050E"],
  },
  {
    id: "joyn", name: "Joyn", short: "Joyn", type: "streaming", launched: 2019,
    hq: "Munich", flagship: "Joyn Originals", demo: "A 14-49",
    weekly: 11.7, daily: 2.4, share: 0, ad: 210_000_000,
    colors: ["#7B2FF7", "#00E0B8"],
  },
];

// --- Real-ish flagship shows per channel (titles real; metrics synthesized) --
// [title, genre, format, slot, weekday, demoShare, avgViewers, flagship, original]
const SHOW_SEEDS = {
  sat1: [
    ["The Voice of Germany", "Music", "show", "primetime", "Thu", 13.8, 2.9, true, true],
    ["Promi Big Brother", "Reality", "show", "primetime", "Mon", 11.2, 1.8, true, true],
    ["Akte", "News Magazine", "factual", "access", "Tue", 7.1, 1.2, false, true],
    ["Navy CIS", "Crime", "series", "primetime", "Wed", 8.4, 1.5, false, false],
    ["Sat.1 Frühstücksfernsehen", "Morning", "show", "daytime", "Mon", 9.0, 0.8, true, true],
  ],
  prosieben: [
    ["Joko & Klaas gegen ProSieben", "Entertainment", "show", "primetime", "Tue", 15.6, 2.2, true, true],
    ["Germany's Next Topmodel", "Reality", "show", "primetime", "Thu", 14.1, 2.0, true, true],
    ["TV total", "Late Night", "show", "primetime", "Wed", 12.3, 1.6, true, true],
    ["Schlag den Star", "Game Show", "show", "primetime", "Sat", 13.0, 1.9, true, true],
    ["The Masked Singer", "Music", "show", "primetime", "Sat", 16.2, 2.6, true, true],
  ],
  kabeleins: [
    ["Mein Lokal, Dein Lokal", "Factual", "factual", "access", "Mon", 6.8, 0.9, true, true],
    ["Achtung Kontrolle", "Factual", "factual", "daytime", "Tue", 5.4, 0.6, false, true],
    ["Rosins Restaurants", "Factual", "factual", "primetime", "Wed", 6.1, 0.8, false, true],
    ["Abenteuer Leben", "Factual", "factual", "access", "Thu", 5.9, 0.7, true, true],
  ],
  sixx: [
    ["Shopping Queen", "Lifestyle", "factual", "access", "Mon", 5.2, 0.5, true, false],
    ["Sex and the City", "Series", "series", "primetime", "Tue", 4.1, 0.3, false, false],
    ["Criminal Minds", "Crime", "series", "primetime", "Wed", 4.8, 0.4, false, false],
  ],
  prosiebenmaxx: [
    ["Anime Night", "Anime", "series", "late", "Fri", 4.6, 0.4, true, false],
    ["Star Trek", "Sci-Fi", "series", "primetime", "Mon", 3.9, 0.3, false, false],
    ["Naruto Shippuden", "Anime", "series", "access", "Tue", 4.2, 0.35, false, false],
  ],
  joyn: [
    ["Joyn Original: Katakomben", "Drama", "series", "primetime", "Fri", 9.1, 1.1, true, true],
    ["jerks.", "Comedy", "series", "primetime", "Thu", 8.3, 0.9, false, true],
    ["Match Factor", "Sports", "sports", "primetime", "Sat", 7.7, 1.0, true, true],
    ["Browser Ballett", "Comedy", "show", "access", "Wed", 6.9, 0.7, false, true],
    ["Joyn News Live", "News", "news", "daytime", "Mon", 5.5, 0.6, false, true],
  ],
};

const ADVERTISERS = [
  ["BMW", "automotive", "Munich", "A 25-54", 480_000_000, true],
  ["Mercedes-Benz", "automotive", "Stuttgart", "A 25-54", 510_000_000, true],
  ["Volkswagen", "automotive", "Wolfsburg", "A 25-54", 460_000_000, true],
  ["Lidl", "retail", "Neckarsulm", "A 14-59", 390_000_000, true],
  ["Aldi", "retail", "Essen", "A 14-59", 360_000_000, true],
  ["DM Drogerie", "retail", "Karlsruhe", "W 20-49", 180_000_000, false],
  ["Deutsche Telekom", "telco", "Bonn", "A 18-49", 420_000_000, true],
  ["Vodafone", "telco", "Düsseldorf", "A 18-49", 300_000_000, true],
  ["ING", "finance", "Frankfurt", "A 25-54", 150_000_000, false],
  ["Allianz", "finance", "Munich", "A 30-59", 220_000_000, true],
  ["Procter & Gamble", "cpg", "Schwalbach", "W 18-49", 340_000_000, true],
  ["Beiersdorf (Nivea)", "cpg", "Hamburg", "W 18-49", 190_000_000, false],
  ["Coca-Cola", "cpg", "Berlin", "A 14-39", 260_000_000, true],
  ["L'Oréal", "cpg", "Düsseldorf", "W 18-49", 210_000_000, false],
  ["Amazon", "tech", "Munich", "A 18-49", 380_000_000, true],
  ["Zalando", "retail", "Berlin", "W 18-39", 170_000_000, false],
  ["Ratiopharm", "pharma", "Ulm", "A 30-65", 90_000_000, false],
  ["Check24", "tech", "Munich", "A 25-54", 240_000_000, true],
];

const SEGMENTS = [
  ["young-urban", "Young Urban Streamers", "Digital-first 18-34 in metro areas; heavy Joyn + social use.", 6.8, 168, 27, "joyn", "Reality"],
  ["family-prime", "Family Primetime", "Households 28-49 with children; linear primetime co-viewing.", 9.4, 132, 41, "sat1", "Entertainment"],
  ["affluent-male", "Affluent Decision-Makers", "Male 30-59, high income; news, sport, factual.", 4.2, 121, 47, "prosieben", "Factual"],
  ["women-lifestyle", "Lifestyle Women", "Women 20-49; lifestyle, reality, fashion formats.", 5.6, 145, 35, "sixx", "Lifestyle"],
  ["sports-fans", "Sports & Live", "Live-event seekers 18-49 across linear + Joyn sport.", 7.1, 138, 33, "joyn", "Sports"],
  ["mainstream-50", "Best-Ager Mainstream", "Broad 50+ linear loyalists; crime, news, factual.", 11.3, 96, 58, "kabeleins", "Crime"],
  ["genz-anime", "Gen-Z Fandom", "14-29 anime, gaming and pop-culture fans.", 3.4, 182, 22, "prosiebenmaxx", "Anime"],
];

export function generateDataset(seed = 20262026) {
  const rng = makeRng(seed);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const rint = (min, max) => Math.floor(rng() * (max - min + 1)) + min;
  const chance = (p) => rng() < p;

  // Channels
  const channels = CHANNELS.map((c) => ({
    id: c.id,
    name: c.name,
    short_name: c.short,
    type: c.type,
    launched: c.launched,
    hq_city: c.hq,
    owner: "ProSiebenSat.1",
    flagship_show: c.flagship,
    target_demo: c.demo,
    weekly_reach_m: c.weekly,
    avg_daily_reach_m: c.daily,
    share_of_viewing_pct: c.share,
    ad_revenue_eur: c.ad,
    primary_color: c.colors[0],
    secondary_color: c.colors[1],
  }));

  // Shows — seeded flagships + synthesized depth per channel
  const shows = [];
  const GENRES_POOL = ["Crime", "Comedy", "Reality", "Factual", "Series", "Movie", "News", "Sports", "Lifestyle"];
  const SLOTS = ["primetime", "access", "daytime", "late"];
  for (const c of CHANNELS) {
    const seeds = SHOW_SEEDS[c.id] ?? [];
    for (const [title, genre, format, slot, weekday, demoShare, avgViewers, flagship, original] of seeds) {
      const cpm = Math.round((slot === "primetime" ? 70 : slot === "access" ? 48 : 30) * (1 + demoShare / 40));
      shows.push({
        id: `${c.id}__${slug(title)}`,
        channel_id: c.id,
        channel_name: c.name,
        title,
        genre,
        format,
        slot,
        weekday,
        season: SEASON,
        episodes: format === "series" ? rint(8, 24) : rint(6, 16),
        first_aired: rint(2008, 2025),
        rights_until: rint(2026, 2031),
        is_flagship: flagship,
        is_original: original,
        avg_viewers_m: avgViewers,
        target_demo: c.demo,
        demo_share_pct: demoShare,
        ad_slots: slot === "primetime" ? rint(8, 14) : rint(4, 9),
        cpm_eur: cpm,
        status: "airing",
      });
    }
    // depth: a few more synthesized titles
    const depthCount = rint(3, 5);
    for (let i = 0; i < depthCount; i++) {
      const genre = pick(GENRES_POOL);
      const slot = pick(SLOTS);
      const demoShare = Math.round((rng() * 7 + 2) * 10) / 10;
      const avgViewers = Math.round((demoShare / 6) * 100) / 100;
      const title = `${genre} ${pick(["Spezial", "Live", "Weekly", "Prime", "Nacht", "Doku"])} ${i + 1}`;
      const cpm = Math.round((slot === "primetime" ? 70 : slot === "access" ? 48 : 30) * (1 + demoShare / 40));
      shows.push({
        id: `${c.id}__depth-${i + 1}`,
        channel_id: c.id,
        channel_name: c.name,
        title,
        genre,
        format: genre === "Movie" ? "movie" : genre === "News" ? "news" : "series",
        slot,
        weekday: pick(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
        season: SEASON,
        episodes: rint(6, 20),
        first_aired: rint(2012, 2025),
        rights_until: rint(2026, 2030),
        is_flagship: false,
        is_original: chance(0.4),
        avg_viewers_m: avgViewers,
        target_demo: c.demo,
        demo_share_pct: demoShare,
        ad_slots: slot === "primetime" ? rint(8, 14) : rint(4, 9),
        cpm_eur: cpm,
        status: chance(0.15) ? "upcoming" : "airing",
      });
    }
  }

  // Advertisers
  const advertisers = ADVERTISERS.map(([name, sector, hq, demo, budget, key], i) => ({
    id: `adv-${slug(name)}`,
    name,
    sector,
    hq_city: hq,
    primary_demo: demo,
    annual_budget_eur: budget,
    is_key_account: key,
  }));

  // Campaigns — each advertiser runs 1-3 campaigns across quarters
  const campaigns = [];
  const QUARTERS = ["Q1-2026", "Q2-2026", "Q3-2026", "Q4-2026"];
  const STATUS_BY_Q = { "Q1-2026": "completed", "Q2-2026": "completed", "Q3-2026": "live", "Q4-2026": "proposed" };
  let campId = 1;
  for (const adv of advertisers) {
    const n = adv.is_key_account ? rint(2, 3) : rint(1, 2);
    for (let i = 0; i < n; i++) {
      const quarter = pick(QUARTERS);
      const budget = Math.round((adv.annual_budget_eur / 4) * (rint(20, 60) / 100) / 10_000) * 10_000;
      const chCount = rint(1, 3);
      const chs = [];
      while (chs.length < chCount) {
        const ch = pick(CHANNELS).name;
        if (!chs.includes(ch)) chs.push(ch);
      }
      const cpm = rint(28, 78);
      const reach = Math.round((budget / (cpm * 1000)) / 100) / 10; // millions, rough
      const qNum = Number(quarter.slice(1, 2));
      const flightStart = `2026-${String((qNum - 1) * 3 + 1).padStart(2, "0")}-05`;
      const flightEnd = `2026-${String(qNum * 3).padStart(2, "0")}-25`;
      campaigns.push({
        id: `camp-${campId++}`,
        advertiser_id: adv.id,
        advertiser_name: adv.name,
        name: `${adv.name} ${quarter.replace("-", " ")}`,
        quarter,
        budget_eur: budget,
        channels: chs.join(", "),
        primary_demo: adv.primary_demo,
        reach_m: reach,
        cpm_eur: cpm,
        status: STATUS_BY_Q[quarter],
        flight_start: flightStart,
        flight_end: flightEnd,
      });
    }
  }

  // Audience segments
  const audienceSegments = SEGMENTS.map(([id, name, desc, size, index, age, topCh, topGenre]) => ({
    id,
    name,
    description: desc,
    size_m: size,
    index_vs_pop: index,
    avg_age: age,
    top_channel_id: topCh,
    top_genre: topGenre,
  }));

  // Wire stories — editorial trigger feed
  const WIRE_SOURCES = ["DWDL", "Meedia", "Horizont", "kress", "Variety", "Bloomberg", "dpa"];
  const CATEGORIES = ["ratings", "streaming", "advertising", "industry", "regulation"];
  const wireStories = [];
  const flagships = shows.filter((s) => s.is_flagship);
  for (let i = 0; i < 28; i++) {
    const show = chance(0.7) ? pick(flagships) : pick(shows);
    const category = pick(CATEGORIES);
    const priority = rint(1, 5);
    const relevance = Math.max(40, 100 - priority * 9 - rint(0, 12));
    const month = rint(1, 6);
    const status = relevance >= 80 ? "breaking" : relevance >= 60 ? "developing" : "confirmed";
    const templates = {
      ratings: `${show.title} (${show.channel_name}) posted a ${show.demo_share_pct}% share in ${show.target_demo}, ${chance(0.5) ? "up" : "down"} week-on-week.`,
      streaming: `${show.title} drove a spike in Joyn sign-ups; streaming minutes up ${rint(8, 40)}% for the title.`,
      advertising: `Ad demand for ${show.channel_name} ${show.slot} inventory is ${chance(0.5) ? "tightening" : "softening"} ahead of ${pick(QUARTERS)}.`,
      industry: `Industry chatter: ${show.channel_name} weighs a format refresh for ${show.title} next season.`,
      regulation: `New ad-frequency guidance could affect ${show.channel_name} ${show.slot} breaks; impact under review.`,
    };
    wireStories.push({
      id: `wire-${i + 1}`,
      show_id: show.id,
      channel_id: show.channel_id,
      category,
      headline: `${show.title}: ${category} update`,
      summary: templates[category],
      source: pick(WIRE_SOURCES),
      date: `2026-${String(month).padStart(2, "0")}-${String(rint(1, 28)).padStart(2, "0")}`,
      priority,
      relevance_pct: relevance,
      status,
    });
  }

  // News
  const news = [];
  let newsId = 1;
  const addNews = (item) => news.push({ id: `news-${newsId++}`, ...item });
  for (const c of channels.slice(0, 6)) {
    addNews({
      date: `2026-02-${String(rint(1, 28)).padStart(2, "0")}`,
      category: "ratings",
      channel_id: c.id,
      show_id: null,
      headline: `${c.short_name} ${chance(0.5) ? "gains" : "holds"} in ${c.target_demo}`,
      summary: `${c.name} posted a ${c.share_of_viewing_pct}% share of viewing with ${c.weekly_reach_m}m weekly reach.`,
      source: pick(WIRE_SOURCES),
    });
  }
  for (const w of wireStories.slice(0, 16)) {
    addNews({
      date: w.date,
      category: w.category,
      channel_id: w.channel_id,
      show_id: w.show_id,
      headline: w.headline,
      summary: w.summary,
      source: w.source,
    });
  }

  return {
    meta: {
      season: SEASON,
      generated_at: new Date().toISOString(),
      note: "Curated demo dataset. Channel identities are real P7S1 properties; shows blend real titles with synthesized formats; all reach/CPM/budget numbers are synthesized for demo purposes.",
      counts: {
        channels: channels.length,
        shows: shows.length,
        advertisers: advertisers.length,
        campaigns: campaigns.length,
        segments: audienceSegments.length,
        wireStories: wireStories.length,
        news: news.length,
      },
      total_ad_revenue_eur: channels.reduce((s, c) => s + c.ad_revenue_eur, 0),
    },
    channels,
    shows,
    advertisers,
    campaigns,
    audienceSegments,
    wireStories,
    news,
  };
}
