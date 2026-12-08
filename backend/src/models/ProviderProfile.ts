import mongoose, { Document, Schema } from 'mongoose';

export type ApplicationStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';

export type DocumentType =
  | 'government_id'
  | 'address_proof'
  | 'trade_license'
  | 'background_check'
  | 'portfolio';

export interface IWorkHistoryItem {
  _id?: mongoose.Types.ObjectId;
  title: string;
  organization: string;
  duration: string;
  summary?: string;
}

export interface IUploadedFileMeta {
  fileName: string;
  originalName: string;
  fileUrl: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: Date;
}

export interface IVerificationDocument extends IUploadedFileMeta {
  _id?: mongoose.Types.ObjectId;
  docType: DocumentType;
  title: string;
  reviewNote?: string;
}

export interface IStatusHistoryEntry {
  _id?: mongoose.Types.ObjectId;
  status: ApplicationStatus;
  changedBy?: mongoose.Types.ObjectId;
  changedByName: string;
  changedByRole: 'provider' | 'admin' | 'system';
  remarks?: string;
  changedAt: Date;
}

export interface IProviderProfile extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  applicationCode: string;
  fullName: string;
  businessName?: string;
  email: string;
  phone: string;
  bio: string;
  languages: string[];
  hourlyRate?: number;
  serviceCategories: string[];
  skills: string[];
  experienceYears: number;
  workHistory: IWorkHistoryItem[];
  location: {
    addressLine: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    serviceRadiusKm: number;
  };
  profilePhoto?: IUploadedFileMeta;
  documents: IVerificationDocument[];
  status: ApplicationStatus;
  submittedAt?: Date;
  reviewedAt?: Date;
  reviewedBy?: mongoose.Types.ObjectId;
  rejectionRemarks?: string;
  adminNotes?: string;
  statusHistory: IStatusHistoryEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const uploadedFileSchema = new Schema<IUploadedFileMeta>(
  {
    fileName: { type: String, required: true },
    originalName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const verificationDocumentSchema = new Schema<IVerificationDocument>({
  docType: {
    type: String,
    enum: ['government_id', 'address_proof', 'trade_license', 'background_check', 'portfolio'],
    required: true,
  },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  fileName: { type: String, required: true },
  originalName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  mimeType: { type: String, required: true },
  sizeBytes: { type: Number, required: true },
  uploadedAt: { type: Date, default: Date.now },
  reviewNote: { type: String, trim: true, maxlength: 500 },
});

const workHistorySchema = new Schema<IWorkHistoryItem>({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  organization: { type: String, required: true, trim: true, maxlength: 120 },
  duration: { type: String, required: true, trim: true, maxlength: 60 },
  summary: { type: String, trim: true, maxlength: 400 },
});

const statusHistorySchema = new Schema<IStatusHistoryEntry>({
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under_review', 'approved', 'rejected'],
    required: true,
  },
  changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  changedByName: { type: String, required: true },
  changedByRole: { type: String, enum: ['provider', 'admin', 'system'], required: true },
  remarks: { type: String, trim: true, maxlength: 1000 },
  changedAt: { type: Date, default: Date.now },
});

const providerProfileSchema = new Schema<IProviderProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    applicationCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    businessName: { type: String, trim: true, maxlength: 120, default: '' },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    bio: { type: String, trim: true, maxlength: 1200, default: '' },
    languages: { type: [String], default: ['English'] },
    hourlyRate: { type: Number, min: 0, max: 5000 },
    serviceCategories: { type: [String], default: [], index: true },
    skills: { type: [String], default: [], index: true },
    experienceYears: { type: Number, min: 0, max: 60, default: 0 },
    workHistory: { type: [workHistorySchema], default: [] },
    location: {
      addressLine: { type: String, trim: true, maxlength: 200, default: '' },
      city: { type: String, trim: true, maxlength: 80, default: '', index: true },
      state: { type: String, trim: true, maxlength: 80, default: '' },
      postalCode: { type: String, trim: true, maxlength: 20, default: '' },
      country: { type: String, trim: true, maxlength: 80, default: 'India' },
      serviceRadiusKm: { type: Number, min: 1, max: 200, default: 15 },
    },
    profilePhoto: { type: uploadedFileSchema },
    documents: { type: [verificationDocumentSchema], default: [] },
    status: {
      type: String,
      enum: ['draft', 'submitted', 'under_review', 'approved', 'rejected'],
      default: 'draft',
      index: true,
    },
    submittedAt: { type: Date },
    reviewedAt: { type: Date },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    rejectionRemarks: { type: String, trim: true, maxlength: 1000, default: '' },
    adminNotes: { type: String, trim: true, maxlength: 1000, default: '' },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  {
    timestamps: true,
  }
);

providerProfileSchema.index({
  fullName: 'text',
  businessName: 'text',
  email: 'text',
  'location.city': 'text',
  skills: 'text',
  applicationCode: 'text',
});

export const ProviderProfile = mongoose.model<IProviderProfile>(
  'ProviderProfile',
  providerProfileSchema
);
