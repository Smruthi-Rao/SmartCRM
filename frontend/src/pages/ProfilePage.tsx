import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../stores/authStore';
import { useChangeOwnPassword } from '../features/users/hooks';
import { ROLE_LABELS } from '../features/users/types';
import { ChangePasswordValues } from '../features/users/types';

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const change = useChangeOwnPassword();
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<ChangePasswordValues>({
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  if (!user) return null;

  const onSubmit = handleSubmit(async (values) => {
    setSuccess(false);
    try {
      await change.mutateAsync(values);
      reset({ currentPassword: '', newPassword: '' });
      setSuccess(true);
    } catch (err) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        'Could not change password';
      setError('root', { message: msg });
    }
  });

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <h2 className="text-2xl font-semibold">Your profile</h2>

      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
        <dl className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Name">
            {user.firstName} {user.lastName}
          </Field>
          <Field label="Email">{user.email}</Field>
          <Field label="Role">{ROLE_LABELS[user.role]}</Field>
        </dl>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-3">Change password</h3>
        <form onSubmit={onSubmit} className="flex flex-col gap-3 max-w-sm">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-700">Current password</span>
            <input
              type="password"
              autoComplete="current-password"
              {...register('currentPassword', { required: 'Required' })}
              className="input"
            />
            {errors.currentPassword?.message && (
              <span className="text-xs text-red-600">{errors.currentPassword.message}</span>
            )}
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-700">New password</span>
            <input
              type="password"
              autoComplete="new-password"
              {...register('newPassword', {
                required: 'Required',
                minLength: { value: 8, message: 'Min 8 characters' },
              })}
              className="input"
            />
            {errors.newPassword?.message && (
              <span className="text-xs text-red-600">{errors.newPassword.message}</span>
            )}
          </label>

          {errors.root?.message && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
              {errors.root.message}
            </div>
          )}
          {success && (
            <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-3 py-2">
              Password updated. Other sessions have been signed out.
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="self-start px-4 py-2 rounded bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium"
          >
            {isSubmitting ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="text-sm text-slate-800 mt-1">{children}</dd>
    </div>
  );
}
