import { NextFunction, Request, Response } from 'express';
import { env } from '../../config/env';
import { AppError } from '../../utils/AppError';
import {
  AuthTokens,
  getCurrentUser,
  loginUser,
  refreshTokens,
  registerUser,
  requestPasswordReset,
  resetPassword,
  revokeRefreshToken,
} from './auth.service';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from './auth.schemas';

const REFRESH_COOKIE = 'crm_refresh';

function setRefreshCookie(res: Response, tokens: AuthTokens): void {
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'lax',
    domain: env.COOKIE_DOMAIN,
    expires: tokens.refreshTokenExpiresAt,
    path: env.API_PREFIX,
  });
}

function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'lax',
    domain: env.COOKIE_DOMAIN,
    path: env.API_PREFIX,
  });
}

function meta(req: Request): { userAgent?: string; ipAddress?: string } {
  return {
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  };
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = registerSchema.parse(req.body);
    const tokens = await registerUser(input, meta(req));
    setRefreshCookie(res, tokens);
    res.status(201).json({ accessToken: tokens.accessToken, user: tokens.user });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = loginSchema.parse(req.body);
    const tokens = await loginUser(input, meta(req));
    setRefreshCookie(res, tokens);
    res.json({ accessToken: tokens.accessToken, user: tokens.user });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const presented = req.cookies?.[REFRESH_COOKIE];
    if (!presented) {
      throw new AppError('Missing refresh token', 401);
    }
    const tokens = await refreshTokens(presented, meta(req));
    setRefreshCookie(res, tokens);
    res.json({ accessToken: tokens.accessToken, user: tokens.user });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await revokeRefreshToken(req.cookies?.[REFRESH_COOKIE]);
    clearRefreshCookie(res);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new AppError('Unauthenticated', 401);
    const user = await getCurrentUser(req.user.userId);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = forgotPasswordSchema.parse(req.body);
    await requestPasswordReset(input);
    // Always 204 — never reveal whether the email is registered.
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function resetPasswordHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = resetPasswordSchema.parse(req.body);
    await resetPassword(input);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
