/*
  # Add genre column to tracks table

  1. Changes
    - Add genre column to tracks table with enum type
    - Set default genre to 'DANCEHALL'
    - Add check constraint to ensure valid genres
*/

-- Create enum type for genres
DO $$ BEGIN
  CREATE TYPE music_genre AS ENUM (
    'DANCEHALL', 'CHUTNEY', 'SOCA', 'DRILL', 'RAP/HIP-HOP', 'CALYPSO'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Add genre column if it doesn't exist
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'tracks' AND column_name = 'genre'
  ) THEN
    ALTER TABLE tracks ADD COLUMN genre music_genre DEFAULT 'DANCEHALL';
  END IF;
END $$;