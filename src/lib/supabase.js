// src/lib/supabase.js
// ─────────────────────────────────────────────────────────────────────────────
// Supabase client initialisation.
//
// Supabase gives us:
//   - A free PostgreSQL database for the word bank
//   - Real-time updates (every player gets new words instantly)
//   - Row-level security so the public can only READ words
//   - Admin can INSERT/UPDATE/DELETE via the dashboard
//
// FREE TIER includes: 500MB database, 50,000 monthly active users
// Sign up at: https://supabase.com
// ─────────────────────────────────────────────────────────────────────────────

import { createClient } from '@supabase/supabase-js'

// These values come from .env — never hardcode them here
const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY

// Create the Supabase client — this is the single connection used everywhere
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON)

// ─────────────────────────────────────────────────────────────────────────────
// DATABASE SETUP — Run this SQL once in your Supabase SQL Editor
// (Supabase Dashboard → SQL Editor → New Query → paste and run)
// ─────────────────────────────────────────────────────────────────────────────
/*

-- Create the words table
CREATE TABLE IF NOT EXISTS words (
  id          TEXT PRIMARY KEY,          -- e.g. "FD001", "SL012"
  word        TEXT NOT NULL,             -- The target word
  category    TEXT NOT NULL,             -- Category name
  taboo       TEXT[] NOT NULL,           -- Array of 5 taboo words
  active      BOOLEAN DEFAULT true,      -- false = retired/hidden
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast category filtering
CREATE INDEX IF NOT EXISTS idx_words_category ON words(category);
CREATE INDEX IF NOT EXISTS idx_words_active   ON words(active);

-- Row Level Security: public can only READ active words
ALTER TABLE words ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active words"
  ON words FOR SELECT
  USING (active = true);

-- Seed data: insert your initial 60 words
-- (Run the seed file separately or paste the INSERT statements below)

-- Update trigger: auto-update updated_at on any change
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER words_updated_at
  BEFORE UPDATE ON words
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

*/

