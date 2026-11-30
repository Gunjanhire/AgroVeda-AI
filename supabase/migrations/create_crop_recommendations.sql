-- ====================================================================
-- KrishiMitra AI: Crop Recommendations Table & RLS Setup
-- ====================================================================
-- Relationship:
--   user_id references public.profiles(id) with ON DELETE CASCADE.
--   Stores farmer-saved crop recommendations along with suitability
--   scores, transparent reasons, and the input snapshot used.
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.crop_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  crop_name TEXT NOT NULL,
  suitability_score INTEGER NOT NULL CHECK (suitability_score >= 0 AND suitability_score <= 100),
  recommendation_reasons JSONB NOT NULL DEFAULT '[]'::jsonb,
  input_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast chronological lookups per authenticated farmer
CREATE INDEX IF NOT EXISTS idx_crop_recommendations_user_created
  ON public.crop_recommendations (user_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.crop_recommendations ENABLE ROW LEVEL SECURITY;

-- Drop any previous policies safely before recreating
DROP POLICY IF EXISTS "Allow authenticated users to select own crop recommendations" ON public.crop_recommendations;
DROP POLICY IF EXISTS "Allow authenticated users to insert own crop recommendations" ON public.crop_recommendations;
DROP POLICY IF EXISTS "Allow authenticated users to update own crop recommendations" ON public.crop_recommendations;
DROP POLICY IF EXISTS "Allow authenticated users to delete own crop recommendations" ON public.crop_recommendations;

-- Policy 1: Authenticated users can SELECT only their own saved recommendations
CREATE POLICY "Allow authenticated users to select own crop recommendations"
  ON public.crop_recommendations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy 2: Authenticated users can INSERT only their own saved recommendations
CREATE POLICY "Allow authenticated users to insert own crop recommendations"
  ON public.crop_recommendations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy 3: Authenticated users can UPDATE only their own saved recommendations
CREATE POLICY "Allow authenticated users to update own crop recommendations"
  ON public.crop_recommendations FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy 4: Authenticated users can DELETE only their own saved recommendations
CREATE POLICY "Allow authenticated users to delete own crop recommendations"
  ON public.crop_recommendations FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
