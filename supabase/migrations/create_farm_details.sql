-- ====================================================================
-- KrishiMitra AI: Farm Details Table & Row Level Security (RLS) Setup
-- ====================================================================
-- Relationship:
--   user_id references public.profiles(id) with ON DELETE CASCADE.
--   Enforces 1:1 relationship via UNIQUE(user_id).
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.farm_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  state TEXT NOT NULL DEFAULT 'Punjab',
  district TEXT NOT NULL DEFAULT 'Ludhiana',
  village TEXT NOT NULL DEFAULT 'Gill Patti',
  land_area NUMERIC NOT NULL DEFAULT 8.5,
  soil_type TEXT NOT NULL DEFAULT 'Alluvial Loam',
  irrigation_method TEXT NOT NULL DEFAULT 'Tube-well / Borewell',
  current_crops TEXT NOT NULL DEFAULT 'Wheat (PBW-725), Yellow Mustard',
  farming_experience TEXT NOT NULL DEFAULT '15 - 25 Years (Master Farmer)',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.farm_details ENABLE ROW LEVEL SECURITY;

-- Drop any previous policies if re-running
DROP POLICY IF EXISTS "Allow authenticated users to select own farm details" ON public.farm_details;
DROP POLICY IF EXISTS "Allow authenticated users to insert own farm details" ON public.farm_details;
DROP POLICY IF EXISTS "Allow authenticated users to update own farm details" ON public.farm_details;

-- Policy 1: Authenticated users can SELECT only their own record
CREATE POLICY "Allow authenticated users to select own farm details"
  ON public.farm_details FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy 2: Authenticated users can INSERT only their own record
CREATE POLICY "Allow authenticated users to insert own farm details"
  ON public.farm_details FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy 3: Authenticated users can UPDATE only their own record
CREATE POLICY "Allow authenticated users to update own farm details"
  ON public.farm_details FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
