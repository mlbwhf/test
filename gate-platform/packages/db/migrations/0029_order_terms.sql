-- When the buyer ticked "18 or older and agree to the terms" at checkout (null: placed before the box existed, or through the API).
ALTER TABLE orders ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz;
