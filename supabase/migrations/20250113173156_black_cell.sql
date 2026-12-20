/*
  # Add playlist management system
  
  1. New Tables
    - `playlists`
      - `id` (text, primary key)
      - `name` (text, not null)
      - `description` (text)
      - `user_id` (uuid, references auth.users)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `playlist_tracks`
      - `id` (text, primary key)
      - `playlist_id` (text, references playlists)
      - `track_id` (text, references tracks)
      - `position` (integer)
      - `added_at` (timestamptz)
    
    - `liked_tracks`
      - `id` (text, primary key)
      - `user_id` (uuid, references auth.users)
      - `track_id` (text, references tracks)
      - `liked_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Add public read access for shared playlists
*/

-- Create playlists table
CREATE TABLE playlists (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name text NOT NULL,
  description text,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  is_public boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create playlist_tracks table
CREATE TABLE playlist_tracks (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  playlist_id text REFERENCES playlists(id) ON DELETE CASCADE NOT NULL,
  track_id text REFERENCES tracks(id) ON DELETE CASCADE NOT NULL,
  position integer NOT NULL,
  added_at timestamptz DEFAULT now(),
  UNIQUE (playlist_id, track_id)
);

-- Create liked_tracks table
CREATE TABLE liked_tracks (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  track_id text REFERENCES tracks(id) ON DELETE CASCADE NOT NULL,
  liked_at timestamptz DEFAULT now(),
  UNIQUE (user_id, track_id)
);

-- Enable RLS
ALTER TABLE playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlist_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE liked_tracks ENABLE ROW LEVEL SECURITY;

-- Playlists policies
CREATE POLICY "Users can manage their own playlists"
  ON playlists
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public can view public playlists"
  ON playlists
  FOR SELECT
  TO public
  USING (is_public = true);

-- Playlist tracks policies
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

-- Liked tracks policies
CREATE POLICY "Users can manage their liked tracks"
  ON liked_tracks
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_playlists_user_id ON playlists(user_id);
CREATE INDEX idx_playlist_tracks_playlist_id ON playlist_tracks(playlist_id);
CREATE INDEX idx_playlist_tracks_track_id ON playlist_tracks(track_id);
CREATE INDEX idx_liked_tracks_user_id ON liked_tracks(user_id);
CREATE INDEX idx_liked_tracks_track_id ON liked_tracks(track_id);

-- Add comments
COMMENT ON TABLE playlists IS 'User created playlists';
COMMENT ON TABLE playlist_tracks IS 'Tracks within playlists with their position';
COMMENT ON TABLE liked_tracks IS 'Tracks liked by users';