import type { Country, DailyHistory, Match } from "@/types";

// Soft rose, blush, coral, salmon, peach & mauve palette matching the Conquer the Map aesthetic
const EMPIRE_PALETTE = [
  "#F48FB1",
  "#F06292",
  "#FF8A9E",
  "#F8BBD0",
  "#EC708B",
  "#FF9EAA",
  "#E57399",
  "#F5A3B7",
  "#FF758C",
  "#E88CA5",
  "#F9B4C4",
  "#D96B8A",
  "#F29CB0",
  "#EA7D9B",
  "#FFB3C1",
  "#DF7490",
  "#F6A8BA",
  "#E46A8E",
  "#FBC4D0",
  "#EC839E",
];

function colorForIndex(i: number): string {
  return EMPIRE_PALETTE[i % EMPIRE_PALETTE.length];
}

// Comprehensive world country catalog mapped to ISO 3166-1 numeric IDs in world-atlas/countries-110m.json
const RAW_COUNTRIES: Array<[string, string, string, string]> = [
  // [ISO-2, numeric_id (3-digit zero-padded), Name, Flag]
  ["AF", "004", "Afghanistan", "🇦🇫"],
  ["AL", "008", "Albania", "🇦🇱"],
  ["DZ", "012", "Algeria", "🇩🇿"],
  ["AO", "024", "Angola", "🇦🇴"],
  ["AR", "032", "Argentina", "🇦🇷"],
  ["AM", "051", "Armenia", "🇦🇲"],
  ["AU", "036", "Australia", "🇦🇺"],
  ["AT", "040", "Austria", "🇦🇹"],
  ["AZ", "031", "Azerbaijan", "🇦🇿"],
  ["BS", "044", "Bahamas", "🇧🇸"],
  ["BD", "050", "Bangladesh", "🇧🇩"],
  ["BY", "112", "Belarus", "🇧🇾"],
  ["BE", "056", "Belgium", "🇧🇪"],
  ["BZ", "084", "Belize", "🇧🇿"],
  ["BJ", "204", "Benin", "🇧🇯"],
  ["BT", "064", "Bhutan", "🇧🇹"],
  ["BO", "068", "Bolivia", "🇧🇴"],
  ["BA", "070", "Bosnia & Herzegovina", "🇧🇦"],
  ["BW", "072", "Botswana", "🇧🇼"],
  ["BR", "076", "Brazil", "🇧🇷"],
  ["BN", "096", "Brunei", "🇧🇳"],
  ["BG", "100", "Bulgaria", "🇧🇬"],
  ["BF", "854", "Burkina Faso", "🇧🇫"],
  ["BI", "108", "Burundi", "🇧🇮"],
  ["KH", "116", "Cambodia", "🇰🇭"],
  ["CM", "120", "Cameroon", "🇨🇲"],
  ["CA", "124", "Canada", "🇨🇦"],
  ["CF", "140", "Central African Republic", "🇨🇫"],
  ["TD", "148", "Chad", "🇹🇩"],
  ["CL", "152", "Chile", "🇨🇱"],
  ["CN", "156", "China", "🇨🇳"],
  ["CO", "170", "Colombia", "🇨🇴"],
  ["CG", "178", "Congo", "🇨🇬"],
  ["CD", "180", "DR Congo", "🇨🇩"],
  ["CR", "188", "Costa Rica", "🇨🇷"],
  ["CI", "384", "Côte d'Ivoire", "🇨🇮"],
  ["HR", "191", "Croatia", "🇭🇷"],
  ["CU", "192", "Cuba", "🇨🇺"],
  ["CY", "196", "Cyprus", "🇨🇾"],
  ["CZ", "203", "Czechia", "🇨🇿"],
  ["DK", "208", "Denmark", "🇩🇰"],
  ["DJ", "262", "Djibouti", "🇩🇯"],
  ["DO", "214", "Dominican Republic", "🇩🇴"],
  ["EC", "218", "Ecuador", "🇪🇨"],
  ["EG", "818", "Egypt", "🇪🇬"],
  ["SV", "222", "El Salvador", "🇸🇻"],
  ["GQ", "226", "Equatorial Guinea", "🇬🇶"],
  ["ER", "232", "Eritrea", "🇪🇷"],
  ["EE", "233", "Estonia", "🇪🇪"],
  ["SZ", "748", "Eswatini", "🇸🇿"],
  ["ET", "231", "Ethiopia", "🇪🇹"],
  ["FK", "238", "Falkland Islands", "🇫🇰"],
  ["FJ", "242", "Fiji", "🇫🇯"],
  ["FI", "246", "Finland", "🇫🇮"],
  ["FR", "250", "France", "🇫🇷"],
  ["GA", "266", "Gabon", "🇬🇦"],
  ["GM", "270", "Gambia", "🇬🇲"],
  ["GE", "268", "Georgia", "🇬🇪"],
  ["DE", "276", "Germany", "🇩🇪"],
  ["GH", "288", "Ghana", "🇬🇭"],
  ["GR", "300", "Greece", "🇬🇷"],
  ["GL", "304", "Greenland", "🇬🇱"],
  ["GT", "320", "Guatemala", "🇬🇹"],
  ["GN", "324", "Guinea", "🇬🇳"],
  ["GW", "624", "Guinea-Bissau", "🇬🇼"],
  ["GY", "328", "Guyana", "🇬🇾"],
  ["HT", "332", "Haiti", "🇭🇹"],
  ["HN", "340", "Honduras", "🇭🇳"],
  ["HU", "348", "Hungary", "🇭🇺"],
  ["IS", "352", "Iceland", "🇮🇸"],
  ["IN", "356", "India", "🇮🇳"],
  ["ID", "360", "Indonesia", "🇮🇩"],
  ["IR", "364", "Iran", "🇮🇷"],
  ["IQ", "368", "Iraq", "🇮🇶"],
  ["IE", "372", "Ireland", "🇮🇪"],
  ["IL", "376", "Israel", "🇮🇱"],
  ["IT", "380", "Italy", "🇮🇹"],
  ["JM", "388", "Jamaica", "🇯🇲"],
  ["JP", "392", "Japan", "🇯🇵"],
  ["JO", "400", "Jordan", "🇯🇴"],
  ["KZ", "398", "Kazakhstan", "🇰🇿"],
  ["KE", "404", "Kenya", "🇰🇪"],
  ["KP", "408", "North Korea", "🇰🇵"],
  ["KR", "410", "South Korea", "🇰🇷"],
  ["KW", "414", "Kuwait", "🇰🇼"],
  ["KG", "417", "Kyrgyzstan", "🇰🇬"],
  ["LA", "418", "Laos", "🇱🇦"],
  ["LV", "428", "Latvia", "🇱🇻"],
  ["LB", "422", "Lebanon", "🇱🇧"],
  ["LS", "426", "Lesotho", "🇱🇸"],
  ["LR", "430", "Liberia", "🇱🇷"],
  ["LY", "434", "Libya", "🇱🇾"],
  ["LT", "440", "Lithuania", "🇱🇹"],
  ["LU", "442", "Luxembourg", "🇱🇺"],
  ["MG", "450", "Madagascar", "🇲🇬"],
  ["MW", "454", "Malawi", "🇲🇼"],
  ["MY", "458", "Malaysia", "🇲🇾"],
  ["ML", "466", "Mali", "🇲🇱"],
  ["MR", "478", "Mauritania", "🇲🇷"],
  ["MX", "484", "Mexico", "🇲🇽"],
  ["MD", "498", "Moldova", "🇲🇩"],
  ["MN", "496", "Mongolia", "🇲🇳"],
  ["ME", "499", "Montenegro", "🇲🇪"],
  ["MA", "504", "Morocco", "🇲🇦"],
  ["MZ", "508", "Mozambique", "🇲🇿"],
  ["MM", "104", "Myanmar", "🇲🇲"],
  ["NA", "516", "Namibia", "🇳🇦"],
  ["NP", "524", "Nepal", "🇳🇵"],
  ["NL", "528", "Netherlands", "🇳🇱"],
  ["NC", "540", "New Caledonia", "🇳🇨"],
  ["NZ", "554", "New Zealand", "🇳🇿"],
  ["NI", "558", "Nicaragua", "🇳🇮"],
  ["NE", "562", "Niger", "🇳🇪"],
  ["NG", "566", "Nigeria", "🇳🇬"],
  ["MK", "807", "North Macedonia", "🇲🇰"],
  ["NO", "578", "Norway", "🇳🇴"],
  ["OM", "512", "Oman", "🇴🇲"],
  ["PK", "586", "Pakistan", "🇵🇰"],
  ["PS", "275", "Palestine", "🇵🇸"],
  ["PA", "591", "Panama", "🇵🇦"],
  ["PG", "598", "Papua New Guinea", "🇵🇬"],
  ["PY", "600", "Paraguay", "🇵🇾"],
  ["PE", "604", "Peru", "🇵🇪"],
  ["PH", "608", "Philippines", "🇵🇭"],
  ["PL", "616", "Poland", "🇵🇱"],
  ["PT", "620", "Portugal", "🇵🇹"],
  ["PR", "630", "Puerto Rico", "🇵🇷"],
  ["QA", "634", "Qatar", "🇶🇦"],
  ["RO", "642", "Romania", "🇷🇴"],
  ["RU", "643", "Russia", "🇷🇺"],
  ["RW", "646", "Rwanda", "🇷🇼"],
  ["SA", "682", "Saudi Arabia", "🇸🇦"],
  ["SN", "686", "Senegal", "🇸🇳"],
  ["RS", "688", "Serbia", "🇷🇸"],
  ["SL", "694", "Sierra Leone", "🇸🇱"],
  ["SK", "703", "Slovakia", "🇸🇰"],
  ["SI", "705", "Slovenia", "🇸🇮"],
  ["SB", "090", "Solomon Islands", "🇸🇧"],
  ["SO", "706", "Somalia", "🇸🇴"],
  ["ZA", "710", "South Africa", "🇿🇦"],
  ["SS", "728", "South Sudan", "🇸🇸"],
  ["ES", "724", "Spain", "🇪🇸"],
  ["LK", "144", "Sri Lanka", "🇱🇰"],
  ["SD", "729", "Sudan", "🇸🇩"],
  ["SR", "740", "Suriname", "🇸🇷"],
  ["SE", "752", "Sweden", "🇸🇪"],
  ["CH", "756", "Switzerland", "🇨🇭"],
  ["SY", "760", "Syria", "🇸🇾"],
  ["TW", "158", "Taiwan", "🇹🇼"],
  ["TJ", "762", "Tajikistan", "🇹🇯"],
  ["TZ", "834", "Tanzania", "🇹🇿"],
  ["TH", "764", "Thailand", "🇹🇭"],
  ["TL", "626", "Timor-Leste", "🇹🇱"],
  ["TG", "768", "Togo", "🇹🇬"],
  ["TT", "780", "Trinidad & Tobago", "🇹🇹"],
  ["TN", "788", "Tunisia", "🇹🇳"],
  ["TR", "792", "Turkey", "🇹🇷"],
  ["TM", "795", "Turkmenistan", "🇹🇲"],
  ["UG", "800", "Uganda", "🇺🇬"],
  ["UA", "804", "Ukraine", "🇺🇦"],
  ["AE", "784", "United Arab Emirates", "🇦🇪"],
  ["GB", "826", "United Kingdom", "🇬🇧"],
  ["US", "840", "United States", "🇺🇸"],
  ["UY", "858", "Uruguay", "🇺🇾"],
  ["UZ", "860", "Uzbekistan", "🇺🇿"],
  ["VU", "548", "Vanuatu", "🇻🇺"],
  ["VE", "862", "Venezuela", "🇻🇪"],
  ["VN", "704", "Vietnam", "🇻🇳"],
  ["EH", "732", "Western Sahara", "🇪🇭"],
  ["YE", "887", "Yemen", "🇾🇪"],
  ["ZM", "894", "Zambia", "🇿🇲"],
  ["ZW", "716", "Zimbabwe", "🇿🇼"],
];

