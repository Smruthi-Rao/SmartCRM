import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import {
  activityIdParamSchema,
  createActivitySchema,
  listActivitiesQuerySchema,
  toggleCompleteSchema,
  updateActivitySchema,
} from './activities.schemas';
import {
  Actor,
  createActivity,
  deleteActivity,
  getActivity,
  listActivities,
  toggleComplete,
  updateActivity,
} from './activities.service';

function actorFrom(req: Request): Actor {
  if (!req.user) throw new AppError('Unauthenticated', 401);
  return { userId: req.user.userId, role: req.user.role };
}

export async function listHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = listActivitiesQuerySchema.parse(req.query);
    const result = await listActivities(actorFrom(req), query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = activityIdParamSchema.parse(req.params);
    const activity = await getActivity(actorFrom(req), id);
    res.json({ activity });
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
    const input = createActivitySchema.parse(req.body);
    const activity = await createActivity(actorFrom(req), input);
    res.status(201).json({ activity });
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
    const { id } = activityIdParamSchema.parse(req.params);
    const input = updateActivitySchema.parse(req.body);
    const activity = await updateActivity(actorFrom(req), id, input);
    res.json({ activity });
  } catch (err) {
    next(err);
  }
}

export async function toggleHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = activityIdParamSchema.parse(req.params);
    const input = toggleCompleteSchema.parse(req.body);
    const activity = await toggleComplete(actorFrom(req), id, input);
    res.json({ activity });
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
    const { id } = activityIdParamSchema.parse(req.params);
    await deleteActivity(actorFrom(req), id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