// ─────────────────────────────────────────────────────────────────────────────
// SEED SQL — paste into Supabase SQL Editor AFTER creating the table
// ─────────────────────────────────────────────────────────────────────────────
/*

INSERT INTO words (id, word, category, taboo) VALUES
('FD001','Nyama Choma','Food & Drink',         ARRAY['meat','grill','roast','barbecue','beef']),
('FD002','Ugali','Food & Drink',                ARRAY['maize','flour','stiff','porridge','dough']),
('FD003','Sukuma Wiki','Food & Drink',          ARRAY['kale','green','vegetable','week','collard']),
('FD004','Githeri','Food & Drink',              ARRAY['maize','beans','mix','boil','school']),
('FD005','Mandazi','Food & Drink',              ARRAY['doughnut','fry','bread','sweet','snack']),
('FD006','Chai ya Rangi','Food & Drink',        ARRAY['tea','milk','colour','brown','drink']),
('FD007','Omena','Food & Drink',                ARRAY['fish','small','lake','silver','Victoria']),
('FD008','Mutura','Food & Drink',               ARRAY['sausage','offal','grill','blood','intestine']),
('FD009','Chapati','Food & Drink',              ARRAY['flatbread','flour','roll','pan','Indian']),
('FD010','Pilau','Food & Drink',                ARRAY['rice','spice','cook','Mombasa','flavour']),
('FD011','Kibanda','Food & Drink',              ARRAY['stall','food','roadside','kiosk','cheap']),
('FD012','Tusker','Food & Drink',               ARRAY['beer','elephant','lager','brew','bottle']),
('PL001','Uhuru Park','Places & Landmarks',     ARRAY['Nairobi','park','freedom','garden','green']),
('PL002','Kibera','Places & Landmarks',         ARRAY['slum','Nairobi','large','settlement','informal']),
('PL003','Maasai Mara','Places & Landmarks',    ARRAY['safari','wildlife','wildebeest','reserve','plains']),
('PL004','Mount Kenya','Places & Landmarks',    ARRAY['mountain','highest','snow','climb','peak']),
('PL005','Mombasa Old Town','Places & Landmarks',ARRAY['coast','historic','Arab','port','Swahili']),
('PL006','Lake Nakuru','Places & Landmarks',    ARRAY['flamingo','Rift','pink','birds','national']),
('PL007','Lamu Old Town','Places & Landmarks',  ARRAY['island','UNESCO','donkey','heritage','coast']),
('PL008','Karura Forest','Places & Landmarks',  ARRAY['Nairobi','forest','trees','jog','urban']),
('PL009','Nairobi CBD','Places & Landmarks',    ARRAY['city','centre','downtown','business','traffic']),
('PL010','Lake Victoria','Places & Landmarks',  ARRAY['lake','largest','Africa','freshwater','fish']),
('PP001','Wangari Maathai','People & Personalities',ARRAY['trees','Nobel','environment','peace','professor']),
('PP002','Eliud Kipchoge','People & Personalities', ARRAY['marathon','runner','fastest','Olympics','sub-two']),
('PP003','Lupita Nyongo','People & Personalities',  ARRAY['actress','Oscar','Hollywood','12 Years','Mexico']),
('PP004','Jomo Kenyatta','People & Personalities',  ARRAY['first','president','independence','Harambee','founder']),
('PP005','Daniel arap Moi','People & Personalities',ARRAY['president','Nyayo','second','Kalenjin','era']),
('PP006','Ngugi wa Thiongo','People & Personalities',ARRAY['author','writer','novel','Gikuyu','Weep']),
('PP007','Akothee','People & Personalities',    ARRAY['singer','boss','lady','children','Siaya']),
('PP008','Sauti Sol','People & Personalities',  ARRAY['band','music','group','Afropop','four']),
('CT001','Matatu','Culture & Traditions',       ARRAY['bus','transport','vehicle','public','minibus']),
('CT002','Harambee','Culture & Traditions',     ARRAY['together','raise','funds','community','unity']),
('CT003','Leso','Culture & Traditions',         ARRAY['cloth','wrap','fabric','print','women']),
('CT004','Jua Kali','Culture & Traditions',     ARRAY['artisan','welding','open air','workshop','informal']),
('CT005','Boda Boda','Culture & Traditions',    ARRAY['motorcycle','bike','ride','taxi','two']),
('CT006','Ngoma','Culture & Traditions',        ARRAY['drum','dance','music','ceremony','beat']),
('CT007','Mahari','Culture & Traditions',       ARRAY['dowry','bride','price','cattle','marriage']),
('CT008','Nyumba Kumi','Culture & Traditions',  ARRAY['ten','houses','community','security','neighbours']),
('CT009','Safari','Culture & Traditions',       ARRAY['trip','travel','animals','tour','game']),
('CT010','Mama Mboga','Culture & Traditions',   ARRAY['vegetable','seller','market','woman','vendor']),
('PH001','Uhuru','Politics & History',          ARRAY['freedom','independence','president','son','Kenyatta']),
('PH002','Nyayo','Politics & History',          ARRAY['footstep','Moi','follow','legacy','era']),
('PH003','Jamhuri','Politics & History',        ARRAY['republic','day','December','independence','Kenya']),
('PH004','Mau Mau','Politics & History',        ARRAY['freedom','fighters','colonial','forest','rebellion']),
('PH005','Devolution','Politics & History',     ARRAY['counties','power','local','constitution','47']),
('PH006','Bomas of Kenya','Politics & History', ARRAY['culture','village','homestead','exhibit','Nairobi']),
('PH007','Huduma Namba','Politics & History',   ARRAY['ID','national','registration','biometric','number']),
('PH008','Kanjo','Politics & History',          ARRAY['county','council','askari','city','enforce']),
('SL001','Poa','Slang & Language',              ARRAY['cool','okay','fine','good','answer']),
('SL002','Niaje','Slang & Language',            ARRAY['how','greet','hello','what','ask']),
('SL003','Mbogi','Slang & Language',            ARRAY['gang','group','friends','crew','squad']),
('SL004','Fiti','Slang & Language',             ARRAY['fit','fine','well','healthy','good']),
('SL005','Chips Funga','Slang & Language',      ARRAY['chips','close','take','fries','package']),
('SL006','Ngeta','Slang & Language',            ARRAY['rob','steal','ambush','snatch','crime']),
('SL007','Manze','Slang & Language',            ARRAY['man','friend','address','hey','bro']),
('SL008','Niko Rada','Slang & Language',        ARRAY['broke','no money','zero','empty','poor']),
('SL009','Chali','Slang & Language',            ARRAY['guy','man','fellow','dude','person']),
('SL010','Sheng','Slang & Language',            ARRAY['slang','language','youth','mix','Nairobi']),
('SL011','Dem','Slang & Language',              ARRAY['girl','woman','lady','her','female']),
('SL012','Miraa','Slang & Language',            ARRAY['khat','chew','leaf','Meru','stimulant']);

*/
