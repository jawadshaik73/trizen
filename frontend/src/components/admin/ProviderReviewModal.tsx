import React, { useEffect, useRef, useState } from 'react';
import { getAdminProviderDetailApi, reviewProviderApi } from '../../api/admin';
import { parseApiError } from '../../api/client';
import { fetchProtectedDocumentBlob } from '../../api/provider';
import { ProviderProfile, ServiceCategory, VerificationDocument } from '../../types';
import {
  DOC_TYPE_LABELS,
  formatBytes,
  formatDate,
  formatDateTime,
  getInitials,
  resolveUploadUrl,
} from '../../utils/format';
import {
  CategoryEmblem,
  CheckSealIcon,
  DocumentScrollIcon,
  EyeInspectIcon,
  LocationRadarIcon,
  RejectNoteIcon,
} from '../icons/CustomIcons';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';
import { Textarea } from '../ui/Textarea';
import { useToast } from '../ui/ToastProvider';

interface ProviderReviewModalProps {
  providerId: string | null;
  categories: ServiceCategory[];
  onClose: () => void;
  onUpdated: () => void;
}

export const ProviderReviewModal: React.FC<ProviderReviewModalProps> = ({
  providerId,
  categories,
  onClose,
  onUpdated,
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [remarks, setRemarks] = useState('');
  const [remarksError, setRemarksError] = useState('');
  const [submittingDecision, setSubmittingDecision] = useState<string | null>(null);

  const [activeDoc, setActiveDoc] = useState<VerificationDocument | null>(null);
  const [docPreviewUrl, setDocPreviewUrl] = useState<string | null>(null);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const docPreviewUrlRef = useRef<string | null>(null);

  const revokePreviewUrl = () => {
    if (docPreviewUrlRef.current) {
      URL.revokeObjectURL(docPreviewUrlRef.current);
      docPreviewUrlRef.current = null;
    }
    setDocPreviewUrl(null);
  };

  useEffect(() => {
    if (!providerId) {
      setProfile(null);
      setActiveDoc(null);
      revokePreviewUrl();
      return;
    }

    let cancelled = false;
    setLoading(true);
    setRemarks('');
    setRemarksError('');

    getAdminProviderDetailApi(providerId)
      .then((res) => {
        if (!cancelled) {
          setProfile(res.profile);
          setRemarks(res.profile.rejectionRemarks || res.profile.adminNotes || '');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          showToast('Failed to load provider details', parseApiError(err).message, 'error');
          onClose();
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [providerId]);

  useEffect(() => {
    return () => {
      if (docPreviewUrlRef.current) {
        URL.revokeObjectURL(docPreviewUrlRef.current);
        docPreviewUrlRef.current = null;
      }
    };
  }, []);

  const handleOpenDoc = async (doc: VerificationDocument) => {
    setActiveDoc(doc);
    setLoadingDoc(true);
    revokePreviewUrl();
    try {
      const blob = await fetchProtectedDocumentBlob(doc.fileUrl);
      const nextUrl = URL.createObjectURL(blob);
      docPreviewUrlRef.current = nextUrl;
      setDocPreviewUrl(nextUrl);
    } catch (err) {
      showToast('Failed to open document', parseApiError(err).message, 'error');
      setActiveDoc(null);
    } finally {
      setLoadingDoc(false);
    }
  };

  const handleDecision = async (status: 'under_review' | 'approved' | 'rejected') => {
    if (!profile) return;

    if (status === 'rejected' && remarks.trim().length < 5) {
      setRemarksError(
        'Please enter clear rejection remarks (minimum 5 characters) before rejecting.'
      );
      return;
    }
    setRemarksError('');
    setSubmittingDecision(status);

    try {
      const res = await reviewProviderApi(profile._id, {
        status,
        remarks: remarks.trim() || undefined,
      });
      setProfile(res.profile);
      showToast(
        `Application ${status.replace('_', ' ')}`,
        `${profile.fullName} has been updated and notified.`,
        status === 'rejected' ? 'info' : 'success'
      );
      onUpdated();
    } catch (err) {
      const parsed = parseApiError(err, 'Review action failed');
      showToast('Action failed', parsed.message, 'error');
    } finally {
      setSubmittingDecision(null);
    }
  };

  const categoryMap = new Map(categories.map((c) => [c.slug, c.name]));
  const avatarSrc = resolveUploadUrl(profile?.profilePhoto?.fileUrl);

  return (
    <Modal
      isOpen={Boolean(providerId)}
      onClose={onClose}
      title={profile ? `Verify · ${profile.fullName}` : 'Loading Provider Application'}
      subtitle={
        profile
          ? `${profile.applicationCode} · ${profile.businessName || 'Independent Provider'}`
          : undefined
      }
      maxWidthClass="max-w-4xl"
    >
      {loading || !profile ? (
        <div className="py-12 text-center text-sm text-[#57534E] dark:text-[#A8A29E]">
          Loading complete verification dossier...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header Summary */}
          <div className="flex flex-col gap-4 rounded-2xl border border-stoneborder-light bg-sand-light/45 p-4 dark:border-stoneborder-dark dark:bg-sand-dark/45 sm:flex-row sm:items-center sm:justify-between">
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
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                    {profile.fullName}
                  </h3>
                  <StatusBadge status={profile.status} size="sm" />
                </div>
                <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                  {profile.email} · {profile.phone || 'No phone provided'}
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] dark:text-[#B5AEA5]">
                  <LocationRadarIcon size={14} className="text-terracotta dark:text-terracotta-coral" />
                  <span>
                    {profile.location?.city
                      ? `${profile.location.addressLine}, ${profile.location.city}, ${profile.location.state} ${profile.location.postalCode} (${profile.location.serviceRadiusKm} km radius)`
                      : 'Location incomplete'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex gap-3 text-right">
              <div className="rounded-xl bg-surface-light px-3.5 py-2 border border-stoneborder-light dark:bg-surface-dark dark:border-stoneborder-dark">
                <p className="text-[11px] uppercase text-[#78716C]">Experience</p>
                <p className="font-display text-base font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                  {profile.experienceYears} yrs
                </p>
              </div>
              {profile.hourlyRate ? (
                <div className="rounded-xl bg-surface-light px-3.5 py-2 border border-stoneborder-light dark:bg-surface-dark dark:border-stoneborder-dark">
                  <p className="text-[11px] uppercase text-[#78716C]">Rate</p>
                  <p className="font-display text-base font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                    ${profile.hourlyRate}/hr
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          {/* Bio & Categories & Skills */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-stoneborder-light p-4 dark:border-stoneborder-dark">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
                About & Service Categories
              </h4>
              <p className="text-sm leading-relaxed text-[#1C1917] dark:text-[#F5F2EC]">
                {profile.bio || 'No bio entered yet.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {profile.serviceCategories.map((slug) => (
                  <span
                    key={slug}
                    className="inline-flex items-center gap-1.5 rounded-full bg-spruce-soft px-3 py-1 text-xs font-semibold text-spruce dark:bg-[#15332B] dark:text-[#7CE0C3]"
                  >
                    <CategoryEmblem slug={slug} size={14} />
                    <span>{categoryMap.get(slug) || slug}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-stoneborder-light p-4 dark:border-stoneborder-dark">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
                Skills & Languages
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.length > 0 ? (
                  profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-sand-light px-2.5 py-1 text-xs font-semibold text-[#1C1917] dark:bg-sand-dark dark:text-[#F5F2EC]"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#78716C]">No skills listed.</span>
                )}
              </div>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                <strong>Languages:</strong> {profile.languages?.join(', ') || '—'}
              </p>
              {profile.workHistory.length > 0 && (
                <div className="space-y-1.5 border-t border-stoneborder-light pt-2 dark:border-stoneborder-dark">
                  <p className="text-[11px] font-bold uppercase text-[#78716C]">Work History</p>
                  {profile.workHistory.map((w, i) => (
                    <p key={i} className="text-xs text-[#1C1917] dark:text-[#F5F2EC]">
                      <strong>{w.title}</strong> · {w.organization} ({w.duration})
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Uploaded Documents */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
              Uploaded Verification Documents ({profile.documents.length})
            </h4>

            {profile.documents.length === 0 ? (
              <p className="rounded-2xl bg-sand-light p-4 text-xs text-[#57534E] dark:bg-sand-dark dark:text-[#A8A29E]">
                No documents attached by this provider yet.
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {profile.documents.map((doc) => (
                  <div
                    key={doc._id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-stoneborder-light bg-surface-light p-3 dark:border-stoneborder-dark dark:bg-[#141210]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-spruce-soft text-spruce dark:bg-[#15332B] dark:text-[#7CE0C3]">
                        <DocumentScrollIcon size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                          {doc.title}
                        </p>
                        <p className="truncate text-[11px] text-[#78716C] dark:text-[#A8A29E]">
                          {DOC_TYPE_LABELS[doc.docType]} · {formatBytes(doc.sizeBytes)}
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<EyeInspectIcon size={14} />}
                      onClick={() => handleOpenDoc(doc)}
                    >
                      Inspect
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Inline Document Preview Pane */}
            {activeDoc && (
              <div className="space-y-2 rounded-2xl border border-spruce/40 bg-sand-light/40 p-4 dark:border-spruce-mint/40 dark:bg-sand-dark/40">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                    Previewing: {activeDoc.title} ({activeDoc.originalName})
                  </p>
                  <div className="flex items-center gap-2">
                    {docPreviewUrl && (
                      <a
                        href={docPreviewUrl}
                        download={activeDoc.originalName}
                        className="rounded-xl bg-spruce px-3 py-1 text-[11px] font-semibold text-[#FAF8F5] dark:bg-spruce-mint dark:text-[#0B1F17]"
                      >
                        Download
                      </a>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => setActiveDoc(null)}>
                      Close Preview
                    </Button>
                  </div>
                </div>
                {loadingDoc ? (
                  <p className="py-10 text-center text-xs text-[#57534E]">Loading document...</p>
                ) : docPreviewUrl ? (
                  activeDoc.mimeType.startsWith('image/') ? (
                    <img
                      src={docPreviewUrl}
                      alt={activeDoc.title}
                      className="mx-auto max-h-80 rounded-2xl object-contain"
                    />
                  ) : (
                    <iframe
                      src={docPreviewUrl}
                      title={activeDoc.title}
                      className="h-80 w-full rounded-2xl border border-stoneborder-light dark:border-stoneborder-dark"
                    />
                  )
                ) : null}
              </div>
            )}
          </div>

          {/* Decision Console */}
          <div className="space-y-4 rounded-2xl border border-stoneborder-light bg-sand-light/50 p-5 dark:border-stoneborder-dark dark:bg-sand-dark/50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-base font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                Verification Decision
              </h4>
              <span className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                Submitted: {formatDate(profile.submittedAt)}
              </span>
            </div>

            {profile.status === 'draft' ? (
              <p className="rounded-xl bg-surface-light p-3 text-xs font-medium text-[#57534E] dark:bg-surface-dark dark:text-[#A8A29E]">
                This application is still in Draft status. It can be approved or rejected once the provider submits it.
              </p>
            ) : (
              <>
                <Textarea
                  label="Reviewer Remarks (Mandatory when Rejecting)"
                  rows={3}
                  placeholder="Enter clear verification notes or actionable rejection remarks for the provider..."
                  value={remarks}
                  error={remarksError}
                  onChange={(e) => {
                    setRemarks(e.target.value);
                    if (remarksError) setRemarksError('');
                  }}
                />

                <div className="flex flex-wrap justify-end gap-2.5">
                  <Button
                    variant="outline"
                    isLoading={submittingDecision === 'under_review'}
                    disabled={Boolean(submittingDecision)}
                    leftIcon={<EyeInspectIcon size={16} />}
                    onClick={() => handleDecision('under_review')}
                  >
                    Mark Under Review
                  </Button>
                  <Button
                    variant="danger"
                    isLoading={submittingDecision === 'rejected'}
                    disabled={Boolean(submittingDecision)}
                    leftIcon={<RejectNoteIcon size={16} />}
                    onClick={() => handleDecision('rejected')}
                  >
                    Reject with Remarks
                  </Button>
                  <Button
                    variant="primary"
                    isLoading={submittingDecision === 'approved'}
                    disabled={Boolean(submittingDecision)}
                    leftIcon={<CheckSealIcon size={16} />}
                    onClick={() => handleDecision('approved')}
                  >
                    Approve Provider
                  </Button>
                </div>
              </>
            )}

            {/* Compact History */}
            {profile.statusHistory.length > 0 && (
              <div className="space-y-1.5 border-t border-stoneborder-light pt-3 dark:border-stoneborder-dark">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                  Recent Status Log
                </p>
                {profile.statusHistory
                  .slice(-3)
                  .reverse()
                  .map((h, i) => (
                    <div key={i} className="flex flex-wrap justify-between gap-2 text-xs">
                      <span className="text-[#1C1917] dark:text-[#F5F2EC]">
                        <strong>{h.status.replace('_', ' ')}</strong> by {h.changedByName}
                        {h.remarks ? ` — "${h.remarks}"` : ''}
                      </span>
                      <span className="font-mono text-[11px] text-[#78716C]">
                        {formatDateTime(h.changedAt)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
};
