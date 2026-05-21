import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import { Actor, getDashboardStats } from './dashboard.service';

function actorFrom(req: Request): Actor {
  if (!req.user) throw new AppError('Unauthenticated', 401);
  return { userId: req.user.userId, role: req.user.role };
}

export async function statsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const stats = await getDashboardStats(actorFrom(req));
    res.json(stats);
  } catch (err) {
    next(err);
  }
}
