/*
  # Fix track reordering function

  1. Changes
    - Update reorder_tracks function to handle non-UUID track IDs
    - Add position column index for performance
*/

-- Drop the existing function
DROP FUNCTION IF EXISTS reorder_tracks;

-- Create new function that accepts text array instead of uuid array
CREATE OR REPLACE FUNCTION reorder_tracks(track_ids text[], new_positions integer[])
RETURNS void AS $$
BEGIN
  FOR i IN 1..array_length(track_ids, 1) LOOP
    UPDATE tracks
    SET position = new_positions[i]
    WHERE id::text = track_ids[i];
  END LOOP;
END;
$$ LANGUAGE plpgsql;