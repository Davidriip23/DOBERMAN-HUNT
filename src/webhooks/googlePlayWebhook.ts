import { Request, Response } from 'express';
import { revokeEntitlementByTransaction } from '../billing/entitlementService.js';

export async function handleGooglePlayWebhook(req: Request, res: Response): Promise<void> {
  try {
    const message = req.body?.message;
    if (!message || !message.data) {
      res.status(400).send('BAD_REQUEST: Missing Pub/Sub message data');
      return;
    }

    const decodedStr = Buffer.from(message.data, 'base64').toString('utf8');
    const rtdn = JSON.parse(decodedStr);

    // RTDN payload structure:
    // { oneTimeProductNotification: { notificationType, purchaseToken } }
    const otp = rtdn.oneTimeProductNotification;
    if (otp && otp.purchaseToken) {
      // notificationType 2 = CANCELED / REFUNDED
      if (otp.notificationType === 2) {
        revokeEntitlementByTransaction('google_play', otp.purchaseToken, 'refunded');
      }
    }

    res.status(200).send('OK');
  } catch (err) {
    console.error('Error processing Google Play webhook:', err);
    res.status(500).send('SERVER_ERROR');
  }
}
