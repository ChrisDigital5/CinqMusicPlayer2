/*
  # Add GOSPEL to music_genre enum

  1. Changes
    - Add 'GOSPEL' to the music_genre enum type
*/

ALTER TYPE music_genre ADD VALUE IF NOT EXISTS 'GOSPEL';