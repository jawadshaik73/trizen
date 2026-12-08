import React from 'react';
import { AdminStats } from '../../types';
import {
  CheckSealIcon,
  ClockHourglassIcon,
  QueueClipboardIcon,
  RejectNoteIcon,
} from '../icons/CustomIcons';
import { Card } from '../ui/Card';

export const StatsOverview: React.FC<{ stats: AdminStats }> = ({ stats }) => {
  const { totals } = stats;

  const cards = [
    {
      label: 'Total Applications',
      value: totals.total,
      note: `${totals.totalDocuments} uploaded documents`,
      icon: <QueueClipboardIcon size={20} />,
      badgeStyle: 'bg-sand-light text-[#1C1917] dark:bg-sand-dark dark:text-[#F5F2EC]',
    },
    {
      label: 'Pending Verification',
      value: totals.pendingAction,
      note: `${totals.submitted} submitted · ${totals.under_review} in review`,
      icon: <ClockHourglassIcon size={20} />,
      badgeStyle: 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#3A2B0C] dark:text-[#FCD34D]',
    },
    {
      label: 'Approved Providers',
      value: totals.approved,
      note: `${totals.approvalRate}% approval rate`,
      icon: <CheckSealIcon size={20} />,
      badgeStyle: 'bg-[#DCFCE7] text-[#166534] dark:bg-[#103821] dark:text-[#86EFAC]',
    },
    {
      label: 'Rejected / Drafts',
      value: totals.rejected + totals.draft,
      note: `${totals.rejected} changes requested · ${totals.draft} drafts`,
      icon: <RejectNoteIcon size={20} />,
      badgeStyle: 'bg-terracotta-soft text-terracotta dark:bg-[#3E1F16] dark:text-terracotta-coral',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((item) => (
        <Card key={item.label} className="flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
              {item.label}
            </span>
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.badgeStyle}`}
            >
              {item.icon}
            </span>
          </div>
          <div>
            <p className="font-display text-3xl font-bold text-[#1C1917] dark:text-[#F5F2EC]">
              {item.value}
            </p>
            <p className="mt-1 text-xs text-[#78716C] dark:text-[#A8A29E]">{item.note}</p>
          </div>
        </Card>
      ))}
    </div>
  );
};
