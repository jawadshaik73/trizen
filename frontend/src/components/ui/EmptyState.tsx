import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stoneborder-light bg-sand-light/60 px-6 py-12 text-center dark:border-stoneborder-dark dark:bg-sand-dark/50">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-spruce-soft text-spruce dark:bg-[#15332B] dark:text-[#7CE0C3]">
      {icon}
    </div>
    <h4 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F5F2EC]">
      {title}
    </h4>
    <p className="mt-1 max-w-md text-sm text-[#57534E] dark:text-[#A8A29E]">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
