-- ====================================================================
-- KrishiMitra AI: Soil Test Bookings Table & Row Level Security (RLS)
-- ====================================================================
-- Relationship:
--   user_id references public.profiles(id) with ON DELETE CASCADE.
--   Initial status is strictly 'pending'.
--   Confirmed appointment dates & lab details are populated only by
--   authorized administrators.
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.soil_test_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  farm_location TEXT NOT NULL,
  preferred_date DATE NOT NULL,
  additional_info TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  confirmed_appointment_date DATE,
  assigned_lab_name TEXT,
  assigned_lab_address TEXT,
  assigned_lab_contact TEXT,
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fast retrieval of a farmer's booking history
CREATE INDEX IF NOT EXISTS idx_soil_test_bookings_user_created
  ON public.soil_test_bookings (user_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.soil_test_bookings ENABLE ROW LEVEL SECURITY;

-- Drop any previous policies if re-running
DROP POLICY IF EXISTS "Allow authenticated users to select own bookings" ON public.soil_test_bookings;
DROP POLICY IF EXISTS "Allow authenticated users to insert own pending bookings" ON public.soil_test_bookings;
DROP POLICY IF EXISTS "Allow authenticated users to cancel own pending bookings" ON public.soil_test_bookings;

-- Policy 1: Authenticated users can SELECT only their own booking records
CREATE POLICY "Allow authenticated users to select own bookings"
  ON public.soil_test_bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy 2: Authenticated users can INSERT only their own booking with 'pending' status
-- Prevents clients from forging confirmed appointments or lab assignments
CREATE POLICY "Allow authenticated users to insert own pending bookings"
  ON public.soil_test_bookings FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'pending'
    AND confirmed_appointment_date IS NULL
    AND assigned_lab_name IS NULL
    AND assigned_lab_address IS NULL
    AND assigned_lab_contact IS NULL
  );

-- Policy 3: Authenticated users can UPDATE only their own 'pending' booking to cancel it
-- Only authorized admins (service role) can confirm appointments or assign laboratories
CREATE POLICY "Allow authenticated users to cancel own pending bookings"
  ON public.soil_test_bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id AND status = 'pending')
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'cancelled'
    AND confirmed_appointment_date IS NULL
    AND assigned_lab_name IS NULL
    AND assigned_lab_address IS NULL
    AND assigned_lab_contact IS NULL
  );
