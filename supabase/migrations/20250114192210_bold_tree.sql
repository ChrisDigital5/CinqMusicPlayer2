/*
  # Add Initial Admin Users

  1. Changes
    - Insert initial admin users (ogleton5@gmail.com and chrisdigital5@gmail.com)
    - Add error handling for non-existent users
    - Add helpful comments

  2. Security
    - Only inserts if users exist in auth.users
    - Uses safe error handling
*/

-- Function to safely insert admin users
DO $$ 
DECLARE
  user_id uuid;
BEGIN
  -- Insert ogleton5@gmail.com
  SELECT id INTO user_id FROM auth.users WHERE email = 'ogleton5@gmail.com' LIMIT 1;
  IF user_id IS NOT NULL THEN
    INSERT INTO admin_users (user_id, email)
    VALUES (user_id, 'ogleton5@gmail.com')
    ON CONFLICT (email) DO NOTHING;
  END IF;

  -- Insert chrisdigital5@gmail.com
  SELECT id INTO user_id FROM auth.users WHERE email = 'chrisdigital5@gmail.com' LIMIT 1;
  IF user_id IS NOT NULL THEN
    INSERT INTO admin_users (user_id, email)
    VALUES (user_id, 'chrisdigital5@gmail.com')
    ON CONFLICT (email) DO NOTHING;
  END IF;
END $$;

-- Add helpful comment
COMMENT ON TABLE admin_users IS 'Stores admin users with special privileges';