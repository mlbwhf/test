-- People who asked not to get optional emails (surveys, badge notices, invitations).
-- Service messages about a registration or an account are still sent.
CREATE TABLE IF NOT EXISTS email_opt_outs (
  email       text PRIMARY KEY,
  created_at  timestamptz NOT NULL DEFAULT now()
);
