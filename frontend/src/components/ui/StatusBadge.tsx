import React from 'react';
import { ApplicationStatus } from '../../types';
import { STATUS_LABELS } from '../../utils/format';
import {
  CheckSealIcon,
  ClockHourglassIcon,
  EditPenIcon,
  EyeInspectIcon,
  RejectNoteIcon,
} from '../icons/CustomIcons';

const STATUS_STYLE_MAP: Record<ApplicationStatus, string> = {
  draft:
    'bg-[#ECE7DF] text-[#44403C] border-[#D6CEC2] dark:bg-[#2A2622] dark:text-[#D6CFC7] dark:border-[#3F3932]',
  submitted:
    'bg-[#FEF3C7] text-[#92400E] border-[#F6D365] dark:bg-[#3A2B0C] dark:text-[#FCD34D] dark:border-[#634814]',
  under_review:
    'bg-[#F3E8FF] text-[#6B21A8] border-[#D8B4FE] dark:bg-[#2F1845] dark:text-[#DFB8FF] dark:border-[#52297A]',
  approved:
    'bg-[#DCFCE7] text-[#166534] border-[#86EFAC] dark:bg-[#103821] dark:text-[#86EFAC] dark:border-[#1E5D38]',
  rejected:
    'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5] dark:bg-[#411515] dark:text-[#FCA5A5] dark:border-[#702222]',
};

export const StatusBadge: React.FC<{ status: ApplicationStatus; size?: 'sm' | 'md' }> = ({
  status,
  size = 'md',
}) => {
  const icon = (() => {
    switch (status) {
      case 'approved':
        return <CheckSealIcon size={14} />;
      case 'rejected':
        return <RejectNoteIcon size={14} />;
      case 'under_review':
        return <EyeInspectIcon size={14} />;
      case 'submitted':
        return <ClockHourglassIcon size={14} />;
      case 'draft':
      default:
        return <EditPenIcon size={14} />;
    }
  })();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
        } ${STATUS_STYLE_MAP[status]}`}
    >
      {icon}
      <span>{STATUS_LABELS[status]}</span>
    </span>
  );
};
