import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { parseApiError } from '../../api/client';
import { getMyProfileApi } from '../../api/provider';
import { useAuth } from '../../context/AuthContext';
import { ArrowTrailIcon } from '../../components/icons/CustomIcons';
import { DocumentUploader } from '../../components/provider/DocumentUploader';
import { Button } from '../../components/ui/Button';
import { SkeletonBlock } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useToast } from '../../components/ui/ToastProvider';

export const DocumentsPage: React.FC = () => {
  const { profile, completeness, setProviderSnapshot } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyProfileApi()
      .then((res) => setProviderSnapshot(res.profile, res.completeness))
      .catch((err) => showToast('Failed to load documents', parseApiError(err).message, 'error'))
      .finally(() => setLoading(false));
  }, [setProviderSnapshot, showToast]);

  if (loading || !profile) {
    return (
      <div className="space-y-5">
        <SkeletonBlock className="h-44 w-full" />
        <SkeletonBlock className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EC]">
              Photo & Verification Vault
            </h1>
            <StatusBadge status={profile.status} size="sm" />
          </div>
          <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
            {completeness
              ? `Onboarding readiness: ${completeness.percentage}%`
              : 'Attach your photo and official credentials'}
          </p>
        </div>

        <Link to="/provider">
          <Button variant="primary" rightIcon={<ArrowTrailIcon size={15} />}>
            Review & Submit Application
          </Button>
        </Link>
      </div>

      <DocumentUploader profile={profile} />
    </div>
  );
};
