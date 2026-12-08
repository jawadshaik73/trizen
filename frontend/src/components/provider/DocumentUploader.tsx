import React, { useEffect, useState } from 'react';
import {
  deleteDocumentApi,
  fetchProtectedDocumentBlob,
  uploadDocumentApi,
  uploadProfilePhotoApi,
} from '../../api/provider';
import { parseApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { DocumentType, ProviderProfile, VerificationDocument } from '../../types';
import { DOC_TYPE_LABELS, formatBytes, formatDate, resolveUploadUrl } from '../../utils/format';
import {
  DocumentScrollIcon,
  EyeInspectIcon,
  LockShieldIcon,
  PhotoFrameIcon,
  TrashBinIcon,
} from '../icons/CustomIcons';
import { Button } from '../ui/Button';
import { Card, CardHeader } from '../ui/Card';
import { FileDropzone } from '../ui/FileDropzone';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Select } from '../ui/Select';
import { useToast } from '../ui/ToastProvider';

const DOC_OPTIONS: Array<{ value: DocumentType; label: string }> = [
  { value: 'government_id', label: 'Government Photo ID (Required)' },
  { value: 'trade_license', label: 'Trade License / Skill Certificate' },
  { value: 'address_proof', label: 'Address / Utility Proof' },
  { value: 'background_check', label: 'Police / Background Clearance' },
  { value: 'portfolio', label: 'Work Portfolio / Insurance' },
];

