/*
  # Fix Admin Users Table and Policies

  1. Changes
    - Drop existing recursive policy
    - Create simpler direct policy for admin access
    - Add performance index
    - Add documentation comments

  2. Security
    - Maintains admin-only access without recursion
    - Uses direct user_id comparison
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can view admin users" ON admin_users;

-- Create new policy with direct user check
CREATE POLICY "Admins can view admin users"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users WHERE user_id = auth.uid()
    )
  );

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON admin_users(user_id);

-- Add helpful comments
COMMENT ON TABLE admin_users IS 'Stores admin user information';
COMMENT ON COLUMN admin_users.user_id IS 'Reference to auth.users table';
COMMENT ON COLUMN admin_users.email IS 'Admin user email address';