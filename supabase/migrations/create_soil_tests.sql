-- ====================================================================
-- KrishiMitra AI: Soil Tests Table & Row Level Security (RLS) Setup
-- ====================================================================
-- Relationship:
--   user_id references public.profiles(id) with ON DELETE CASCADE.
--   Supports multiple historical soil laboratory reports per user.
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.soil_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  test_date DATE NOT NULL DEFAULT CURRENT_DATE,
  sample_label TEXT NOT NULL DEFAULT 'Main Field Sample',
  nitrogen NUMERIC,
  phosphorus NUMERIC,
  potassium NUMERIC,
  soil_ph NUMERIC,
  organic_carbon NUMERIC,
  electrical_conductivity NUMERIC,
  soil_moisture NUMERIC,
  health_score INTEGER,
  overall_status TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fast retrieval of a farmer's chronological soil reports
CREATE INDEX IF NOT EXISTS idx_soil_tests_user_date
  ON public.soil_tests (user_id, test_date DESC, created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.soil_tests ENABLE ROW LEVEL SECURITY;

-- Drop any previous policies if re-running
DROP POLICY IF EXISTS "Allow authenticated users to select own soil tests" ON public.soil_tests;
DROP POLICY IF EXISTS "Allow authenticated users to insert own soil tests" ON public.soil_tests;
DROP POLICY IF EXISTS "Allow authenticated users to update own soil tests" ON public.soil_tests;
DROP POLICY IF EXISTS "Allow authenticated users to delete own soil tests" ON public.soil_tests;

-- Policy 1: Authenticated users can SELECT only their own soil reports
CREATE POLICY "Allow authenticated users to select own soil tests"
  ON public.soil_tests FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy 2: Authenticated users can INSERT only their own soil reports
CREATE POLICY "Allow authenticated users to insert own soil tests"
  ON public.soil_tests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy 3: Authenticated users can UPDATE only their own soil reports
CREATE POLICY "Allow authenticated users to update own soil tests"
  ON public.soil_tests FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy 4: Authenticated users can DELETE only their own soil reports
CREATE POLICY "Allow authenticated users to delete own soil tests"
  ON public.soil_tests FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