// Featured empire highlight colors so key empires pop distinctly on the pastel map
const FEATURED_COLORS: Record<string, string> = {
  IN: "#F0628C",
  PK: "#E57399",
  US: "#F2799B",
  CA: "#F8B4C6",
  BR: "#E86A8D",
  AR: "#F59DB5",
  GB: "#EC7397",
  FR: "#F7A6BC",
  GR: "#F489A8",
  TR: "#DF6B8F",
  JP: "#FF6B93",
  KR: "#F9A1B9",
  EG: "#EB7B9B",
  DZ: "#F396B0",
  AU: "#E97698",
  DE: "#E46E93",
  CN: "#F695AF",
  RU: "#F4A6BA",
  ZA: "#EB82A0",
  NG: "#E67294",
};

export const BASE_COUNTRIES: Country[] = RAW_COUNTRIES.map(
  ([id, numeric_id, name, flag_emoji], idx) => ({
    id,
    numeric_id,
    name,
    flag_emoji,
    current_owner: id,
    status: "alive",
    color: FEATURED_COLORS[id] ?? colorForIndex(idx),
  })
);

export const NUMERIC_BY_ISO: Record<string, string> = Object.fromEntries(
  BASE_COUNTRIES.map((c) => [c.id, c.numeric_id])
);

