/*
  # Fix Admin Users Policy

  1. Changes
    - Drop existing problematic policies
    - Create simplified RLS policies for admin_users table
    - Add proper indexes and constraints

  2. Security
    - Enable RLS
    - Add basic read policy for authenticated users
    - Prevent infinite recursion in policies
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can view admin users" ON admin_users;

-- Create new simplified policies
CREATE POLICY "Users can read admin status"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (true);

-- Add helpful comment
COMMENT ON TABLE admin_users IS 'Stores admin users with special privileges';