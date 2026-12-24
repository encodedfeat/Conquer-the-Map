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

// Phase 1 Schedule (14 Days, 4 battles/day = 56 unique matches, 112 unique countries)
// - Days 1 & 2: Underdog / lesser-known countries only
// - Days 3..14: 1 blockbuster clash of 2 big powerhouse countries + 3 underdog/regional clashes each day
export interface Phase1DayPlan {
  day: number;
  label: string;
  tier: "underdogs" | "mixed";
  matches: Array<[string, string]>; // first pair is featured
}

export const PHASE_1_SCHEDULE: Phase1DayPlan[] = [
  {
    day: 1,
    label: "Underdog Kickoff",
    tier: "underdogs",
    matches: [
      ["IS", "LU"],
      ["BT", "NP"],
      ["FJ", "VU"],
      ["BZ", "GY"],
    ],
  },
  {
    day: 2,
    label: "Underdog Round 2",
    tier: "underdogs",
    matches: [
      ["EE", "LV"],
      ["CR", "PA"],
      ["BW", "NA"],
      ["CY", "ME"],
    ],
  },
  {
    day: 3,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["IN", "PK"],
      ["AL", "MK"],
      ["LA", "KH"],
      ["SR", "TT"],
    ],
  },
  {
    day: 4,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["BR", "AR"],
      ["GE", "AM"],
      ["SV", "HN"],
      ["GM", "GW"],
    ],
  },
  {
    day: 5,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["US", "CA"],
      ["LT", "MD"],
      ["BN", "TL"],
      ["DJ", "ER"],
    ],
  },
  {
    day: 6,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["GB", "FR"],
      ["SI", "HR"],
      ["PY", "UY"],
      ["LS", "SZ"],
    ],
  },
  {
    day: 7,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["JP", "KR"],
      ["OM", "QA"],
      ["NI", "GT"],
      ["BJ", "TG"],
    ],
  },
  {
    day: 8,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["DE", "IT"],
      ["SK", "HU"],
      ["KG", "TJ"],
      ["RW", "BI"],
    ],
  },
  {
    day: 9,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["ES", "PT"],
      ["JO", "LB"],
      ["JM", "BS"],
      ["SL", "LR"],
    ],
  },
  {
    day: 10,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["TR", "GR"],
      ["AZ", "TM"],
      ["BO", "EC"],
      ["GA", "GQ"],
    ],
  },
  {
    day: 11,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["CN", "AU"],
      ["BA", "RS"],
      ["MN", "KZ"],
      ["MW", "ZM"],
    ],
  },
  {
    day: 12,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["EG", "MA"],
      ["BG", "RO"],
      ["KW", "AE"],
      ["SN", "MR"],
    ],
  },
  {
    day: 13,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["MX", "CO"],
      ["AT", "CH"],
      ["LK", "BD"],
      ["UG", "TZ"],
    ],
  },
  {
    day: 14,
    label: "Big Clash + Underdogs",
    tier: "mixed",
    matches: [
      ["ZA", "NG"],
      ["BE", "NL"],
      ["NO", "SE"],
      ["KE", "ET"],
    ],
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
  // Fresh Phase 1 Launch: all 172 countries start alive and sovereign
  const countries: Country[] = BASE_COUNTRIES.map((c) => ({
    ...c,
    current_owner: c.id,
    status: "alive",
  }));

  const dailyHistory: DailyHistory[] = [
    {
      day_number: 0,
      conquered_map_state: Object.fromEntries(
        countries.map((c) => [c.id, c.id])
      ),
      summary_text:
        "Phase 1 Launch: All 172 sovereign nations enter the tournament!",
      created_at: new Date().toISOString(),
    },
  ];

  // Day 1 is active immediately today; Days 2..14 are scheduled daily at 00:00 UTC starting tomorrow
  const matches: Match[] = [];
  for (const plan of PHASE_1_SCHEDULE) {
    const scheduledDate = getUtcDateString(plan.day - 1);
    plan.matches.forEach(([countryA, countryB], idx) => {
      matches.push({
        id: `p1-day${plan.day}-${countryA.toLowerCase()}-${countryB.toLowerCase()}`,
        day_number: plan.day,
        country_a: countryA,
        country_b: countryB,
        is_featured: idx === 0,
        scheduled_date: scheduledDate,
        status: plan.day === 1 ? "active" : "upcoming",
        votes_a: 0,
        votes_b: 0,
        winner: null,
      });
    });
  }

  return {
    countries,
    matches,
    dailyHistory,
    currentDay: 1,
  };
}
