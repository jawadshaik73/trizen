import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminStatsApi } from '../../api/admin';
import { listCategoriesApi } from '../../api/categories';
import { parseApiError } from '../../api/client';
import { AdminStats, ServiceCategory } from '../../types';
import { formatDate } from '../../utils/format';
import { CategoryDistributionChart } from '../../components/admin/CategoryDistributionChart';
import { ProviderReviewModal } from '../../components/admin/ProviderReviewModal';
import { StatsOverview } from '../../components/admin/StatsOverview';
import { ArrowTrailIcon, EyeInspectIcon, QueueClipboardIcon } from '../../components/icons/CustomIcons';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { SkeletonBlock } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useToast } from '../../components/ui/ToastProvider';

export const AdminDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      const [statsData, cats] = await Promise.all([getAdminStatsApi(), listCategoriesApi()]);
      setStats(statsData);
      setCategories(cats);
    } catch (err) {
      showToast('Failed to load dashboard metrics', parseApiError(err).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading || !stats) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-32" />
        </div>
        <SkeletonBlock className="h-72" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EC]">
            Verification Operations Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
            Monitor provider onboarding pipeline, document turnaround, and trade coverage.
          </p>
        </div>

        <Link to="/admin/providers">
          <Button variant="primary" rightIcon={<ArrowTrailIcon size={16} />}>
            Browse All Providers
          </Button>
        </Link>
      </div>

      <StatsOverview stats={stats} />

      <CategoryDistributionChart stats={stats} />

      {/* Pending Action Queue */}
      <Card className="space-y-4">
        <CardHeader
          title="Priority Verification Queue"
          subtitle="Submitted and under-review applications awaiting your decision"
          action={
            <Link to="/admin/providers?status=submitted">
              <Button variant="outline" size="sm">
                View Full Queue
              </Button>
            </Link>
          }
        />

        {stats.recentQueue.length === 0 ? (
          <EmptyState
            icon={<QueueClipboardIcon size={22} />}
            title="Verification queue is clear"
            description="No submitted or under-review applications are currently waiting for admin action."
          />
        ) : (
          <div className="space-y-2.5">
            {stats.recentQueue.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-stoneborder-light bg-sand-light/40 p-4 dark:border-stoneborder-dark dark:bg-sand-dark/40 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-spruce dark:text-spruce-mint">
                      {item.applicationCode}
                    </span>
                    <h3 className="font-display text-sm font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                      {item.fullName}
                    </h3>
                    <StatusBadge status={item.status} size="sm" />
                  </div>
                  <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                    {item.businessName ? `${item.businessName} · ` : ''}
                    {item.location?.city || 'City N/A'} · {item.experienceYears} yrs exp ·{' '}
                    {item.documents?.length || 0} doc(s) · Submitted {formatDate(item.submittedAt)}
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<EyeInspectIcon size={15} />}
                  onClick={() => setSelectedProviderId(item._id)}
                >
                  Review Dossier
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ProviderReviewModal
        providerId={selectedProviderId}
        categories={categories}
        onClose={() => setSelectedProviderId(null)}
        onUpdated={() => void loadDashboard()}
      />
    </div>
  );
};
