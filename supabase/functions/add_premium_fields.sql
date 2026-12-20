CREATE OR REPLACE FUNCTION add_premium_fields()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Add columns if they don't exist
  BEGIN
    ALTER TABLE profiles
    ADD COLUMN is_premium boolean DEFAULT false;
  EXCEPTION
    WHEN duplicate_column THEN
      NULL;
  END;

  BEGIN
    ALTER TABLE profiles
    ADD COLUMN premium_since timestamp with time zone;
  EXCEPTION
    WHEN duplicate_column THEN
      NULL;
  END;

  BEGIN
    ALTER TABLE profiles
    ADD COLUMN stripe_customer_id text;
  EXCEPTION
    WHEN duplicate_column THEN
      NULL;
  END;
END;
$$;
