import { PRODUCTS } from './products.js';
import { savePurchaseAndGrant, GrantResult } from './entitlementService.js';

const EXPECTED_BUNDLE_ID = process.env.APPLE_BUNDLE_ID || 'com.davidrip23.dobermanhunt';

export interface AppleVerifyInput {
  product_id: string;
  transaction_jws: string;
}

export interface AppleDecodedTransaction {
  transactionId: string;
  originalTransactionId?: string;
  bundleId: string;
  productId: string;
  purchaseDate?: number;
  revocationDate?: number | null;
  environment?: string;
  appAccountToken?: string;
}

export function decodeJWS<T = any>(jws: string): T {
  const parts = jws.split('.');
  if (parts.length !== 3) {
    throw new Error('INVALID_JWS_FORMAT');
  }
  const payloadBase64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const jsonStr = Buffer.from(payloadBase64, 'base64').toString('utf8');
  return JSON.parse(jsonStr) as T;
}

export async function validateApplePurchase(
  input: AppleVerifyInput,
  accountId: string
): Promise<GrantResult> {
  if (input.product_id !== PRODUCTS.REMOVE_ADS) {
    throw new Error('PRODUCT_NOT_ALLOWED');
  }

  if (!input.transaction_jws || typeof input.transaction_jws !== 'string') {
    throw new Error('INVALID_TRANSACTION_JWS');
  }

  const transaction = decodeJWS<AppleDecodedTransaction>(input.transaction_jws);

  if (transaction.bundleId !== EXPECTED_BUNDLE_ID) {
    throw new Error('INVALID_BUNDLE_ID');
  }

  if (transaction.productId !== PRODUCTS.REMOVE_ADS) {
    throw new Error('INVALID_PRODUCT');
  }

  if (transaction.revocationDate) {
    return {
      granted: false,
      alreadyProcessed: false,
      state: 'revoked'
    };
  }

  return savePurchaseAndGrant({
    accountId,
    platform: 'app_store',
    productId: PRODUCTS.REMOVE_ADS,
    transactionId: String(transaction.transactionId),
    originalTransactionId: transaction.originalTransactionId ? String(transaction.originalTransactionId) : null,
    environment: transaction.environment || 'SANDBOX',
    state: 'purchased',
    rawPayload: transaction
  });
}
