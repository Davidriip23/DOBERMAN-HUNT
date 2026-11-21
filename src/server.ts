import 'dotenv/config';
import express, { Request, Response } from 'express';
import { billingRouter } from './billing/billingRoutes.js';
import { handleGooglePlayWebhook } from './webhooks/googlePlayWebhook.js';
import { handleAppleWebhook } from './webhooks/appleWebhook.js';

export const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// CORS headers for client game integration
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  next();
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'doberman-hunt-billing' });
});

// Billing endpoints
app.use(billingRouter);

// Webhook endpoints
app.post('/webhooks/google', handleGooglePlayWebhook);
app.post('/webhooks/apple', handleAppleWebhook);

// Error handler
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[DOBERMAN HUNT BILLING] Server running on http://localhost:${PORT}`);
  });
}
