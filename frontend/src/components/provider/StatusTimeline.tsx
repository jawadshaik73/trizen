import React from 'react';
import { StatusHistoryEntry } from '../../types';
import { formatDateTime } from '../../utils/format';
import { Card, CardHeader } from '../ui/Card';
import { StatusBadge } from '../ui/StatusBadge';

export const StatusTimeline: React.FC<{ history: StatusHistoryEntry[] }> = ({ history }) => {
  const ordered = [...history].reverse();

  return (
    <Card className="space-y-4">
      <CardHeader
        title="Application Audit Trail"
        subtitle="Chronological log of onboarding milestones and reviewer decisions"
      />

      {ordered.length === 0 ? (
        <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">No activity recorded yet.</p>
      ) : (
        <div className="space-y-3">
          {ordered.map((entry, idx) => (
            <div
              key={entry._id || `${entry.status}-${idx}`}
              className="flex flex-col gap-2 rounded-2xl border border-stoneborder-light bg-sand-light/45 p-3.5 dark:border-stoneborder-dark dark:bg-sand-dark/45 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={entry.status} size="sm" />
                  <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F5F2EC]">
                    {entry.changedByName}
                  </span>
                  <span className="rounded-full bg-surface-light px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#78716C] border border-stoneborder-light dark:bg-surface-dark dark:text-[#A8A29E] dark:border-stoneborder-dark">
                    {entry.changedByRole}
                  </span>
                </div>
                {entry.remarks && (
                  <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#B5AEA5]">
                    {entry.remarks}
                  </p>
                )}
              </div>
              <span className="shrink-0 font-mono text-[11px] text-[#78716C] dark:text-[#A8A29E]">
                {formatDateTime(entry.changedAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
