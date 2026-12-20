/*
  # Add Artist Followers Support

  1. New Tables
    - `artist_followers`
      - `id` (text, primary key)
      - `user_id` (uuid, references auth.users)
      - `artist_name` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `artist_followers` table
    - Add policies for authenticated users to manage their follows
    - Add policy for public read access

  3. Indexes
    - Add index on user_id for faster lookups
    - Add index on artist_name for faster lookups
    - Add unique constraint on user_id and artist_name combination
*/

-- Create artist_followers table
CREATE TABLE artist_followers (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  artist_name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT unique_artist_follow UNIQUE (user_id, artist_name)
);

-- Enable RLS
ALTER TABLE artist_followers ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can manage their own follows"
  ON artist_followers
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view artist followers"
  ON artist_followers
  FOR SELECT
  TO public
  USING (true);

-- Create indexes
CREATE INDEX idx_artist_followers_user_id ON artist_followers(user_id);
CREATE INDEX idx_artist_followers_artist_name ON artist_followers(artist_name);

-- Add comments
COMMENT ON TABLE artist_followers IS 'Stores user follows for artists';
COMMENT ON COLUMN artist_followers.artist_name IS 'Name of the artist being followed';