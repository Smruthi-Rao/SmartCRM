import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useContacts } from '../contacts/hooks';
import { useDeals } from '../deals/hooks';
import { useCreateActivity, useUpdateActivity } from './hooks';
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LABELS,
  Activity,
  ActivityFormValues,
} from './types';

interface Props {
  open: boolean;
  activity: Activity | null;
  /** Pre-fill the relation when launched from a detail page. */
  defaultContactId?: string;
  defaultDealId?: string;
  onClose: () => void;
}

const emptyValues: ActivityFormValues = {
  type: 'CALL',
  subject: '',
  notes: '',
  dueAt: '',
  contactId: '',
  dealId: '',
};

function toValues(activity: Activity | null): ActivityFormValues {
  if (!activity) return emptyValues;
  return {
    type: activity.type,
    subject: activity.subject,
    notes: activity.notes ?? '',
    dueAt: activity.dueAt ? activity.dueAt.slice(0, 16) : '',
    contactId: activity.contactId ?? '',
    dealId: activity.dealId ?? '',
  };
}

export function ActivityFormDialog({
  open,
  activity,
  defaultContactId,
  defaultDealId,
  onClose,
}: Props) {
  const create = useCreateActivity();
  const update = useUpdateActivity();
  const contactsQuery = useContacts({ pageSize: 100 });
  const dealsQuery = useDeals({ pageSize: 100 });
  const isEdit = !!activity;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<ActivityFormValues>({ defaultValues: emptyValues });

  useEffect(() => {
    if (!open) return;
    const base = toValues(activity);
    if (!activity) {
      if (defaultContactId) base.contactId = defaultContactId;
      if (defaultDealId) base.dealId = defaultDealId;
    }
    reset(base);
  }, [open, activity, defaultContactId, defaultDealId, reset]);

  if (!open) return null;

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (activity) {
        await update.mutateAsync({ id: activity.id, values });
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
        className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold mb-4">
          {isEdit ? 'Edit activity' : 'Log activity'}
        </h3>
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <select {...register('type')} className="input">
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {ACTIVITY_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Due / scheduled">
              <input type="datetime-local" {...register('dueAt')} className="input" />
            </Field>
          </div>

          <Field label="Subject" error={errors.subject?.message}>
            <input
              {...register('subject', { required: 'Required' })}
              className="input"
              autoFocus
            />
          </Field>

          <Field label="Notes">
            <textarea {...register('notes')} className="input min-h-[96px]" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Contact">
              <select {...register('contactId')} className="input">
                <option value="">— None —</option>
                {contactsQuery.data?.items.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.firstName} {c.lastName}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Deal">
              <select {...register('dealId')} className="input">
                <option value="">— None —</option>
                {dealsQuery.data?.items.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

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
              {isSubmitting ? 'Saving…' : isEdit ? 'Save' : 'Log'}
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