export const ISO_BY_NUMERIC: Record<string, string> = Object.fromEntries(
  BASE_COUNTRIES.map((c) => [c.numeric_id, c.id])
);

// Historical Day 1 -> Day 13 conquest waves for the demo tournament & timelapse replay
// Each wave is [winner_id, loser_id, summary]
const HISTORICAL_WAVES: Array<{
  day: number;
  conquests: Array<[string, string]>;
  summary: string;
}> = [
  {
    day: 1,
    conquests: [
      ["IN", "NP"],
      ["IN", "BT"],
      ["US", "MX"],
      ["BR", "UY"],
      ["GB", "IE"],
      ["FR", "BE"],
      ["AU", "NZ"],
    ],
    summary: "Day 1: Opening salvos! India, USA, Brazil, UK, France, and Australia claim first neighbors.",
  },
  {
    day: 2,
    conquests: [
      ["IN", "LK"],
      ["IN", "BD"],
      ["BR", "PY"],
      ["AR", "CL"],
      ["DE", "AT"],
      ["DE", "CH"],
      ["TR", "CY"],
    ],
    summary: "Day 2: Indian Empire expands across South Asia; Germany unifies the Alpine corridor.",
  },
  {
    day: 3,
    conquests: [
      ["US", "CU"],
      ["US", "GT"],
      ["US", "HN"],
      ["CA", "GL"],
      ["FR", "LU"],
      ["FR", "ES"],
      ["EG", "SD"],
    ],
    summary: "Day 3: USA pushes into Central America while France conquers Iberia.",
  },
  {
    day: 4,
    conquests: [
      ["IN", "MM"],
      ["IN", "TH"],
      ["BR", "BO"],
      ["BR", "PE"],
      ["GB", "IS"],
      ["GB", "NO"],
      ["JP", "TW"],
    ],
    summary: "Day 4: India reaches Southeast Asia; Brazil sweeps the Andes; UK takes the North Sea.",
  },
  {
    day: 5,
    conquests: [
      ["US", "NI"],
      ["US", "CR"],
      ["US", "PA"],
      ["FR", "PT"],
      ["FR", "IT"],
      ["TR", "SY"],
      ["TR", "GE"],
    ],
    summary: "Day 5: France dominates Western Europe; Turkey expands across the Levant.",
  },
  {
    day: 6,
    conquests: [
      ["IN", "LA"],
      ["IN", "KH"],
      ["IN", "VN"],
      ["BR", "CO"],
      ["BR", "EC"],
      ["DZ", "TN"],
      ["DZ", "MA"],
    ],
    summary: "Day 6: Indian Empire sweeps Indochina; Algeria rises as the Maghreb superpower.",
  },
  {
    day: 7,
    conquests: [
      ["AU", "PG"],
      ["AU", "FJ"],
      ["AU", "NC"],
      ["DE", "NL"],
      ["DE", "DK"],
      ["DE", "CZ"],
      ["EG", "LY"],
    ],
    summary: "Day 7: Australian Empire unifies Oceania; Egypt captures Libya.",
  },
  {
    day: 8,
    conquests: [
      ["IN", "MY"],
      ["IN", "ID"],
      ["BR", "VE"],
      ["BR", "GY"],
      ["BR", "SR"],
      ["GR", "AL"],
      ["GR", "MK"],
      ["GR", "BG"],
    ],
    summary: "Day 8: India crosses into Maritime Southeast Asia; Greece consolidates the Balkans.",
  },
  {
    day: 9,
    conquests: [
      ["CN", "MN"],
      ["CN", "KP"],
      ["RU", "BY"],
      ["RU", "KZ"],
      ["ZA", "NA"],
      ["ZA", "BW"],
      ["ZA", "ZW"],
    ],
    summary: "Day 9: Eurasian giants stir as China, Russia, and South Africa expand rapidly.",
  },
  {
    day: 10,
    conquests: [
      ["PK", "AF"],
      ["PK", "IR"],
      ["TR", "IQ"],
      ["TR", "AM"],
      ["TR", "AZ"],
      ["NG", "GH"],
      ["NG", "BJ"],
      ["NG", "TG"],
    ],
    summary: "Day 10: Pakistan builds a Western Asian bloc ahead of its clash with India.",
  },
  {
    day: 11,
    conquests: [
      ["US", "BS"],
      ["US", "JM"],
      ["US", "HT"],
      ["US", "DO"],
      ["US", "BZ"],
      ["US", "SV"],
      ["SA", "YE"],
      ["SA", "OM"],
      ["SA", "AE"],
      ["SA", "QA"],
      ["SA", "KW"],
    ],
    summary: "Day 11: USA unifies the Caribbean; Saudi Arabia claims the Arabian Peninsula.",
  },
  {
    day: 12,
    conquests: [
      ["DE", "PL"],
      ["DE", "SK"],
      ["DE", "HU"],
      ["DE", "SI"],
      ["DE", "HR"],
      ["EG", "SS"],
      ["EG", "ER"],
      ["EG", "DJ"],
      ["DZ", "EH"],
      ["DZ", "MR"],
      ["DZ", "ML"],
    ],
    summary: "Day 12: Central Europe falls to Germany; Egypt and Algeria expand across North Africa.",
  },
  {
    day: 13,
    conquests: [
      ["IN", "PH"],
      ["IN", "BN"],
      ["IN", "TL"],
      ["ZA", "LS"],
      ["ZA", "SZ"],
      ["ZA", "MZ"],
      ["ZA", "ZM"],
      ["ZA", "MW"],
      ["KE", "UG"],
      ["KE", "TZ"],
      ["KE", "RW"],
      ["KE", "BI"],
      ["SE", "FI"],
      ["SE", "EE"],
      ["SE", "LV"],
      ["SE", "LT"],
    ],
    summary: "Day 13: Nordic & East African consolidations set the stage for Day 14's Mega Clashes!",
  },
];

