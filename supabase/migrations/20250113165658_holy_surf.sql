-- Create artist_profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS artist_profiles (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name text NOT NULL,
  bio text,
  profile_image text,
  facebook_url text,
  instagram_url text,
  twitter_url text,
  youtube_url text,
  website_url text,
  is_verified boolean DEFAULT false,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT unique_artist_name UNIQUE (name)
);

-- Enable RLS if not already enabled
ALTER TABLE artist_profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can manage their own artist profiles" ON artist_profiles;
DROP POLICY IF EXISTS "Anyone can view artist profiles" ON artist_profiles;

-- Create RLS policies
CREATE POLICY "Users can manage their own artist profiles"
  ON artist_profiles
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view artist profiles"
  ON artist_profiles
  FOR SELECT
  TO public
  USING (true);

-- Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_artist_profiles_user_id ON artist_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_name ON artist_profiles(name);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_verified ON artist_profiles(is_verified);

-- Add comments
COMMENT ON TABLE artist_profiles IS 'Stores artist profile information and social media links';
COMMENT ON COLUMN artist_profiles.name IS 'Unique artist name';
COMMENT ON COLUMN artist_profiles.is_verified IS 'Indicates if the artist profile is verified';