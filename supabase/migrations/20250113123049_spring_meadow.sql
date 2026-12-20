-- Add unique constraint for user_id and url combination
ALTER TABLE tracks
ADD CONSTRAINT unique_user_track UNIQUE (user_id, url);

-- Add index to improve lookup performance
CREATE INDEX idx_tracks_url ON tracks(url);

COMMENT ON CONSTRAINT unique_user_track ON tracks IS 'Prevents duplicate tracks for the same user';