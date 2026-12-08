import React from 'react';

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = 'h-6 w-full' }) => (
  <div
    className={`animate-pulse rounded-xl bg-sand-light dark:bg-sand-dark ${className}`}
    aria-hidden="true"
  />
);