export const DocumentUploader: React.FC<{ profile: ProviderProfile }> = ({ profile }) => {
  const { setProviderSnapshot } = useAuth();
  const { showToast } = useToast();

  const isLocked = profile.status === 'approved';
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [deletingDocId, setDeletingDocId] = useState<string | null>(null);

  const [docType, setDocType] = useState<DocumentType>('government_id');
  const [docTitle, setDocTitle] = useState('');

  const [previewDoc, setPreviewDoc] = useState<VerificationDocument | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handlePhotoUpload = async (file: File) => {
    setUploadingPhoto(true);
    try {
      const updated = await uploadProfilePhotoApi(file);
      setProviderSnapshot(updated.profile, updated.completeness);
      showToast('Profile photo updated', file.name, 'success');
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to upload profile photo');
      showToast('Photo upload failed', parsed.message, 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDocumentUpload = async (file: File) => {
    setUploadingDoc(true);
    try {
      const updated = await uploadDocumentApi(file, docType, docTitle);
      setProviderSnapshot(updated.profile, updated.completeness);
      setDocTitle('');
      showToast('Verification document uploaded', file.name, 'success');
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to upload document');
      showToast('Document upload failed', parsed.message, 'error');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    setDeletingDocId(docId);
    try {
      const updated = await deleteDocumentApi(docId);
      setProviderSnapshot(updated.profile, updated.completeness);
      showToast('Document removed', undefined, 'info');
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to delete document');
      showToast('Delete failed', parsed.message, 'error');
    } finally {
      setDeletingDocId(null);
    }
  };

  const handlePreviewDoc = async (doc: VerificationDocument) => {
    setPreviewDoc(doc);
    setLoadingPreview(true);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    try {
      const blob = await fetchProtectedDocumentBlob(doc.fileUrl);
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
    } catch (err) {
      const parsed = parseApiError(err, 'Could not load document preview');
      showToast('Preview failed', parsed.message, 'error');
      setPreviewDoc(null);
    } finally {
      setLoadingPreview(false);
    }
  };

  const photoSrc = resolveUploadUrl(profile.profilePhoto?.fileUrl);

  return (
    <div className="space-y-6">
      {isLocked && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#86EFAC] bg-[#DCFCE7] p-4 text-sm font-semibold text-[#166534] dark:border-[#1E5D38] dark:bg-[#103821] dark:text-[#86EFAC]">
          <LockShieldIcon size={20} />
          <span>
            Your application is approved. Verified photos and documents are locked to protect your badge integrity.
          </span>
        </div>
      )}

      {/* Profile Photo Card */}
      <Card className="space-y-5">
        <CardHeader
          title="Profile Photo"
          subtitle="Shown to customers and verification specialists on your artisan badge"
        />

        <div className="grid items-center gap-6 md:grid-cols-[200px_1fr]">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-stoneborder-light bg-sand-light/60 p-4 dark:border-stoneborder-dark dark:bg-sand-dark/60">
            {photoSrc ? (
              <img
                src={photoSrc}
                alt={profile.fullName}
                className="h-36 w-36 rounded-2xl object-cover border border-stoneborder-light dark:border-stoneborder-dark"
              />
            ) : (
              <div className="flex h-36 w-36 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stoneborder-light text-[#78716C] dark:border-stoneborder-dark dark:text-[#A8A29E]">
                <PhotoFrameIcon size={28} />
                <span className="text-xs font-medium">No photo yet</span>
              </div>
            )}
            {profile.profilePhoto && (
              <p className="mt-2 truncate max-w-full text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                {profile.profilePhoto.originalName} ({formatBytes(profile.profilePhoto.sizeBytes)})
              </p>
            )}
          </div>

          <FileDropzone
            accept="image/jpeg,image/png,image/webp"
            maxSizeLabel="JPG, PNG, or WebP · Max 5 MB"
            title={uploadingPhoto ? 'Uploading profile photo...' : 'Drop profile photo or click to browse'}
            subtitle="Use a bright, front-facing headshot without filters or sunglasses"
            disabled={isLocked || uploadingPhoto}
            onFileSelected={handlePhotoUpload}
          />
        </div>
      </Card>

      {/* Verification Documents Card */}
      <Card className="space-y-5">
        <CardHeader
          title="Verification Documents"
          subtitle="Upload at least one Government ID plus any relevant trade licenses or address proof"
        />

        {!isLocked && (
          <div className="space-y-4 rounded-2xl border border-stoneborder-light bg-sand-light/40 p-4 dark:border-stoneborder-dark dark:bg-sand-dark/40">
            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                label="Document Type"
                value={docType}
                options={DOC_OPTIONS}
                onChange={(e) => setDocType(e.target.value as DocumentType)}
              />
              <Input
                label="Document Label (Optional)"
                placeholder="e.g. State Electrical Permit 2026"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
              />
            </div>

            <FileDropzone
              accept="application/pdf,image/jpeg,image/png,image/webp"
              maxSizeLabel="PDF, JPG, PNG, or WebP · Max 10 MB"
              title={
                uploadingDoc
                  ? 'Uploading document securely...'
                  : 'Drop verification file or click to attach'
              }
              subtitle="Files are encrypted in transit and accessible only to you and verification admins"
              disabled={uploadingDoc}
              onFileSelected={handleDocumentUpload}
            />
          </div>
        )}

        <div className="space-y-3">
          {profile.documents.length === 0 ? (
            <p className="rounded-2xl bg-sand-light/60 p-5 text-center text-sm text-[#57534E] dark:bg-sand-dark/60 dark:text-[#A8A29E]">
              No verification documents uploaded yet. Start by attaching a Government Photo ID.
            </p>
          ) : (
            profile.documents.map((doc) => (
              <div
                key={doc._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-stoneborder-light bg-surface-light p-4 dark:border-stoneborder-dark dark:bg-[#141210] sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-spruce-soft text-spruce dark:bg-[#15332B] dark:text-[#7CE0C3]">
                    <DocumentScrollIcon size={20} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-[#1C1917] dark:text-[#F5F2EC]">
                        {doc.title}
                      </p>
                      <span className="rounded-full bg-sand-light px-2.5 py-0.5 text-[11px] font-semibold text-[#57534E] dark:bg-sand-dark dark:text-[#B5AEA5]">
                        {DOC_TYPE_LABELS[doc.docType]}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#78716C] dark:text-[#A8A29E]">
                      {doc.originalName} · {formatBytes(doc.sizeBytes)} · Uploaded {formatDate(doc.uploadedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<EyeInspectIcon size={15} />}
                    onClick={() => handlePreviewDoc(doc)}
                  >
                    Preview
                  </Button>
                  {!isLocked && (
                    <Button
                      variant="ghost"
                      size="sm"
                      isLoading={deletingDocId === doc._id}
                      leftIcon={<TrashBinIcon size={15} />}
                      className="text-[#B91C1C] hover:bg-[#FEE2E2] dark:text-[#FCA5A5] dark:hover:bg-[#411515]"
                      onClick={() => handleDeleteDoc(doc._id)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <Modal
        isOpen={Boolean(previewDoc)}
        onClose={() => {
          setPreviewDoc(null);
          if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
          }
        }}
        title={previewDoc?.title || 'Document Preview'}
        subtitle={previewDoc ? `${previewDoc.originalName} · ${formatBytes(previewDoc.sizeBytes)}` : ''}
        maxWidthClass="max-w-4xl"
      >
        {loadingPreview ? (
          <div className="flex h-72 items-center justify-center text-sm font-medium text-[#57534E] dark:text-[#A8A29E]">
            Loading secure document preview...
          </div>
        ) : previewUrl && previewDoc ? (
          <div className="space-y-4">
            {previewDoc.mimeType.startsWith('image/') ? (
              <img
                src={previewUrl}
                alt={previewDoc.title}
                className="mx-auto max-h-[65vh] rounded-2xl border border-stoneborder-light object-contain dark:border-stoneborder-dark"
              />
            ) : (
              <iframe
                src={previewUrl}
                title={previewDoc.title}
                className="h-[65vh] w-full rounded-2xl border border-stoneborder-light dark:border-stoneborder-dark"
              />
            )}
            <div className="flex justify-end">
              <a
                href={previewUrl}
                download={previewDoc.originalName}
                className="inline-flex items-center rounded-xl bg-spruce px-4 py-2 text-xs font-semibold text-[#FAF8F5] hover:bg-spruce-hover dark:bg-spruce-mint dark:text-[#0B1F17]"
              >
                Download Original File
              </a>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};
