/*
  # Fix track table schema and constraints

  1. Changes
    - Recreate tracks table with proper ID handling
    - Add proper constraints and indexes
    - Update RLS policies
    - Fix reorder function
  
  2. Security
    - Maintain RLS policies
    - Ensure proper user access control
*/

-- Disable RLS temporarily
ALTER TABLE tracks DISABLE ROW LEVEL SECURITY;

-- Drop constraints if they exist
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'unique_user_track') THEN
        ALTER TABLE tracks DROP CONSTRAINT unique_user_track;
    END IF;
END $$;

-- Drop indexes if they exist
DROP INDEX IF EXISTS idx_tracks_position;
DROP INDEX IF EXISTS idx_tracks_user_position;
DROP INDEX IF EXISTS idx_tracks_url;

-- Create new tracks table
CREATE TABLE new_tracks (
    id text PRIMARY KEY,
    title text NOT NULL,
    artist text NOT NULL,
    type text NOT NULL CHECK (type IN ('youtube', 'local')),
    url text NOT NULL,
    thumbnail text NOT NULL,
    genre music_genre NOT NULL DEFAULT 'DANCEHALL',
    is_public boolean DEFAULT false,
    position integer DEFAULT 0,
    user_id uuid NOT NULL REFERENCES auth.users(id),
    created_at timestamptz DEFAULT now()
);

-- Copy data if old table exists
INSERT INTO new_tracks 
SELECT id::text, title, artist, type, url, thumbnail, genre, is_public, position, user_id, created_at
FROM tracks;

-- Drop old table
DROP TABLE tracks;

-- Rename new table
ALTER TABLE new_tracks RENAME TO tracks;

-- Create indexes and constraints
CREATE INDEX idx_tracks_position ON tracks(position);
CREATE INDEX idx_tracks_user_position ON tracks(user_id, position);
CREATE INDEX idx_tracks_url ON tracks(url);
ALTER TABLE tracks ADD CONSTRAINT unique_user_track UNIQUE (user_id, url);

-- Enable RLS
ALTER TABLE tracks ENABLE ROW LEVEL SECURITY;

-- Recreate policies
CREATE POLICY "Users can insert their own tracks"
    ON tracks FOR INSERT 
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own and public tracks"
    ON tracks FOR SELECT 
    TO authenticated
    USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Anyone can view public tracks"
    ON tracks FOR SELECT
    USING (is_public = true);

CREATE POLICY "Users can update their own tracks"
    ON tracks FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tracks"
    ON tracks FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- Update reorder function
CREATE OR REPLACE FUNCTION reorder_tracks(track_ids text[], new_positions integer[])
RETURNS void AS $$
BEGIN
    FOR i IN 1..array_length(track_ids, 1) LOOP
        UPDATE tracks
        SET position = new_positions[i]
        WHERE id = track_ids[i];
    END LOOP;
END;
$$ LANGUAGE plpgsql;