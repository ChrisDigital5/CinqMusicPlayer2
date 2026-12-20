/*
  # Update tracks table to use text IDs

  1. Changes
    - Change track ID column from UUID to text to support both YouTube IDs and local file IDs
    
  2. Security
    - Maintain existing RLS policies
    - No data loss - existing UUIDs will be preserved as text
*/

-- Temporarily disable RLS
ALTER TABLE tracks DISABLE ROW LEVEL SECURITY;

-- Create new tracks table with text ID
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

-- Copy data from old table to new table
INSERT INTO new_tracks 
SELECT id::text, title, artist, type, url, thumbnail, genre, is_public, position, user_id, created_at
FROM tracks;

-- Drop old table and rename new table
DROP TABLE tracks;
ALTER TABLE new_tracks RENAME TO tracks;

-- Recreate indexes
CREATE INDEX idx_tracks_position ON tracks(position);
CREATE INDEX idx_tracks_user_position ON tracks(user_id, position);

-- Re-enable RLS
ALTER TABLE tracks ENABLE ROW LEVEL SECURITY;

-- Recreate RLS policies
CREATE POLICY "Users can insert their own tracks"
  ON tracks
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own and public tracks"
  ON tracks
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Anyone can view public tracks"
  ON tracks
  FOR SELECT
  USING (is_public = true);

CREATE POLICY "Users can update their own tracks"
  ON tracks
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tracks"
  ON tracks
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Update reorder_tracks function to use text IDs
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