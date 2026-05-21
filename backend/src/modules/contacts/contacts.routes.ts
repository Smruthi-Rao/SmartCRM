import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import {
  createHandler,
  deleteHandler,
  getHandler,
  listHandler,
  updateHandler,
} from './contacts.controller';

const router = Router();

router.use(authenticate);

router.get('/', listHandler);
router.post('/', createHandler);
router.get('/:id', getHandler);
router.patch('/:id', updateHandler);
router.delete('/:id', deleteHandler);

export { router as contactsRouter };
