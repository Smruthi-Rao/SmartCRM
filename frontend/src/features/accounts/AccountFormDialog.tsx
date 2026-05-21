import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useCreateAccount, useUpdateAccount } from './hooks';
import { Account, AccountFormValues } from './types';

interface Props {
  open: boolean;
  account: Account | null;
  onClose: () => void;
}

const emptyValues: AccountFormValues = {
  name: '',
  industry: '',
  website: '',
  phone: '',
  address: '',
};

function toValues(account: Account | null): AccountFormValues {
  if (!account) return emptyValues;
  return {
    name: account.name,
    industry: account.industry ?? '',
    website: account.website ?? '',
    phone: account.phone ?? '',
    address: account.address ?? '',
  };
}

export function AccountFormDialog({ open, account, onClose }: Props) {
  const create = useCreateAccount();
  const update = useUpdateAccount();
  const isEdit = !!account;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<AccountFormValues>({ defaultValues: emptyValues });

  useEffect(() => {
    if (open) reset(toValues(account));
  }, [open, account, reset]);

  if (!open) return null;

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (account) {
        await update.mutateAsync({ id: account.id, values });
      } else {
        await create.mutateAsync(values);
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
        <h3 className="text-lg font-semibold mb-4">{isEdit ? 'Edit account' : 'New account'}</h3>
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <Field label="Company name" error={errors.name?.message}>
            <input
              {...register('name', { required: 'Required' })}
              className="input"
              autoFocus
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Industry">
              <input {...register('industry')} className="input" />
            </Field>
            <Field label="Phone">
              <input {...register('phone')} className="input" />
            </Field>
          </div>
          <Field label="Website">
            <input {...register('website')} className="input" placeholder="https://…" />
          </Field>
          <Field label="Address">
            <textarea {...register('address')} className="input min-h-[64px]" />
          </Field>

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
              {isSubmitting ? 'Saving…' : isEdit ? 'Save' : 'Create'}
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
