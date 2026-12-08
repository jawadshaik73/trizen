export type UserRole = 'provider' | 'admin';

export type ApplicationStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';

export type DocumentType =
  | 'government_id'
  | 'address_proof'
  | 'trade_license'
  | 'background_check'
  | 'portfolio';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  authProvider: 'local' | 'google';
  avatarUrl?: string;
  createdAt?: string;
}

export interface ServiceCategory {
  slug: string;
  name: string;
  tagline: string;
  recommendedCert: string;
  avgRateHint: string;
}

export interface WorkHistoryItem {
  _id?: string;
  title: string;
  organization: string;
  duration: string;
  summary?: string;
}

export interface UploadedFileMeta {
  fileName: string;
  originalName: string;
  fileUrl: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface VerificationDocument extends UploadedFileMeta {
  _id: string;
  docType: DocumentType;
  title: string;
  reviewNote?: string;
}

export interface StatusHistoryEntry {
  _id?: string;
  status: ApplicationStatus;
  changedByName: string;
  changedByRole: 'provider' | 'admin' | 'system';
  remarks?: string;
  changedAt: string;
}

export interface ChecklistItem {
  key: string;
  label: string;
  completed: boolean;
  hint: string;
}

export interface ProfileCompleteness {
  percentage: number;
  isReadyToSubmit: boolean;
  missingRequirements: string[];
  checklist: ChecklistItem[];
}

export interface ProviderProfile {
  _id: string;
  userId: string;
  applicationCode: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  bio: string;
  languages: string[];
  hourlyRate?: number;
  serviceCategories: string[];
  skills: string[];
  experienceYears: number;
  workHistory: WorkHistoryItem[];
  location: {
    addressLine: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    serviceRadiusKm: number;
  };
  profilePhoto?: UploadedFileMeta;
  documents: VerificationDocument[];
  status: ApplicationStatus;
  submittedAt?: string;
  reviewedAt?: string;
  rejectionRemarks?: string;
  adminNotes?: string;
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
  completeness?: ProfileCompleteness;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminStats {
  totals: {
    total: number;
    draft: number;
    submitted: number;
    under_review: number;
    approved: number;
    rejected: number;
    pendingAction: number;
    approvalRate: number;
    totalDocuments: number;
  };
  byCategory: Array<{ slug: string; name: string; count: number }>;
  topCities: Array<{ city: string; count: number }>;
  recentQueue: Array<
    Pick<
      ProviderProfile,
      | '_id'
      | 'applicationCode'
      | 'fullName'
      | 'businessName'
      | 'email'
      | 'location'
      | 'serviceCategories'
      | 'status'
      | 'submittedAt'
      | 'experienceYears'
      | 'documents'
    >
  >;
}

export interface NotificationItem {
  _id: string;
  type: 'welcome' | 'application_submitted' | 'under_review' | 'approved' | 'rejected';
  subject: string;
  bodyPreview: string;
  deliveryChannel: 'smtp' | 'in_app_fallback';
  deliveryStatus: 'sent' | 'logged' | 'failed';
  isRead: boolean;
  createdAt: string;
}
