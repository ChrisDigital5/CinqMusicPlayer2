-- Add premium-related fields to profiles table
ALTER TABLE profiles
ADD COLUMN is_premium boolean DEFAULT false,
ADD COLUMN premium_since timestamp with time zone,
ADD COLUMN stripe_customer_id text;
