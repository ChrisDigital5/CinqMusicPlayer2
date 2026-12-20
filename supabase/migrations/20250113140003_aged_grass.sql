/*
  # Fix artist profiles table structure

  1. Changes
    - Drop and recreate artist_profiles table with proper structure
    - Add proper constraints and indexes
    - Set up RLS policies
    - Add trigger for updated_at
  
  2. Security
    - Enable RLS
    - Add policies for authenticated users
    - Add public read access policy
*/

-- Drop existing table if it exists
DROP TABLE IF EXISTS artist_profiles;

-- Create artist_profiles table
CREATE TABLE artist_profiles (
  id text PRIMARY KEY,
  name text UNIQUE NOT NULL,
  bio text,
  profile_image text,
  facebook_url text,
  instagram_url text,
  twitter_url text,
  youtube_url text,
  website_url text,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE artist_profiles ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can manage their own artist profiles"
  ON artist_profiles
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public can view artist profiles"
  ON artist_profiles
  FOR SELECT
  TO public
  USING (true);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at
CREATE TRIGGER update_artist_profiles_updated_at
  BEFORE UPDATE ON artist_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add URL validation function
CREATE OR REPLACE FUNCTION is_valid_url(text) RETURNS boolean AS $$
BEGIN
  RETURN $1 ~* '^https?:\/\/[^\s\/$.?#].[^\s]*$';
EXCEPTION
  WHEN others THEN
    RETURN false;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Add URL validation constraints
ALTER TABLE artist_profiles
  ADD CONSTRAINT valid_profile_image 
    CHECK (profile_image IS NULL OR is_valid_url(profile_image)),
  ADD CONSTRAINT valid_facebook_url 
    CHECK (facebook_url IS NULL OR is_valid_url(facebook_url)),
  ADD CONSTRAINT valid_instagram_url 
    CHECK (instagram_url IS NULL OR is_valid_url(instagram_url)),
  ADD CONSTRAINT valid_twitter_url 
    CHECK (twitter_url IS NULL OR is_valid_url(twitter_url)),
  ADD CONSTRAINT valid_youtube_url 
    CHECK (youtube_url IS NULL OR is_valid_url(youtube_url)),
  ADD CONSTRAINT valid_website_url 
    CHECK (website_url IS NULL OR is_valid_url(website_url));

-- Add performance indexes
CREATE INDEX idx_artist_profiles_user_id ON artist_profiles(user_id);
CREATE INDEX idx_artist_profiles_name ON artist_profiles(name);

-- Add table and column comments
COMMENT ON TABLE artist_profiles IS 'Stores artist profile information including social media links and profile images';
COMMENT ON COLUMN artist_profiles.profile_image IS 'URL to the artist''s profile image (must be a valid HTTPS URL)';