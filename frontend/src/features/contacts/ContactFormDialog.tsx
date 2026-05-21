import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAccounts } from '../accounts/hooks';
import { useCreateContact, useUpdateContact } from './hooks';
import { Contact, ContactFormValues } from './types';

interface Props {
  open: boolean;
  contact: Contact | null;
  onClose: () => void;
}

const emptyValues: ContactFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  title: '',
  accountId: '',
};

function toValues(contact: Contact | null): ContactFormValues {
  if (!contact) return emptyValues;
  return {
    firstName: contact.firstName,
    lastName: contact.lastName,
    email: contact.email ?? '',
    phone: contact.phone ?? '',
    title: contact.title ?? '',
    accountId: contact.accountId ?? '',
  };
}

export function ContactFormDialog({ open, contact, onClose }: Props) {
  const create = useCreateContact();
  const update = useUpdateContact();
  const accountsQuery = useAccounts({ pageSize: 100 });
  const isEdit = !!contact;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<ContactFormValues>({ defaultValues: emptyValues });

  useEffect(() => {
    if (open) reset(toValues(contact));
  }, [open, contact, reset]);

  if (!open) return null;

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (contact) {
        await update.mutateAsync({ id: contact.id, values });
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
        <h3 className="text-lg font-semibold mb-4">{isEdit ? 'Edit contact' : 'New contact'}</h3>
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
              {...register('email', {
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Invalid email',
                },
              })}
              className="input"
            />
          </Field>
          <Field label="Phone">
            <input {...register('phone')} className="input" />
          </Field>
          <Field label="Title">
            <input {...register('title')} className="input" />
          </Field>
          <Field label="Account">
            <select {...register('accountId')} className="input">
              <option value="">— None —</option>
              {accountsQuery.data?.items.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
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
