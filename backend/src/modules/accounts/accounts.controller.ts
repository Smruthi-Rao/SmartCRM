import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import {
  accountIdParamSchema,
  createAccountSchema,
  listAccountsQuerySchema,
  updateAccountSchema,
} from './accounts.schemas';
import {
  Actor,
  createAccount,
  deleteAccount,
  getAccount,
  listAccounts,
  updateAccount,
} from './accounts.service';

function actorFrom(req: Request): Actor {
  if (!req.user) throw new AppError('Unauthenticated', 401);
  return { userId: req.user.userId, role: req.user.role };
}

export async function listHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = listAccountsQuerySchema.parse(req.query);
    const result = await listAccounts(actorFrom(req), query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = accountIdParamSchema.parse(req.params);
    const account = await getAccount(actorFrom(req), id);
    res.json({ account });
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
    const input = createAccountSchema.parse(req.body);
    const account = await createAccount(actorFrom(req), input);
    res.status(201).json({ account });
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
    const { id } = accountIdParamSchema.parse(req.params);
    const input = updateAccountSchema.parse(req.body);
    const account = await updateAccount(actorFrom(req), id, input);
    res.json({ account });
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
    const { id } = accountIdParamSchema.parse(req.params);
    await deleteAccount(actorFrom(req), id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
