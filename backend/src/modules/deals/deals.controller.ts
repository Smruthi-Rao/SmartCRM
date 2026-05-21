import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import {
  createDealSchema,
  dealIdParamSchema,
  listDealsQuerySchema,
  updateDealSchema,
  updateDealStageSchema,
} from './deals.schemas';
import {
  Actor,
  createDeal,
  deleteDeal,
  getDeal,
  listDeals,
  updateDeal,
  updateDealStage,
} from './deals.service';

function actorFrom(req: Request): Actor {
  if (!req.user) throw new AppError('Unauthenticated', 401);
  return { userId: req.user.userId, role: req.user.role };
}

export async function listHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = listDealsQuerySchema.parse(req.query);
    const result = await listDeals(actorFrom(req), query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = dealIdParamSchema.parse(req.params);
    const deal = await getDeal(actorFrom(req), id);
    res.json({ deal });
  } catch (err) {
    next(err);
  }
}

export async function createHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = createDealSchema.parse(req.body);
    const deal = await createDeal(actorFrom(req), input);
    res.status(201).json({ deal });
  } catch (err) {
    next(err);
  }
}

export async function updateHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = dealIdParamSchema.parse(req.params);
    const input = updateDealSchema.parse(req.body);
    const deal = await updateDeal(actorFrom(req), id, input);
    res.json({ deal });
  } catch (err) {
    next(err);
  }
}

export async function updateStageHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = dealIdParamSchema.parse(req.params);
    const input = updateDealStageSchema.parse(req.body);
    const deal = await updateDealStage(actorFrom(req), id, input);
    res.json({ deal });
  } catch (err) {
    next(err);
  }
}

export async function deleteHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = dealIdParamSchema.parse(req.params);
    await deleteDeal(actorFrom(req), id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