function getUtcDateString(offsetDays = 0): string {
  const now = new Date();
  now.setUTCDate(now.getUTCDate() + offsetDays);
  return now.toISOString().slice(0, 10);
}

export function buildInitialTournamentState(): {
  countries: Country[];
  matches: Match[];
  dailyHistory: DailyHistory[];
  currentDay: number;
} {
  const countries: Country[] = BASE_COUNTRIES.map((c) => ({ ...c }));
  const byId = new Map(countries.map((c) => [c.id, c]));

  const dailyHistory: DailyHistory[] = [];
  const baseTime = Date.now() - HISTORICAL_WAVES.length * 86_400_000;

  // Day 0 baseline snapshot
  dailyHistory.push({
    day_number: 0,
    conquered_map_state: Object.fromEntries(countries.map((c) => [c.id, c.id])),
    summary_text: "Day 0: Tournament begins — every sovereign nation stands alone.",
    created_at: new Date(baseTime - 86_400_000).toISOString(),
  });

  const historicalMatches: Match[] = [];

  for (const wave of HISTORICAL_WAVES) {
    const waveDate = getUtcDateString(-(14 - wave.day));
    wave.conquests.forEach(([winnerId, loserId], idx) => {
      const winner = byId.get(winnerId);
      const loser = byId.get(loserId);
      if (!winner || !loser) return;

      // Deterministic realistic vote counts for each historical match
      const seed = wave.day * 97 + idx * 31 + winnerId.charCodeAt(0) * 13;
      const baseVotes = 1_200_000 + ((seed * 193_939) % 6_800_000);
      const marginPct = 0.52 + ((seed % 18) / 100); // winner gets 52%..69%
      const winnerVotes = Math.round(baseVotes * marginPct);
      const loserVotes = Math.max(100_000, baseVotes - winnerVotes);
      const winnerIsA = (wave.day + idx) % 2 === 0;

      historicalMatches.push({
        id: `day${wave.day}-${winnerId.toLowerCase()}-${loserId.toLowerCase()}`,
        day_number: wave.day,
        country_a: winnerIsA ? winnerId : loserId,
        country_b: winnerIsA ? loserId : winnerId,
        is_featured: idx === 0,
        scheduled_date: waveDate,
        status: "ended",
        votes_a: winnerIsA ? winnerVotes : loserVotes,
        votes_b: winnerIsA ? loserVotes : winnerVotes,
        winner: winnerId,
      });

      for (const c of countries) {
        if (c.current_owner === loserId) {
          c.current_owner = winnerId;
        }
      }
      loser.status = "eliminated";
    });

    dailyHistory.push({
      day_number: wave.day,
      conquered_map_state: Object.fromEntries(
        countries.map((c) => [c.id, c.current_owner])
      ),
      summary_text: wave.summary,
      created_at: new Date(baseTime + wave.day * 86_400_000).toISOString(),
    });
  }

  const today = getUtcDateString(0);
  const tomorrow = getUtcDateString(1);
  const dayAfter = getUtcDateString(2);

  const matches: Match[] = [
    ...historicalMatches,
    // Day 14 Active Matches (matching the spec & mockup!)
    {
      id: "day14-in-pk",
      day_number: 14,
      country_a: "IN",
      country_b: "PK",
      is_featured: true,
      scheduled_date: today,
      status: "active",
      votes_a: 12_410_230,
      votes_b: 10_489_120,
      winner: null,
    },
    {
      id: "day14-br-ar",
      day_number: 14,
      country_a: "BR",
      country_b: "AR",
      is_featured: false,
      scheduled_date: today,
      status: "active",
      votes_a: 4_820_410,
      votes_b: 4_449_600,
      winner: null,
    },
    {
      id: "day14-gb-fr",
      day_number: 14,
      country_a: "GB",
      country_b: "FR",
      is_featured: false,
      scheduled_date: today,
      status: "active",
      votes_a: 3_615_900,
      votes_b: 3_763_480,
      winner: null,
    },
    {
      id: "day14-gr-tr",
      day_number: 14,
      country_a: "GR",
      country_b: "TR",
      is_featured: false,
      scheduled_date: today,
      status: "active",
      votes_a: 2_310_800,
      votes_b: 3_102_540,
      winner: null,
    },
    // Day 15 Tomorrow's Rivalry Schedule
    {
      id: "day15-us-ca",
      day_number: 15,
      country_a: "US",
      country_b: "CA",
      is_featured: true,
      scheduled_date: tomorrow,
      status: "upcoming",
      votes_a: 0,
      votes_b: 0,
      winner: null,
    },
    {
      id: "day15-jp-kr",
      day_number: 15,
      country_a: "JP",
      country_b: "KR",
      is_featured: false,
      scheduled_date: tomorrow,
      status: "upcoming",
      votes_a: 0,
      votes_b: 0,
      winner: null,
    },
    {
      id: "day15-eg-dz",
      day_number: 15,
      country_a: "EG",
      country_b: "DZ",
      is_featured: false,
      scheduled_date: tomorrow,
      status: "upcoming",
      votes_a: 0,
      votes_b: 0,
      winner: null,
    },
    // Day 16 Upcoming Schedule
    {
      id: "day16-de-se",
      day_number: 16,
      country_a: "DE",
      country_b: "SE",
      is_featured: true,
      scheduled_date: dayAfter,
      status: "upcoming",
      votes_a: 0,
      votes_b: 0,
      winner: null,
    },
    {
      id: "day16-za-ng",
      day_number: 16,
      country_a: "ZA",
      country_b: "NG",
      is_featured: false,
      scheduled_date: dayAfter,
      status: "upcoming",
      votes_a: 0,
      votes_b: 0,
      winner: null,
    },
    {
      id: "day16-cn-au",
      day_number: 16,
      country_a: "CN",
      country_b: "AU",
      is_featured: false,
      scheduled_date: dayAfter,
      status: "upcoming",
      votes_a: 0,
      votes_b: 0,
      winner: null,
    },
  ];

  return {
    countries,
    matches,
    dailyHistory,
    currentDay: 14,
  };
}
