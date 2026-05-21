import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useCreateUser, useUpdateUser } from './hooks';
import { ROLES, ROLE_LABELS, Role, User } from './types';

interface Props {
  open: boolean;
  user: User | null;
  /** When true, the form is locked for self-edits (role + active hidden). */
  isSelf?: boolean;
  onClose: () => void;
}

interface FormValues {
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  isActive: boolean;
  password: string;
}

const emptyValues: FormValues = {
  email: '',
  firstName: '',
  lastName: '',
  role: 'SALES_REP',
  isActive: true,
  password: '',
};

function toValues(user: User | null): FormValues {
  if (!user) return emptyValues;
  return {
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    isActive: user.isActive,
    password: '',
  };
}

export function UserFormDialog({ open, user, isSelf, onClose }: Props) {
  const create = useCreateUser();
  const update = useUpdateUser();
  const isEdit = !!user;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<FormValues>({ defaultValues: emptyValues });

  useEffect(() => {
    if (open) reset(toValues(user));
  }, [open, user, reset]);

  if (!open) return null;

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (user) {
        await update.mutateAsync({
          id: user.id,
          values: isSelf
            ? { firstName: values.firstName, lastName: values.lastName }
            : {
                firstName: values.firstName,
                lastName: values.lastName,
                role: values.role,
                isActive: values.isActive,
              },
        });
      } else {
        await create.mutateAsync({
          email: values.email,
          firstName: values.firstName,
          lastName: values.lastName,
          role: values.role,
          password: values.password,
        });
      }
      onClose();
    } catch (err) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        'Save failed';
      setError('root', { message: msg });
    }
  });

  return (
    <div
      className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold mb-4">
          {isEdit ? 'Edit user' : 'Invite user'}
        </h3>
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" error={errors.firstName?.message}>
              <input
                {...register('firstName', { required: 'Required' })}
                className="input"
                autoFocus
              />
            </Field>
            <Field label="Last name" error={errors.lastName?.message}>
              <input {...register('lastName', { required: 'Required' })} className="input" />
            </Field>
          </div>

          <Field label="Email" error={errors.email?.message}>
            <input
              type="email"
              {...register('email', { required: !isEdit && 'Required' })}
              className="input"
              disabled={isEdit}
            />
          </Field>

          {!isEdit && (
            <Field label="Initial password" error={errors.password?.message}>
              <input
                type="text"
                {...register('password', {
                  required: 'Required',
                  minLength: { value: 8, message: 'Min 8 characters' },
                })}
                className="input font-mono"
                placeholder="At least 8 characters"
              />
              <span className="text-xs text-slate-500 mt-1">
                Share this with the user out-of-band. They can change it after first sign-in.
              </span>
            </Field>
          )}

          {!isSelf && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Role">
                <select {...register('role')} className="input">
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </Field>
              {isEdit && (
                <Field label="Active">
                  <label className="flex items-center gap-2 mt-2">
                    <input type="checkbox" {...register('isActive')} className="h-4 w-4" />
                    <span className="text-sm text-slate-700">Account is active</span>
                  </label>
                </Field>
              )}
            </div>
          )}

          {errors.root?.message && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
              {errors.root.message}
            </div>
          )}

          <div className="flex justify-end gap-2 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-slate-300 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium"
            >
              {isSubmitting ? 'Saving…' : isEdit ? 'Save' : 'Invite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-slate-700">{label}</span>
      {children}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}
