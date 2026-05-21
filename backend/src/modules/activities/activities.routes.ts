import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import {
  createHandler,
  deleteHandler,
  getHandler,
  listHandler,
  toggleHandler,
  updateHandler,
} from './activities.controller';

const router = Router();

router.use(authenticate);

router.get('/', listHandler);
router.post('/', createHandler);
router.get('/:id', getHandler);
router.patch('/:id', updateHandler);
router.patch('/:id/complete', toggleHandler);
router.delete('/:id', deleteHandler);

export { router as activitiesRouter };
