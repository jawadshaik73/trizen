import React from 'react';
import { Link } from 'react-router-dom';
import { ApplicationStatus, ProfileCompleteness } from '../../types';
import {
  ArrowTrailIcon,
  CheckSealIcon,
  ClockHourglassIcon,
  LockShieldIcon,
} from '../icons/CustomIcons';
import { Button } from '../ui/Button';
import { Card, CardHeader } from '../ui/Card';

interface CompletenessCardProps {
  completeness: ProfileCompleteness;
  status: ApplicationStatus;
  onSubmitApplication: () => void;
  isSubmitting: boolean;
}
export const CompletenessCard: React.FC<CompletenessCardProps> = ({
  completeness,
  status,
  onSubmitApplication,
  isSubmitting,
}) => {
  const canSubmit = (status === 'draft' || status === 'rejected') && completeness.isReadyToSubmit;
  const isLocked = status === 'approved';
  const isPendingReview = status === 'submitted' || status === 'under_review';

  return (
    <Card className="space-y-5">
      <CardHeader
        title="Onboarding Readiness"
        subtitle="Complete all 6 checkpoints to submit for admin verification"
        action={
          <span className="rounded-full bg-spruce-soft px-3 py-1 font-mono text-sm font-bold text-spruce dark:bg-[#15332B] dark:text-[#7CE0C3]">
            {completeness.percentage}%
          </span>
        }
      />

      {/* Flat rounded progress track (NO gradients!) */}
      <div className="h-3 w-full overflow-hidden rounded-full bg-sand-light dark:bg-sand-dark">
        <div
          className="h-full rounded-full bg-spruce transition-all duration-300 dark:bg-spruce-mint"
          style={{ width: `${completeness.percentage}%` }}
        />
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {completeness.checklist.map((item) => (
          <div
            key={item.key}
            className={`flex items-start gap-2.5 rounded-2xl border p-3 ${item.completed
              ? 'border-[#86EFAC] bg-[#F0FDF4] dark:border-[#1E5D38] dark:bg-[#102E1D]/60'
              : 'border-stoneborder-light bg-sand-light/50 dark:border-stoneborder-dark dark:bg-sand-dark/50'
              }`}
          >
            <div
              className={`mt-0.5 shrink-0 ${item.completed
                ? 'text-[#15803D] dark:text-[#86EFAC]'
                : 'text-[#78716C] dark:text-[#A8A29E]'
                }`}
            >
              {item.completed ? <CheckSealIcon size={18} /> : <ClockHourglassIcon size={18} />}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#1C1917] dark:text-[#F5F2EC]">
                {item.label}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#57534E] dark:text-[#A8A29E]">
                {item.hint}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stoneborder-light pt-4 dark:border-stoneborder-dark">
        {isLocked ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-[#166534] dark:text-[#86EFAC]">
            <LockShieldIcon size={17} />
            <span>Profile verified & locked from edits.</span>
          </div>
        ) : isPendingReview ? (
          <p className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
            Your application is in the verification queue. You can still update details before approval.
          </p>
        ) : (
          <p className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
            {completeness.isReadyToSubmit
              ? status === 'rejected'
                ? 'All sections ready — resubmit your updated application for review.'
                : 'All sections complete! Submit now to enter the review queue.'
              : `${completeness.missingRequirements.length} item(s) remaining before submission.`}
          </p>
        )}

        <div className="flex flex-wrap gap-2.5">
          {!isLocked && (
            <Link to="/provider/profile">
              <Button variant="outline" size="sm">
                Edit Profile
              </Button>
            </Link>
          )}
          {(status === 'draft' || status === 'rejected') && (
            <Button
              variant="primary"
              size="sm"
              disabled={!canSubmit}
              isLoading={isSubmitting}
              rightIcon={<ArrowTrailIcon size={16} />}
              onClick={onSubmitApplication}
            >
              {status === 'rejected' ? 'Resubmit Application' : 'Submit for Verification'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};
