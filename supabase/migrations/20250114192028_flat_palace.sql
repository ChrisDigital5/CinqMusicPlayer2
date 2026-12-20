-- Drop existing policies
DROP POLICY IF EXISTS "Only admins can view admin users" ON admin_users;

-- Create new policies
CREATE POLICY "Admins can view admin users"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT user_id FROM admin_users
    )
  );

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON admin_users(user_id);

-- Add comments
COMMENT ON TABLE admin_users IS 'Stores admin user information';
COMMENT ON COLUMN admin_users.user_id IS 'Reference to auth.users table';
COMMENT ON COLUMN admin_users.email IS 'Admin user email address';