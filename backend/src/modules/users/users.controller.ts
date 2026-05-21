import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import {
  changePasswordSchema,
  createUserSchema,
  listUsersQuerySchema,
  updateUserSchema,
  userIdParamSchema,
} from './users.schemas';
import { changePassword, createUser, listUsers, updateUser } from './users.service';

function requireUser(req: Request): { userId: string } {
  if (!req.user) throw new AppError('Unauthenticated', 401);
  return { userId: req.user.userId };
}

export async function listHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = listUsersQuerySchema.parse(req.query);
    const result = await listUsers(query);
    res.json(result);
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
    const input = createUserSchema.parse(req.body);
    const user = await createUser(input);
    res.status(201).json({ user });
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
    const { id } = userIdParamSchema.parse(req.params);
    const input = updateUserSchema.parse(req.body);
    const { userId } = requireUser(req);
    const user = await updateUser(id, input, userId);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function changePasswordHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { userId } = requireUser(req);
    const input = changePasswordSchema.parse(req.body);
    await changePassword(userId, input);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
