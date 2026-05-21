import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useAccounts } from '../accounts/hooks';
import { useContacts } from '../contacts/hooks';
import { useCreateDeal, useUpdateDeal } from './hooks';
import {
  DEAL_STAGES,
  DEAL_STAGE_LABELS,
  DEFAULT_PROBABILITY,
  Deal,
  DealFormValues,
} from './types';

interface Props {
  open: boolean;
  deal: Deal | null;
  onClose: () => void;
}

const emptyValues: DealFormValues = {
  name: '',
  amount: '',
  currency: 'USD',
  stage: 'LEAD',
  probability: '10',
  expectedClose: '',
  accountId: '',
  contactId: '',
};

function toValues(deal: Deal | null): DealFormValues {
  if (!deal) return emptyValues;
  return {
    name: deal.name,
    amount: String(Number(deal.amount)),
    currency: deal.currency,
    stage: deal.stage,
    probability: String(deal.probability),
    expectedClose: deal.expectedClose ? deal.expectedClose.slice(0, 10) : '',
    accountId: deal.accountId ?? '',
    contactId: deal.contactId ?? '',
  };
}

export function DealFormDialog({ open, deal, onClose }: Props) {
  const create = useCreateDeal();
  const update = useUpdateDeal();
  const accountsQuery = useAccounts({ pageSize: 100 });
  const contactsQuery = useContacts({ pageSize: 100 });
  const isEdit = !!deal;

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isSubmitting, dirtyFields },
    setError,
  } = useForm<DealFormValues>({ defaultValues: emptyValues });

  const watchedStage = useWatch({ control, name: 'stage' });

  useEffect(() => {
    if (open) reset(toValues(deal));
  }, [open, deal, reset]);

  // Auto-suggest probability when stage changes — only if user hasn't manually edited it.
  useEffect(() => {
    if (!open || !watchedStage) return;
    if (dirtyFields.probability) return;
    setValue('probability', String(DEFAULT_PROBABILITY[watchedStage]));
  }, [watchedStage, open, dirtyFields.probability, setValue]);

  if (!open) return null;

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (deal) {
        await update.mutateAsync({ id: deal.id, values });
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
        <h3 className="text-lg font-semibold mb-4">{isEdit ? 'Edit deal' : 'New deal'}</h3>
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <Field label="Deal name" error={errors.name?.message}>
            <input
              {...register('name', { required: 'Required' })}
              className="input"
              autoFocus
            />
          </Field>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <Field label="Amount" error={errors.amount?.message}>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  {...register('amount', {
                    required: 'Required',
                    min: { value: 0, message: 'Must be ≥ 0' },
                  })}
                  className="input"
                />
              </Field>
            </div>
            <Field label="Currency">
              <input
                {...register('currency', {
                  pattern: { value: /^[A-Za-z]{3}$/, message: '3-letter code' },
                })}
                className="input uppercase"
                maxLength={3}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Stage">
              <select {...register('stage')} className="input">
                {DEAL_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {DEAL_STAGE_LABELS[s]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Probability %" error={errors.probability?.message}>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                {...register('probability', {
                  min: { value: 0, message: '0–100' },
                  max: { value: 100, message: '0–100' },
                })}
                className="input"
              />
            </Field>
          </div>

          <Field label="Expected close">
            <input type="date" {...register('expectedClose')} className="input" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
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
            <Field label="Primary contact">
              <select {...register('contactId')} className="input">
                <option value="">— None —</option>
                {contactsQuery.data?.items.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.firstName} {c.lastName}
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
