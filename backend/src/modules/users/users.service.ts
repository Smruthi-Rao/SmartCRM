import bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import { AppError } from '../../utils/AppError';
import {
  ChangePasswordInput,
  CreateUserInput,
  ListUsersQuery,
  UpdateUserInput,
} from './users.schemas';

const userSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  role: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export async function listUsers(query: ListUsersQuery) {
  const { search, role, includeInactive } = query;
  const where: Prisma.UserWhereInput = {
    ...(includeInactive ? {} : { isActive: true }),
    ...(role ? { role } : {}),
    ...(search
      ? {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };
  const items = await prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: userSelect,
  });
  return { items };
}

export async function createUser(input: CreateUserInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new AppError('Email already in use', 409);

  const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_SALT_ROUNDS);
  return prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role,
    },
    select: userSelect,
  });
}

export async function updateUser(id: string, input: UpdateUserInput, actorUserId: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!user) throw new AppError('User not found', 404);

  // Guardrail: can't demote/deactivate yourself — otherwise an admin could lock themselves out.
  if (id === actorUserId) {
    if (input.role && input.role !== user.role) {
      throw new AppError('You cannot change your own role', 400);
    }
    if (input.isActive === false) {
      throw new AppError('You cannot deactivate yourself', 400);
    }
  }

  return prisma.user.update({
    where: { id },
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role,
      isActive: input.isActive,
    },
    select: userSelect,
  });
}

export async function changePassword(userId: string, input: ChangePasswordInput) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true },
  });
  if (!user) throw new AppError('User not found', 404);

  const ok = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!ok) throw new AppError('Current password is incorrect', 400);

  const passwordHash = await bcrypt.hash(input.newPassword, env.BCRYPT_SALT_ROUNDS);

  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
    // Invalidate all other refresh tokens; user stays logged in on this device because
    // their access token is still valid until expiry — the next refresh is what would log them out.
    prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);
}
