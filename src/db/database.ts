import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'doberman_hunt.db');
export const db = new DatabaseSync(dbPath);

// Initialize schema
const schemaSqlPath = path.join(path.dirname(new URL(import.meta.url).pathname), 'schema.sql');
if (fs.existsSync(schemaSqlPath)) {
  const schema = fs.readFileSync(schemaSqlPath, 'utf8');
  db.exec(schema);
}

export function sha256(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export interface PurchaseRecord {
  id?: number;
  platform: 'google_play' | 'app_store';
  productId: string;
  accountId: string;
  transactionId: string;
  originalTransactionId?: string | null;
  purchaseTokenHash?: string | null;
  environment?: string | null;
  state: 'purchased' | 'pending' | 'revoked' | 'refunded';
  purchasedAt?: string | null;
  revokedAt?: string | null;
  rawPayload?: any;
}

export interface EntitlementRecord {
  accountId: string;
  entitlement: string;
  active: boolean;
  sourcePurchaseId?: number | null;
  updatedAt?: string;
}
