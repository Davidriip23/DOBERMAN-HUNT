import { db, sha256 } from '../db/database.js';
import { PRODUCTS } from './products.js';

export interface GrantPurchaseInput {
  accountId: string;
  platform: 'google_play' | 'app_store';
  productId: string;
  transactionId: string;
  originalTransactionId?: string | null;
  purchaseToken?: string | null;
  environment?: string | null;
  state: 'purchased' | 'pending' | 'revoked' | 'refunded';
  rawPayload?: any;
}

export interface GrantResult {
  granted: boolean;
  alreadyProcessed: boolean;
  state: string;
}

export function savePurchaseAndGrant(input: GrantPurchaseInput): GrantResult {
  // Check if purchase already exists (idempotency by platform + transaction_id)
  const existingStmt = db.prepare(
    'SELECT id, state FROM purchases WHERE platform = ? AND transaction_id = ?'
  );
  const existing = existingStmt.get(input.platform, input.transactionId) as { id: number; state: string } | undefined;

  if (existing) {
    return {
      granted: existing.state === 'purchased',
      alreadyProcessed: true,
      state: existing.state
    };
  }

  const tokenHash = input.purchaseToken ? sha256(input.purchaseToken) : null;
  const rawJson = input.rawPayload ? JSON.stringify(input.rawPayload) : null;

  try {
    db.exec('BEGIN');

    const insertStmt = db.prepare(`
      INSERT INTO purchases (
        platform, product_id, account_id, transaction_id, original_transaction_id,
        purchase_token_hash, environment, state, purchased_at, raw_payload
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), ?)
    `);

    const result = insertStmt.run(
      input.platform,
      input.productId,
      input.accountId,
      input.transactionId,
      input.originalTransactionId || null,
      tokenHash,
      input.environment || null,
      input.state,
      rawJson
    );

    const purchaseId = Number(result.lastInsertRowid);

    if (input.productId === PRODUCTS.REMOVE_ADS && input.state === 'purchased') {
      const upsertStmt = db.prepare(`
        INSERT INTO entitlements (account_id, entitlement, active, source_purchase_id, updated_at)
        VALUES (?, ?, 1, ?, datetime('now'))
        ON CONFLICT(account_id, entitlement) DO UPDATE SET
          active = 1,
          source_purchase_id = excluded.source_purchase_id,
          updated_at = datetime('now')
      `);
      upsertStmt.run(input.accountId, PRODUCTS.REMOVE_ADS, purchaseId);
    }

    db.exec('COMMIT');

    return {
      granted: input.state === 'purchased',
      alreadyProcessed: false,
      state: input.state
    };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function getAccountEntitlements(accountId: string): Record<string, boolean> {
  const stmt = db.prepare(
    'SELECT entitlement FROM entitlements WHERE account_id = ? AND active = 1'
  );
  const rows = stmt.all(accountId) as { entitlement: string }[];
  const result: Record<string, boolean> = {};
  for (const row of rows) {
    result[row.entitlement] = true;
  }
  return result;
}

export function revokeEntitlementByTransaction(platform: string, transactionId: string, reason: 'refunded' | 'revoked'): boolean {
  const findStmt = db.prepare(
    'SELECT id, account_id, product_id FROM purchases WHERE platform = ? AND transaction_id = ?'
  );
  const purchase = findStmt.get(platform, transactionId) as { id: number; account_id: string; product_id: string } | undefined;
  if (!purchase) return false;

  try {
    db.exec('BEGIN');

    db.prepare(`
      UPDATE purchases
      SET state = ?, revoked_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).run(reason, purchase.id);

    db.prepare(`
      UPDATE entitlements
      SET active = 0, updated_at = datetime('now')
      WHERE source_purchase_id = ?
    `).run(purchase.id);

    db.exec('COMMIT');
    return true;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
