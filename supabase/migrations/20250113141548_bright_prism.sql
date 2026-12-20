/*
  # Add verification badge to artist profiles
  
  1. Changes
    - Add is_verified column to artist_profiles table
    - Add policy to control verification status updates
  
  2. Security
    - Only authenticated users can update their own verification status
*/

-- Add is_verified column to artist_profiles
ALTER TABLE artist_profiles 
ADD COLUMN IF NOT EXISTS is_verified boolean DEFAULT false;

-- Create policy for verification status updates
CREATE POLICY "Users can update verification status"
  ON artist_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_artist_profiles_verified 
ON artist_profiles(is_verified);

COMMENT ON COLUMN artist_profiles.is_verified IS 'Indicates whether the artist profile is verified';