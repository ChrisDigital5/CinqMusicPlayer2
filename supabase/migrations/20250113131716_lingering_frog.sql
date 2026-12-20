/*
  # Create artist profiles table

  1. New Tables
    - `artist_profiles`
      - `id` (text, primary key)
      - `name` (text, unique)
      - `bio` (text)
      - `profile_image` (text)
      - `facebook_url` (text)
      - `instagram_url` (text)
      - `twitter_url` (text)
      - `youtube_url` (text)
      - `website_url` (text)
      - `user_id` (uuid, references auth.users)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `artist_profiles` table
    - Add policies for authenticated users to manage their profiles
    - Add policy for public read access
*/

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

ALTER TABLE artist_profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to manage their own profiles
CREATE POLICY "Users can manage their own artist profiles"
  ON artist_profiles
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow public read access
CREATE POLICY "Public can view artist profiles"
  ON artist_profiles
  FOR SELECT
  TO public
  USING (true);

-- Create function to update updated_at timestamp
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