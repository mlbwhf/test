-- Self-service email change: a one-time confirmation link sent to the new address.
ALTER TABLE auth_tokens DROP CONSTRAINT IF EXISTS auth_tokens_kind_check;
ALTER TABLE auth_tokens ADD CONSTRAINT auth_tokens_kind_check CHECK (kind IN ('oauth_state', 'login_code', 'email_link', 'email_change'));
