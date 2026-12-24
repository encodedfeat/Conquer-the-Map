-- Conquer the Map — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor to initialize the database.

CREATE TABLE IF NOT EXISTS countries (
  id VARCHAR(3) PRIMARY KEY,            -- ISO-2 or ISO-3 code
  name VARCHAR(100) NOT NULL,
  flag_emoji VARCHAR(10) NOT NULL,
  current_owner VARCHAR(3) REFERENCES countries(id),
  status VARCHAR(20) DEFAULT 'alive' CHECK (status IN ('alive', 'eliminated')),
  color VARCHAR(7) NOT NULL             -- Hex color for empire fill
);

CREATE TABLE IF NOT EXISTS matches (
  id VARCHAR(64) PRIMARY KEY,
  day_number INT NOT NULL,
  country_a VARCHAR(3) NOT NULL REFERENCES countries(id),
  country_b VARCHAR(3) NOT NULL REFERENCES countries(id),
  is_featured BOOLEAN DEFAULT false,
  scheduled_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'active', 'ended')),
  votes_a BIGINT DEFAULT 0,
  votes_b BIGINT DEFAULT 0,
  winner VARCHAR(3) REFERENCES countries(id)
);

CREATE TABLE IF NOT EXISTS daily_history (
  day_number INT PRIMARY KEY,
  conquered_map_state JSONB NOT NULL,    -- { "PK": "IN", "AR": "BR", ... }
  summary_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_countries_owner ON countries(current_owner);
CREATE INDEX IF NOT EXISTS idx_countries_status ON countries(status);
CREATE INDEX IF NOT EXISTS idx_matches_status_date ON matches(status, scheduled_date);
CREATE INDEX IF NOT EXISTS idx_matches_day ON matches(day_number);

-- Atomic Postgres Transaction RPC for Midnight UTC Conquest Rollover
-- Updates the match result, absorbs ALL territories currently held by the loser
-- into the winner's empire, and marks the loser as eliminated.
CREATE OR REPLACE FUNCTION conquer_territory(
  p_match_id VARCHAR(64),
  p_votes_a BIGINT,
  p_votes_b BIGINT,
  p_winner_id VARCHAR(3),
  p_loser_id VARCHAR(3)
) RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE matches
  SET
    votes_a = p_votes_a,
    votes_b = p_votes_b,
    winner = p_winner_id,
    status = 'ended'
  WHERE id = p_match_id;

  -- Winner absorbs every territory currently owned by the loser
  UPDATE countries
  SET current_owner = p_winner_id
  WHERE current_owner = p_loser_id;

  -- Mark loser as eliminated
  UPDATE countries
  SET status = 'eliminated'
  WHERE id = p_loser_id;
END;
$$;

-- Grant full access to server-side service_role (keeps public/anon locked out via RLS)
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON TABLE countries, matches, daily_history TO service_role;
GRANT EXECUTE ON FUNCTION conquer_territory(VARCHAR, BIGINT, BIGINT, VARCHAR, VARCHAR) TO service_role;

