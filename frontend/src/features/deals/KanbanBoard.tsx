import { DragEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { useUpdateDealStage } from './hooks';
import { formatAmount } from './hooks';
import {
  DEAL_STAGES,
  DEAL_STAGE_LABELS,
  Deal,
  DealStage,
} from './types';

interface Props {
  deals: Deal[];
}

const stageColors: Record<DealStage, string> = {
  LEAD: 'border-slate-300',
  QUALIFIED: 'border-sky-300',
  PROPOSAL: 'border-indigo-300',
  NEGOTIATION: 'border-amber-300',
  WON: 'border-emerald-400',
  LOST: 'border-rose-300',
};

export function KanbanBoard({ deals }: Props) {
  const navigate = useNavigate();
  const updateStage = useUpdateDealStage();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [hoverStage, setHoverStage] = useState<DealStage | null>(null);
  const [didDrag, setDidDrag] = useState(false);

  const grouped = groupByStage(deals);

  function onDragStart(e: DragEvent<HTMLDivElement>, id: string) {
    setDraggingId(id);
    setDidDrag(true);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  }

  function onDragEnd() {
    setDraggingId(null);
    setHoverStage(null);
    // Reset on the next tick so the click event that follows mouseup is suppressed.
    setTimeout(() => setDidDrag(false), 0);
  }

  function onCardClick(deal: Deal) {
    if (didDrag) return;
    navigate(`/deals/${deal.id}`);
  }

  function onDragOver(e: DragEvent<HTMLDivElement>, stage: DealStage) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (hoverStage !== stage) setHoverStage(stage);
  }

  function onDrop(e: DragEvent<HTMLDivElement>, stage: DealStage) {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    setHoverStage(null);
    setDraggingId(null);
    if (!id) return;
    const deal = deals.find((d) => d.id === id);
    if (!deal || deal.stage === stage) return;
    updateStage.mutate({ id, stage });
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {DEAL_STAGES.map((stage) => {
        const column = grouped[stage] ?? [];
        const total = column.reduce((sum, d) => sum + Number(d.amount), 0);
        const currency = column[0]?.currency ?? 'USD';
        const isHover = hoverStage === stage;

        return (
          <div
            key={stage}
            onDragOver={(e) => onDragOver(e, stage)}
            onDragLeave={() => setHoverStage((s) => (s === stage ? null : s))}
            onDrop={(e) => onDrop(e, stage)}
            className={clsx(
              'w-72 flex-shrink-0 bg-slate-100 rounded-lg p-2 flex flex-col gap-2',
              isHover && 'ring-2 ring-brand-500 ring-offset-1',
            )}
          >
            <div className="px-2 pt-1 pb-2 flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-800 text-sm">
                  {DEAL_STAGE_LABELS[stage]}
                </div>
                <div className="text-xs text-slate-500">
                  {column.length} · {formatAmount(String(total), currency)}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 min-h-[40px]">
              {column.map((deal) => (
                <div
                  key={deal.id}
                  draggable
                  onDragStart={(e) => onDragStart(e, deal.id)}
                  onDragEnd={onDragEnd}
                  onClick={() => onCardClick(deal)}
                  className={clsx(
                    'bg-white rounded-md p-3 shadow-sm border-l-4 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow',
                    stageColors[deal.stage],
                    draggingId === deal.id && 'opacity-50',
                  )}
                >
                  <div className="font-medium text-slate-900 text-sm">{deal.name}</div>
                  <div className="text-sm text-slate-700 mt-1">
                    {formatAmount(deal.amount, deal.currency)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    {deal.account?.name ?? 'No account'}
                    <span className="text-slate-300">·</span>
                    <span>{deal.probability}%</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {deal.owner.firstName} {deal.owner.lastName}
                  </div>
                </div>
              ))}
              {column.length === 0 && (
                <div className="text-xs text-slate-400 text-center py-4">Drop deals here</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function groupByStage(deals: Deal[]): Record<DealStage, Deal[]> {
  const out: Record<DealStage, Deal[]> = {
    LEAD: [],
    QUALIFIED: [],
    PROPOSAL: [],
    NEGOTIATION: [],
    WON: [],
    LOST: [],
  };
  for (const d of deals) out[d.stage].push(d);
  return out;
}
