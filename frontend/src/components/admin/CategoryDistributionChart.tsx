import React from 'react';
import { AdminStats } from '../../types';
import { CategoryEmblem, LocationRadarIcon } from '../icons/CustomIcons';
import { Card, CardHeader } from '../ui/Card';

export const CategoryDistributionChart: React.FC<{ stats: AdminStats }> = ({ stats }) => {
  const maxCategoryCount = Math.max(1, ...stats.byCategory.map((c) => c.count));
  const maxCityCount = Math.max(1, ...stats.topCities.map((c) => c.count));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="space-y-4">
        <CardHeader
          title="Providers by Service Category"
          subtitle="Distribution across active trades (multi-category selections counted)"
        />
        {stats.byCategory.length === 0 ? (
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">No categories selected yet.</p>
        ) : (
          <div className="space-y-3">
            {stats.byCategory.map((row) => {
              const pct = Math.round((row.count / maxCategoryCount) * 100);
              return (
                <div key={row.slug} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-[#1C1917] dark:text-[#F5F2EC]">
                      <CategoryEmblem slug={row.slug} size={17} className="text-spruce dark:text-spruce-mint" />
                      <span>{row.name}</span>
                    </span>
                    <span className="font-mono font-semibold text-[#57534E] dark:text-[#A8A29E]">
                      {row.count}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-sand-light dark:bg-sand-dark">
                    <div
                      className="h-full rounded-full bg-spruce dark:bg-spruce-mint"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card className="space-y-4">
        <CardHeader
          title="Top Coverage Cities"
          subtitle="Service locations with highest partner onboarding density"
        />
        {stats.topCities.length === 0 ? (
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">No city locations added yet.</p>
        ) : (
          <div className="space-y-3">
            {stats.topCities.map((row) => {
              const pct = Math.round((row.count / maxCityCount) * 100);
              return (
                <div key={row.city} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-[#1C1917] dark:text-[#F5F2EC]">
                      <LocationRadarIcon size={16} className="text-terracotta dark:text-terracotta-coral" />
                      <span>{row.city}</span>
                    </span>
                    <span className="font-mono font-semibold text-[#57534E] dark:text-[#A8A29E]">
                      {row.count}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-sand-light dark:bg-sand-dark">
                    <div
                      className="h-full rounded-full bg-terracotta dark:bg-terracotta-coral"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};
