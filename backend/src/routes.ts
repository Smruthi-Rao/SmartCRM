import { Router } from 'express';
import { accountsRouter } from './modules/accounts/accounts.routes';
import { activitiesRouter } from './modules/activities/activities.routes';
import { authRouter } from './modules/auth/auth.routes';
import { contactsRouter } from './modules/contacts/contacts.routes';
import { dashboardRouter } from './modules/dashboard/dashboard.routes';
import { dealsRouter } from './modules/deals/deals.routes';
import { healthRouter } from './modules/health/health.routes';
import { usersRouter } from './modules/users/users.routes';

export const router = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/accounts', accountsRouter);
router.use('/contacts', contactsRouter);
router.use('/deals', dealsRouter);
router.use('/activities', activitiesRouter);
router.use('/dashboard', dashboardRouter);
router.use('/users', usersRouter);
