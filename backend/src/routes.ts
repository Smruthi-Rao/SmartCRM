import { Router } from 'express';
import { authRouter } from './modules/auth/auth.routes';
import { healthRouter } from './modules/health/health.routes';

export const router = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
