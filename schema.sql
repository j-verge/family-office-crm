-- ============================================================
-- FAMILY OFFICE CRM — SUPABASE SCHEMA
-- Paste this entire script into Supabase SQL Editor and Run
-- ============================================================

-- TABLE: family_offices
CREATE TABLE family_offices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  batch_number INTEGER DEFAULT 1,
  company_name TEXT NOT NULL,
  city TEXT,
  state TEXT,
  region TEXT,
  website TEXT,
  contact_name TEXT,
  contact_title TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  focus_areas TEXT[],
  check_size TEXT DEFAULT 'TBD',
  stage_preference TEXT DEFAULT 'TBD',
  key_sectors TEXT DEFAULT 'TBD',
  aum_estimate TEXT DEFAULT 'TBD',
  risk_tolerance TEXT DEFAULT 'TBD',
  mission_based TEXT DEFAULT 'TBD',
  investment_philosophy TEXT DEFAULT 'TBD',
  key_messaging TEXT DEFAULT 'TBD',
  pitch_approach TEXT DEFAULT 'TBD',
  fit_assessment TEXT DEFAULT 'TBD',
  confidence_level TEXT DEFAULT 'Not yet researched',
  research_notes TEXT,
  relationship_status TEXT DEFAULT 'Prospect',
  internal_notes TEXT,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: outreach_logs
CREATE TABLE outreach_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  family_office_id UUID REFERENCES family_offices(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  user_name TEXT,
  contact_date TIMESTAMPTZ DEFAULT NOW(),
  contact_person TEXT,
  method TEXT,
  summary TEXT,
  outcome TEXT,
  next_steps TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLE: team_profiles
CREATE TABLE team_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  email TEXT,
  role TEXT DEFAULT 'member',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX idx_offices_company ON family_offices(company_name);
CREATE INDEX idx_offices_state ON family_offices(state);
CREATE INDEX idx_offices_risk ON family_offices(risk_tolerance);
CREATE INDEX idx_offices_status ON family_offices(relationship_status);
CREATE INDEX idx_offices_mission ON family_offices(mission_based);
CREATE INDEX idx_offices_stage ON family_offices(stage_preference);
CREATE INDEX idx_outreach_office ON outreach_logs(family_office_id);

-- ROW LEVEL SECURITY
ALTER TABLE family_offices ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth_read_offices" ON family_offices FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "auth_insert_offices" ON family_offices FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "auth_update_offices" ON family_offices FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "auth_read_outreach" ON outreach_logs FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "auth_insert_outreach" ON outreach_logs FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "auth_read_profiles" ON team_profiles FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "auth_insert_profile" ON team_profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "auth_update_profile" ON team_profiles FOR UPDATE USING (auth.role() = 'authenticated');

-- AUTO-CREATE PROFILE ON SIGNUP
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.team_profiles (id, full_name, email, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    COALESCE(new.raw_user_meta_data->>'role', 'member')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
