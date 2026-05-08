import { Router } from 'express';

const router = Router();

router.post('/register', (_req, res) => {
  res.status(501).json({ message: 'TODO: implement register' });
});

router.post('/login', (_req, res) => {
  res.status(501).json({ message: 'TODO: implement login' });
});

router.post('/refresh', (_req, res) => {
  res.status(501).json({ message: 'TODO: implement refresh' });
});

router.post('/logout', (_req, res) => {
  res.status(501).json({ message: 'TODO: implement logout' });
});

export { router as authRouter };
