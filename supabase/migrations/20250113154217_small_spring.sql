/*
  # Add verification status to artist profiles

  1. Changes
    - Add is_verified column to artist_profiles table
    - Add index for is_verified column
    - Add column comment

  Note: Policy creation is skipped since it already exists
*/

-- Add is_verified column to artist_profiles if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'artist_profiles' AND column_name = 'is_verified'
  ) THEN
    ALTER TABLE artist_profiles 
    ADD COLUMN is_verified boolean DEFAULT false;
  END IF;
END $$;

-- Add index for better query performance if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_artist_profiles_verified 
ON artist_profiles(is_verified);

-- Add column comment
COMMENT ON COLUMN artist_profiles.is_verified IS 'Indicates whether the artist profile is verified';