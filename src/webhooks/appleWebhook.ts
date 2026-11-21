import { Request, Response } from 'express';
import { revokeEntitlementByTransaction } from '../billing/entitlementService.js';
import { decodeJWS } from '../billing/appleStore.js';

export async function handleAppleWebhook(req: Request, res: Response): Promise<void> {
  try {
    const signedPayload = req.body?.signedPayload;
    if (!signedPayload) {
      res.status(400).send('BAD_REQUEST: Missing signedPayload');
      return;
    }

    const notification = decodeJWS<{
      notificationType: string;
      subtype?: string;
      data?: {
        signedTransactionInfo?: string;
      };
    }>(signedPayload);

    const { notificationType, data } = notification;

    if (['REFUND', 'REVOKE'].includes(notificationType)) {
      if (data?.signedTransactionInfo) {
        const transaction = decodeJWS<{ transactionId: string }>(data.signedTransactionInfo);
        if (transaction && transaction.transactionId) {
          revokeEntitlementByTransaction('app_store', String(transaction.transactionId), 'revoked');
        }
      }
    }

    res.status(200).send('OK');
  } catch (err) {
    console.error('Error processing Apple webhook:', err);
    res.status(500).send('SERVER_ERROR');
  }
}
