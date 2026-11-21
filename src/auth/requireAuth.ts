import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const SESSION_SECRET = process.env.SESSION_SECRET || 'dev_secret_doberman_hunt_2026';

export interface AuthContext {
  accountId: string;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

export function generateToken(accountId: string, expiresIn: string = '30d'): string {
  return jwt.sign({ accountId }, SESSION_SECRET, { expiresIn });
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Cabecera Authorization Bearer requerida'
    });
    return;
  }

  const token = authHeader.substring(7).trim();
  try {
    const decoded = jwt.verify(token, SESSION_SECRET) as { accountId?: string; sub?: string };
    const accountId = decoded.accountId || decoded.sub;
    if (!accountId) {
      res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Token inválido: falta identificador de cuenta'
      });
      return;
    }
    req.auth = { accountId };
    next();
  } catch (err) {
    res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Token expirado o firma inválida'
    });
  }
}
