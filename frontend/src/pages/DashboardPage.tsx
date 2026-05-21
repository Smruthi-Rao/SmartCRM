import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { useDashboardStats, DashboardStats } from '../features/dashboard/api';
import {
  ACTIVITY_TYPE_ICONS,
  ACTIVITY_TYPE_LABELS,
} from '../features/activities/types';
import { DEAL_STAGE_LABELS, DealStage } from '../features/deals/types';

const STAGE_COLORS: Record<DealStage, string> = {
  LEAD: 'bg-slate-400',
  QUALIFIED: 'bg-sky-500',
  PROPOSAL: 'bg-indigo-500',
  NEGOTIATION: 'bg-amber-500',
  WON: 'bg-emerald-500',
  LOST: 'bg-rose-400',
};

export function DashboardPage() {
  const { data, isLoading, isError, error } = useDashboardStats();

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-semibold">Dashboard</h2>

      {isLoading && <div className="text-slate-500">Loading…</div>}
      {isError && (
        <div className="text-red-600">
          {(error as Error)?.message ?? 'Failed to load dashboard'}
        </div>
      )}

      {data && (
        <>
          <KpiRow stats={data} />
          <StageBreakdown byStage={data.byStage} />
          <RecentActivities items={data.recentActivities} />
        </>
      )}
    </div>
  );
}

function KpiRow({ stats }: { stats: DashboardStats }) {
  const winRatePct =
    stats.winRate.rate !== null ? `${Math.round(stats.winRate.rate * 100)}%` : '—';
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Kpi
        label="Open pipeline"
        value={formatCurrency(stats.pipeline.amount)}
        sub={`${stats.pipeline.openDealCount} open deal${
          stats.pipeline.openDealCount === 1 ? '' : 's'
        }`}
      />
      <Kpi
        label="Weighted pipeline"
        value={formatCurrency(stats.pipeline.weightedAmount)}
        sub="amount × probability"
      />
      <Kpi
        label="Closing this month"
        value={formatCurrency(stats.closingThisMonth.amount)}
        sub={`${stats.closingThisMonth.count} deal${
          stats.closingThisMonth.count === 1 ? '' : 's'
        }`}
      />
      <Kpi
        label={`Win rate (${stats.winRate.windowDays}d)`}
        value={winRatePct}
        sub={`${stats.winRate.won} won · ${stats.winRate.lost} lost`}
      />
      <Kpi
        label="Open tasks"
        value={String(stats.tasks.open)}
        sub={stats.tasks.overdue > 0 ? `${stats.tasks.overdue} overdue` : 'on track'}
        tone={stats.tasks.overdue > 0 ? 'warn' : 'default'}
        href="/activities"
      />
    </div>
  );
}

function Kpi({
  label,
  value,
  sub,
  tone = 'default',
  href,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: 'default' | 'warn';
  href?: string;
}) {
  const inner = (
    <div
      className={clsx(
        'bg-white border rounded-lg p-4 shadow-sm h-full',
        tone === 'warn' ? 'border-amber-300' : 'border-slate-200',
        href && 'hover:shadow-md hover:border-brand-300 transition-shadow',
      )}
    >
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="text-2xl font-semibold text-slate-900 mt-1">{value}</div>
      {sub && (
        <div
          className={clsx(
            'text-xs mt-1',
            tone === 'warn' ? 'text-amber-700' : 'text-slate-500',
          )}
        >
          {sub}
        </div>
      )}
    </div>
  );
  return href ? <Link to={href}>{inner}</Link> : inner;
}

function StageBreakdown({ byStage }: { byStage: DashboardStats['byStage'] }) {
  const totalAmount = byStage.reduce((sum, s) => sum + Number(s.amount), 0);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-slate-800">Pipeline by stage</h3>
        <Link to="/deals" className="text-sm text-brand-600 hover:underline">
          Open board →
        </Link>
      </div>

      {totalAmount === 0 ? (
        <div className="text-sm text-slate-500 py-4">No deals yet.</div>
      ) : (
        <>
          <div className="flex h-3 rounded overflow-hidden bg-slate-100">
            {byStage.map((s) => {
              const pct = totalAmount > 0 ? (Number(s.amount) / totalAmount) * 100 : 0;
              if (pct === 0) return null;
              return (
                <div
                  key={s.stage}
                  className={STAGE_COLORS[s.stage]}
                  style={{ width: `${pct}%` }}
                  title={`${DEAL_STAGE_LABELS[s.stage]}: ${formatCurrency(s.amount)}`}
                />
              );
            })}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-4">
            {byStage.map((s) => (
              <div key={s.stage} className="flex items-start gap-2">
                <div
                  className={clsx('w-2 h-2 mt-1.5 rounded-full flex-shrink-0', STAGE_COLORS[s.stage])}
                />
                <div className="min-w-0">
                  <div className="text-xs text-slate-500">{DEAL_STAGE_LABELS[s.stage]}</div>
                  <div className="text-sm font-medium text-slate-800 truncate">
                    {formatCurrency(s.amount)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {s.count} deal{s.count === 1 ? '' : 's'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function RecentActivities({ items }: { items: DashboardStats['recentActivities'] }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
      <div className="flex items-center justify-between p-4 pb-3">
        <h3 className="font-semibold text-slate-800">Recent activity</h3>
        <Link to="/activities" className="text-sm text-brand-600 hover:underline">
          View all →
        </Link>
      </div>
      {items.length === 0 ? (
        <div className="text-sm text-slate-500 px-4 pb-4">No activities logged yet.</div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((a) => (
            <li key={a.id} className="px-4 py-3 flex items-start gap-3">
              <span aria-hidden className="text-lg">
                {ACTIVITY_TYPE_ICONS[a.type]}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-slate-900 truncate">
                  <span className="font-medium">{a.subject}</span>
                  <span className="text-slate-400"> · {ACTIVITY_TYPE_LABELS[a.type]}</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5 flex gap-2 flex-wrap">
                  <span>
                    by {a.user.firstName} {a.user.lastName}
                  </span>
                  <span>{formatRelative(a.createdAt)}</span>
                  {a.contact && (
                    <span className="text-slate-400">
                      · {a.contact.firstName} {a.contact.lastName}
                    </span>
                  )}
                  {a.deal && <span className="text-slate-400">· {a.deal.name}</span>}
                  {a.completedAt && (
                    <span className="text-emerald-600 font-medium">· Done</span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function formatCurrency(amount: string | number, currency = 'USD'): string {
  const n = typeof amount === 'number' ? amount : Number(amount);
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(n);
  } catch {
    return `${currency} ${n.toLocaleString()}`;
  }
}

function formatRelative(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.round(diffMs / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.round(hr / 24);
  if (day < 7) return `${day}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
