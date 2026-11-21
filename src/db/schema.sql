-- Doberman Hunt - Database Schema for Purchases & Entitlements

CREATE TABLE IF NOT EXISTS purchases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL CHECK (platform IN ('google_play', 'app_store')),
  product_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  transaction_id TEXT NOT NULL,
  original_transaction_id TEXT,
  purchase_token_hash TEXT,
  environment TEXT,
  state TEXT NOT NULL,
  purchased_at TEXT,
  revoked_at TEXT,
  raw_payload TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (platform, transaction_id)
);

CREATE TABLE IF NOT EXISTS entitlements (
  account_id TEXT NOT NULL,
  entitlement TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 0,
  source_purchase_id INTEGER REFERENCES purchases(id),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (account_id, entitlement)
);

CREATE INDEX IF NOT EXISTS idx_purchases_account ON purchases(account_id);
CREATE INDEX IF NOT EXISTS idx_purchases_token_hash ON purchases(purchase_token_hash);
