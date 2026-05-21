import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import {
  changePasswordHandler,
  createHandler,
  listHandler,
  updateHandler,
} from './users.controller';

const router = Router();

router.use(authenticate);

// Self-service: any authenticated user can change their own password.
router.post('/me/password', changePasswordHandler);

// Admin-only user management.
router.get('/', requireRole(Role.ADMIN), listHandler);
router.post('/', requireRole(Role.ADMIN), createHandler);
router.patch('/:id', requireRole(Role.ADMIN), updateHandler);

export { router as usersRouter };
