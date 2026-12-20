/*
  # Add track position and reordering function

  1. Changes
    - Add position column to tracks table
    - Add function for reordering tracks

  2. New Functions
    - reorder_tracks: Updates track positions in bulk
*/

-- Add position column if it doesn't exist
ALTER TABLE tracks ADD COLUMN IF NOT EXISTS position integer DEFAULT 0;

-- Create function for reordering tracks
CREATE OR REPLACE FUNCTION reorder_tracks(track_ids uuid[], new_positions integer[])
RETURNS void AS $$
BEGIN
  FOR i IN 1..array_length(track_ids, 1) LOOP
    UPDATE tracks
    SET position = new_positions[i]
    WHERE id = track_ids[i];
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Create index on position for better performance
CREATE INDEX IF NOT EXISTS idx_tracks_position ON tracks(position);

-- Create index on user_id and position for efficient ordering per user
CREATE INDEX IF NOT EXISTS idx_tracks_user_position ON tracks(user_id, position);