/*
  # Update artist profiles table for image handling

  1. Changes
    - Add validation for image URLs
    - Add validation for social media URLs
    - Add indexes for better query performance
  
  2. Security
    - Maintain existing RLS policies
    - Add URL format validation
*/

-- Add URL format validation functions
CREATE OR REPLACE FUNCTION is_valid_url(text) RETURNS boolean AS $$
BEGIN
  RETURN $1 ~* '^https?:\/\/[^\s\/$.?#].[^\s]*$';
EXCEPTION
  WHEN others THEN
    RETURN false;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Add constraints for URL validation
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

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_artist_profiles_user_id ON artist_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_name ON artist_profiles(name);

COMMENT ON TABLE artist_profiles IS 'Stores artist profile information including social media links and profile images';
COMMENT ON COLUMN artist_profiles.profile_image IS 'URL to the artist''s profile image (must be a valid HTTPS URL)';