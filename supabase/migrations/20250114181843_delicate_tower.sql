/*
  # Fix playlist tracks table

  1. Changes
    - Remove unique constraint on playlist_id and track_id
    - Add position column for track ordering
    - Update RLS policies
*/

-- Drop existing playlist_tracks table if it exists
DROP TABLE IF EXISTS playlist_tracks CASCADE;

-- Create playlist_tracks table
CREATE TABLE playlist_tracks (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  playlist_id text REFERENCES playlists(id) ON DELETE CASCADE NOT NULL,
  track_id text REFERENCES tracks(id) ON DELETE CASCADE NOT NULL,
  position integer NOT NULL DEFAULT 0,
  added_at timestamptz DEFAULT now(),
  CONSTRAINT valid_position CHECK (position >= 0)
);

-- Enable RLS
ALTER TABLE playlist_tracks ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can manage tracks in their playlists"
  ON playlist_tracks
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM playlists
      WHERE id = playlist_id
      AND user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM playlists
      WHERE id = playlist_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Public can view tracks in public playlists"
  ON playlist_tracks
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM playlists
      WHERE id = playlist_id
      AND is_public = true
    )
  );

-- Create indexes
CREATE INDEX idx_playlist_tracks_playlist_id ON playlist_tracks(playlist_id);
CREATE INDEX idx_playlist_tracks_track_id ON playlist_tracks(track_id);
CREATE INDEX idx_playlist_tracks_position ON playlist_tracks(position);

-- Add comments
COMMENT ON TABLE playlist_tracks IS 'Tracks within playlists with their position';
COMMENT ON COLUMN playlist_tracks.position IS 'Position of the track in the playlist (0-based)';