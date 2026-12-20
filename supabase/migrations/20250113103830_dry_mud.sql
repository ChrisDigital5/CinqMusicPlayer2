/*
  # Add track privacy settings

  1. Changes
    - Add `is_public` column to tracks table with default value of false
    - Update RLS policies to allow public access to public tracks
    - Add policy for authenticated users to view public tracks

  2. Security
    - Maintain existing RLS policies for user's own tracks
    - Add new policy for public track access
*/

-- Add is_public column
ALTER TABLE tracks ADD COLUMN IF NOT EXISTS is_public boolean DEFAULT false;

-- Allow public access to public tracks
CREATE POLICY "Anyone can view public tracks"
  ON tracks
  FOR SELECT
  USING (is_public = true);

-- Update existing policy for users to view their own tracks
DROP POLICY IF EXISTS "Users can view their own tracks" ON tracks;
CREATE POLICY "Users can view their own and public tracks"
  ON tracks
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_public = true);