import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/AppError';
import {
  contactIdParamSchema,
  createContactSchema,
  listContactsQuerySchema,
  updateContactSchema,
} from './contacts.schemas';
import {
  Actor,
  createContact,
  deleteContact,
  getContact,
  listContacts,
  updateContact,
} from './contacts.service';

function actorFrom(req: Request): Actor {
  if (!req.user) throw new AppError('Unauthenticated', 401);
  return { userId: req.user.userId, role: req.user.role };
}

export async function listHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = listContactsQuerySchema.parse(req.query);
    const result = await listContacts(actorFrom(req), query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = contactIdParamSchema.parse(req.params);
    const contact = await getContact(actorFrom(req), id);
    res.json({ contact });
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
    const input = createContactSchema.parse(req.body);
    const contact = await createContact(actorFrom(req), input);
    res.status(201).json({ contact });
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
    const { id } = contactIdParamSchema.parse(req.params);
    const input = updateContactSchema.parse(req.body);
    const contact = await updateContact(actorFrom(req), id, input);
    res.json({ contact });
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
    const { id } = contactIdParamSchema.parse(req.params);
    await deleteContact(actorFrom(req), id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
