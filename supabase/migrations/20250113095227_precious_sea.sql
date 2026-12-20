/*
  # Music Library Schema

  1. New Tables
    - `tracks`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `artist` (text, not null)
      - `type` (text, not null) - either 'youtube' or 'local'
      - `url` (text, not null)
      - `thumbnail` (text, not null)
      - `user_id` (uuid, not null) - references auth.users
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `tracks` table
    - Add policies for users to manage their own tracks
*/

CREATE TABLE tracks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  artist text NOT NULL,
  type text NOT NULL CHECK (type IN ('youtube', 'local')),
  url text NOT NULL,
  thumbnail text NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE tracks ENABLE ROW LEVEL SECURITY;

-- Allow users to insert their own tracks
CREATE POLICY "Users can insert their own tracks"
  ON tracks
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Allow users to view their own tracks
CREATE POLICY "Users can view their own tracks"
  ON tracks
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Allow users to update their own tracks
CREATE POLICY "Users can update their own tracks"
  ON tracks
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Allow users to delete their own tracks
CREATE POLICY "Users can delete their own tracks"
  ON tracks
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);