import React from 'react';
import { ChevronIcon } from '../icons/CustomIcons';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (nextPage: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
}) => {
  if (total === 0) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const pageNumbers: number[] = [];
  const startPage = Math.max(1, page - 2);
  const endPage = Math.min(totalPages, page + 2);
  for (let p = startPage; p <= endPage; p += 1) {
    pageNumbers.push(p);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
      <p className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
        Showing <span className="font-semibold text-[#1C1917] dark:text-[#F5F2EC]">{start}</span>–
        <span className="font-semibold text-[#1C1917] dark:text-[#F5F2EC]">{end}</span> of{' '}
        <span className="font-semibold text-[#1C1917] dark:text-[#F5F2EC]">{total}</span> records
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded-xl border border-stoneborder-light bg-surface-light px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-sand-light disabled:cursor-not-allowed disabled:opacity-45 dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#F5F2EC] dark:hover:bg-sand-dark"
        >
          <ChevronIcon direction="left" size={14} />
          <span>Prev</span>
        </button>

        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            className={`h-8 min-w-[32px] rounded-xl px-2.5 text-xs font-semibold transition-colors ${
              num === page
                ? 'bg-spruce text-[#FAF8F5] dark:bg-spruce-mint dark:text-[#0B1F17]'
                : 'border border-stoneborder-light bg-surface-light text-[#57534E] hover:bg-sand-light dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#B5AEA5] dark:hover:bg-sand-dark'
            }`}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded-xl border border-stoneborder-light bg-surface-light px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-sand-light disabled:cursor-not-allowed disabled:opacity-45 dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#F5F2EC] dark:hover:bg-sand-dark"
        >
          <span>Next</span>
          <ChevronIcon direction="right" size={14} />
        </button>
      </div>
    </div>
  );
};
