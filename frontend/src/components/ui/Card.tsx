import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
  elevated3d?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padded = true,
  elevated3d = false,
}) => (
  <div
    className={`rounded-2xl border border-stoneborder-light bg-surface-light dark:border-stoneborder-dark dark:bg-surface-dark ${
      elevated3d
        ? 'shadow-matte-md transition-[transform,box-shadow,border-color] duration-200 ease-craft hover:-translate-y-0.5 hover:shadow-matte-lg dark:shadow-matte-dark-md dark:hover:shadow-matte-dark-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0'
        : 'shadow-soft'
    } ${padded ? 'p-5 sm:p-6' : ''} ${className}`}
  >
    {children}
  </div>
);

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, className = '' }) => (
  <div className={`flex flex-wrap items-start justify-between gap-3 ${className}`}>
    <div>
      <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F5F2EC]">
        {title}
      </h3>
      {subtitle && (
        <p className="mt-0.5 text-sm text-[#57534E] dark:text-[#A8A29E]">{subtitle}</p>
      )}
    </div>
    {action}
  </div>
);
