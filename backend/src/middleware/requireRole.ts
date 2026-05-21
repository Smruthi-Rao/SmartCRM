import { NextFunction, Request, Response } from 'express';
import { Role } from '@prisma/client';
import { AppError } from '../utils/AppError';

export function requireRole(...allowed: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(new AppError('Unauthenticated', 401));
    if (!allowed.includes(req.user.role as Role)) {
      return next(new AppError('Forbidden', 403));
    }
    next();
  };
}
