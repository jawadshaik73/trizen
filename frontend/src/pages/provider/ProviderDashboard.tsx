import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listCategoriesApi } from '../../api/categories';
import { parseApiError } from '../../api/client';
import { getMyProfileApi, submitApplicationApi } from '../../api/provider';
import { useAuth } from '../../context/AuthContext';
import { ServiceCategory } from '../../types';
import { formatDate, getInitials, resolveUploadUrl } from '../../utils/format';
import {
  ArtisanBadgeIcon,
  CategoryEmblem,
  CheckSealIcon,
  LocationRadarIcon,
  RejectNoteIcon,
  ToolsCraftIcon,
  VaultShieldIcon,
} from '../../components/icons/CustomIcons';
import { CompletenessCard } from '../../components/provider/CompletenessCard';
import { StatusTimeline } from '../../components/provider/StatusTimeline';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import { SkeletonBlock } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useToast } from '../../components/ui/ToastProvider';

export const ProviderDashboard: React.FC = () => {
  const { profile, completeness, setProviderSnapshot } = useAuth();
  const { showToast } = useToast();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([getMyProfileApi(), listCategoriesApi()])
      .then(([profRes, cats]) => {
        setProviderSnapshot(profRes.profile, profRes.completeness);
        setCategories(cats);
      })
      .catch((err) => {
        showToast('Could not load profile', parseApiError(err).message, 'error');
      })
      .finally(() => setLoading(false));
  }, [setProviderSnapshot, showToast]);

  const handleSubmitApplication = async () => {
    setSubmitting(true);
    try {
      const updated = await submitApplicationApi();
      setProviderSnapshot(updated.profile, updated.completeness);
      showToast(
        'Application submitted!',
        'Our verification team will review your profile and documents shortly.',
        'success'
      );
    } catch (err) {
      const parsed = parseApiError(err, 'Could not submit application');
      showToast('Submission blocked', parsed.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !profile || !completeness) {
    return (
      <div className="space-y-5">
        <SkeletonBlock className="h-32 w-full" />
        <SkeletonBlock className="h-64 w-full" />
      </div>
    );
  }

  const categoryMap = new Map(categories.map((c) => [c.slug, c.name]));
  const avatarSrc = resolveUploadUrl(profile.profilePhoto?.fileUrl);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <Card className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={profile.fullName}
              className="h-16 w-16 rounded-2xl object-cover border border-stoneborder-light dark:border-stoneborder-dark"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-spruce text-lg font-bold text-[#FAF8F5] dark:bg-spruce-mint dark:text-[#0B1F17]">
              {getInitials(profile.fullName)}
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                {profile.fullName}
              </h1>
              <StatusBadge status={profile.status} />
            </div>
            <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
              {profile.businessName ? `${profile.businessName} · ` : ''}
              <span className="font-mono text-xs">{profile.applicationCode}</span>
              {profile.submittedAt ? ` · Submitted ${formatDate(profile.submittedAt)}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {profile.status !== 'approved' && (
            <Link to="/provider/profile">
              <Button variant="outline" leftIcon={<ArtisanBadgeIcon size={17} />}>
                Edit Profile
              </Button>
            </Link>
          )}
          <Link to="/provider/documents">
            <Button variant="secondary" leftIcon={<VaultShieldIcon size={17} />}>
              {profile.status === 'approved' ? 'View Documents' : 'Upload Photo & Docs'}
            </Button>
          </Link>
        </div>
      </Card>

      {/* Rejection Remarks Alert */}
      {profile.status === 'rejected' && profile.rejectionRemarks && (
        <div className="flex items-start gap-3.5 rounded-2xl border border-[#FCA5A5] bg-[#FEE2E2] p-5 text-[#7F1D1D] dark:border-[#702222] dark:bg-[#381414] dark:text-[#FEE2E2]">
          <div className="mt-0.5 shrink-0">
            <RejectNoteIcon size={22} />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-base font-bold">
              Reviewer Requested Changes Before Approval
            </h2>
            <p className="text-sm leading-relaxed">{profile.rejectionRemarks}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link to="/provider/profile">
                <Button variant="outline" size="sm">
                  Update Profile Details
                </Button>
              </Link>
              <Link to="/provider/documents">
                <Button variant="outline" size="sm">
                  Replace Documents
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Approved Verification Banner */}
      {profile.status === 'approved' && (
        <div className="flex items-start gap-3.5 rounded-2xl border border-[#86EFAC] bg-[#DCFCE7] p-5 text-[#14532D] dark:border-[#1E5D38] dark:bg-[#103821] dark:text-[#DCFCE7]">
          <div className="mt-0.5 shrink-0">
            <CheckSealIcon size={22} />
          </div>
          <div>
            <h2 className="font-display text-base font-bold">
              Verified CraftBridge Service Partner
            </h2>
            <p className="mt-0.5 text-sm">
              Your identity, trade credentials, and service zone were verified on{' '}
              {formatDate(profile.reviewedAt)}. Your profile is locked against post-approval edits.
            </p>
          </div>
        </div>
      )}

      {/* Completeness Checklist + Submit CTA */}
      <CompletenessCard
        completeness={completeness}
        status={profile.status}
        onSubmitApplication={handleSubmitApplication}
        isSubmitting={submitting}
      />

      {/* Profile Snapshot Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="space-y-3">
          <CardHeader
            title="Categories & Skills"
            action={<ToolsCraftIcon size={18} className="text-spruce dark:text-spruce-mint" />}
          />
          <div className="flex flex-wrap gap-1.5">
            {profile.serviceCategories.length > 0 ? (
              profile.serviceCategories.map((slug) => (
                <span
                  key={slug}
                  className="inline-flex items-center gap-1.5 rounded-full bg-spruce-soft px-2.5 py-1 text-xs font-semibold text-spruce dark:bg-[#15332B] dark:text-[#7CE0C3]"
                >
                  <CategoryEmblem slug={slug} size={14} />
                  <span>{categoryMap.get(slug) || slug}</span>
                </span>
              ))
            ) : (
              <span className="text-xs text-[#78716C]">No categories selected yet.</span>
            )}
          </div>
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
            <strong>Experience:</strong> {profile.experienceYears} years ·{' '}
            <strong>Skills:</strong> {profile.skills.length} listed
          </p>
        </Card>

        <Card className="space-y-3">
          <CardHeader
            title="Service Location"
            action={
              <LocationRadarIcon size={18} className="text-terracotta dark:text-terracotta-coral" />
            }
          />
          {profile.location?.city ? (
            <div className="space-y-1 text-sm text-[#1C1917] dark:text-[#F5F2EC]">
              <p className="font-semibold">
                {profile.location.city}, {profile.location.state}
              </p>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                {profile.location.addressLine} · {profile.location.postalCode}
              </p>
              <span className="mt-1 inline-flex rounded-full bg-sand-light px-2.5 py-1 text-xs font-semibold text-[#57534E] dark:bg-sand-dark dark:text-[#B5AEA5]">
                Coverage radius: {profile.location.serviceRadiusKm} km
              </span>
            </div>
          ) : (
            <p className="text-xs text-[#78716C]">Service location not added yet.</p>
          )}
        </Card>

        <Card className="space-y-3">
          <CardHeader
            title="Verification Packet"
            action={<VaultShieldIcon size={18} className="text-spruce dark:text-spruce-mint" />}
          />
          <p className="font-display text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EC]">
            {profile.documents.length} Document{profile.documents.length === 1 ? '' : 's'}
          </p>
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
            Profile photo: {profile.profilePhoto?.fileUrl ? 'Uploaded' : 'Missing'}
          </p>
          <Link to="/provider/documents" className="inline-block">
            <Button variant="outline" size="sm">
              Manage Files
            </Button>
          </Link>
        </Card>
      </div>

      {/* Audit Timeline */}
      <StatusTimeline history={profile.statusHistory} />
    </div>
  );
};
