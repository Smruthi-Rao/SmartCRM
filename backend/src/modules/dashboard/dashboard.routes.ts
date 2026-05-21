import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { statsHandler } from './dashboard.controller';

const router = Router();

router.use(authenticate);
router.get('/stats', statsHandler);

export { router as dashboardRouter };
