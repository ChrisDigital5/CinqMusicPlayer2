/*
  # Add stored procedure for reordering playlist tracks

  1. New Functions
    - `reorder_playlist_tracks`: Stored procedure for updating track positions in a playlist
  
  2. Changes
    - Add function to handle track reordering with position updates
    - Add validation to ensure playlist exists
*/

CREATE OR REPLACE FUNCTION reorder_playlist_tracks(
  playlist_id text,
  track_positions jsonb
)
RETURNS void AS $$
BEGIN
  -- Validate playlist exists
  IF NOT EXISTS (SELECT 1 FROM playlists WHERE id = playlist_id) THEN
    RAISE EXCEPTION 'Playlist not found';
  END IF;

  -- Update positions
  UPDATE playlist_tracks pt
  SET position = (track_positions ->> pt.id)::integer
  WHERE pt.playlist_id = reorder_playlist_tracks.playlist_id
  AND track_positions ? pt.id::text;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;