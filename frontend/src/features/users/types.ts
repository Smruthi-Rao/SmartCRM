export type Role = 'ADMIN' | 'MANAGER' | 'SALES_REP';

export const ROLES: Role[] = ['ADMIN', 'MANAGER', 'SALES_REP'];

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  SALES_REP: 'Sales rep',
};

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserValues {
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  password: string;
}

export interface UpdateUserValues {
  firstName?: string;
  lastName?: string;
  role?: Role;
  isActive?: boolean;
}

export interface ChangePasswordValues {
  currentPassword: string;
  newPassword: string;
}
