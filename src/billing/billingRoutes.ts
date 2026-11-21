import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/requireAuth.js';
import { validateGooglePurchase } from './googlePlay.js';
import { validateApplePurchase } from './appleStore.js';
import { getAccountEntitlements } from './entitlementService.js';

export const billingRouter = Router();

// Validation Schemas
const GoogleVerifySchema = z.object({
  product_id: z.literal('remove_ads'),
  package_name: z.string().min(1),
  purchase_token: z.string().min(1)
});

const AppleVerifySchema = z.object({
  product_id: z.literal('remove_ads'),
  transaction_jws: z.string().min(1)
});

// POST /api/store/google/verify
billingRouter.post(
  '/api/store/google/verify',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = GoogleVerifySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'INVALID_REQUEST_BODY',
          details: parsed.error.issues
        });
        return;
      }

      const accountId = req.auth!.accountId;
      const result = await validateGooglePurchase(parsed.data, accountId);

      if (!result.granted) {
        res.status(402).json({
          error: 'PURCHASE_NOT_GRANTED',
          state: result.state,
          entitlements: getAccountEntitlements(accountId)
        });
        return;
      }

      res.json({
        entitlements: getAccountEntitlements(accountId)
      });
    } catch (err: any) {
      res.status(400).json({
        error: err.message || 'VERIFICATION_FAILED'
      });
    }
  }
);

// POST /api/store/apple/verify
billingRouter.post(
  '/api/store/apple/verify',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = AppleVerifySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'INVALID_REQUEST_BODY',
          details: parsed.error.issues
        });
        return;
      }

      const accountId = req.auth!.accountId;
      const result = await validateApplePurchase(parsed.data, accountId);

      if (!result.granted) {
        res.status(402).json({
          error: 'PURCHASE_NOT_GRANTED',
          state: result.state,
          entitlements: getAccountEntitlements(accountId)
        });
        return;
      }

      res.json({
        entitlements: getAccountEntitlements(accountId)
      });
    } catch (err: any) {
      res.status(400).json({
        error: err.message || 'VERIFICATION_FAILED'
      });
    }
  }
);

// GET /api/me/entitlements
billingRouter.get(
  '/api/me/entitlements',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    const accountId = req.auth!.accountId;
    const entitlements = getAccountEntitlements(accountId);
    res.json({
      entitlements: {
        remove_ads: entitlements.remove_ads === true
      }
    });
  }
);
