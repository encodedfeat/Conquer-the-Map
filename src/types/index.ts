export type CountryStatus = "alive" | "eliminated";
export type MatchStatus = "upcoming" | "active" | "ended";

export interface Country {
  id: string; // ISO-2 code (e.g. "IN", "PK", "US")
  numeric_id: string; // ISO 3166-1 numeric string matching world-atlas countries-110m.json
  name: string;
  flag_emoji: string;
  current_owner: string; // Country.id of current sovereign owner
  status: CountryStatus;
  color: string; // Hex fill color
}

export interface Match {
  id: string;
  day_number: number;
  country_a: string;
  country_b: string;
  is_featured: boolean;
  scheduled_date: string; // YYYY-MM-DD
  status: MatchStatus;
  votes_a: number;
  votes_b: number;
  winner: string | null;
}

export interface MatchWithCountries extends Match {
  country_a_info: Country;
  country_b_info: Country;
  territories_a: number;
  territories_b: number;
}

export interface DailyHistory {
  day_number: number;
  conquered_map_state: Record<string, string>; // { [country_iso]: owner_iso }
  summary_text: string;
  created_at: string;
}

export interface TournamentStats {
  day_number: number;
  empires_left: number;
  conquered_count: number;
  total_countries: number;
  next_rollover_utc: string; // ISO timestamp for next 00:00 UTC
}

export interface MatchesResponse {
  stats: TournamentStats;
  active: MatchWithCountries[];
  upcoming: MatchWithCountries[];
  recent_ended: MatchWithCountries[];
  past_ended: MatchWithCountries[];
  mode: "production" | "demo";
  storage?: {
    supabase: boolean;
    redis: boolean;
  };
}

export interface MapCountryOwnership {
  id: string;
  numeric_id: string;
  name: string;
  flag_emoji: string;
  current_owner: string;
  owner_name: string;
  owner_flag: string;
  status: CountryStatus;
  color: string;
}

export interface EmpireSummary {
  id: string;
  name: string;
  flag_emoji: string;
  color: string;
  territory_count: number;
  territories: string[]; // names of conquered countries
}

export interface MapResponse {
  stats: TournamentStats;
  countries: Record<string, MapCountryOwnership>; // keyed by ISO-2 id
  by_numeric_id: Record<string, MapCountryOwnership>; // keyed by world-atlas numeric id
  empires: EmpireSummary[];
  daily_history: DailyHistory[];
  featured_clash: {
    match_id: string;
    country_a: string;
    country_b: string;
    numeric_a: string;
    numeric_b: string;
    label: string;
  } | null;
}

export interface VoteRequest {
  match_id: string;
  votes_a?: number;
  votes_b?: number;
  voted_country?: string;
  vote_count?: number;
  turnstile_token?: string;
}

export interface VoteResponse {
  match_id: string;
  voted_country?: string;
  accepted_votes: number;
  accepted_a: number;
  accepted_b: number;
  votes_a: number;
  votes_b: number;
  remaining_budget: number;
  used_budget: number;
}
