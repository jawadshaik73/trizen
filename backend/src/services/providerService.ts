import crypto from 'crypto';
import path from 'path';
import { VALID_CATEGORY_SLUGS } from '../config/categories';
import {
  deleteStoredFile,
  saveStoredFile,
} from './storageService';
import {
  DocumentType,
  IProviderProfile,
  IWorkHistoryItem,
  ProviderProfile,
} from '../models/ProviderProfile';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { computeCompleteness } from '../utils/completeness';
import { dispatchNotification } from './emailService';

function assertEditableBeforeApproval(profile: IProviderProfile) {
  if (profile.status === 'approved') {
    throw ApiError.forbidden(
      'Your profile has already been approved and verified details are locked from editing.',
      'PROFILE_LOCKED'
    );
  }
}

export async function getMyProviderProfile(userId: string) {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) {
    throw ApiError.notFound('Provider profile not found');
  }
  return {
    profile,
    completeness: computeCompleteness(profile),
  };
}

export interface UpdateProfileInput {
  fullName?: string;
  businessName?: string;
  phone?: string;
  bio?: string;
  languages?: string[];
  hourlyRate?: number | null;
  serviceCategories?: string[];
  skills?: string[];
  experienceYears?: number;
  workHistory?: IWorkHistoryItem[];
  location?: {
    addressLine?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    serviceRadiusKm?: number;
  };
}

export async function updateMyProviderProfile(userId: string, input: UpdateProfileInput) {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) {
    throw ApiError.notFound('Provider profile not found');
  }

  assertEditableBeforeApproval(profile);

  if (input.serviceCategories !== undefined) {
    const uniqueCats = Array.from(new Set(input.serviceCategories.map((c) => c.trim())));
    const invalidCats = uniqueCats.filter((c) => !VALID_CATEGORY_SLUGS.has(c));
    if (invalidCats.length > 0) {
      throw ApiError.badRequest(
        `Invalid service category slugs: ${invalidCats.join(', ')}`,
        [{ field: 'serviceCategories', message: 'One or more service categories are unsupported' }],
        'INVALID_CATEGORY'
      );
    }
    profile.serviceCategories = uniqueCats;
  }

  if (input.fullName !== undefined) {
    profile.fullName = input.fullName.trim();
    await User.findByIdAndUpdate(userId, { name: profile.fullName });
  }
  if (input.businessName !== undefined) profile.businessName = input.businessName.trim();
  if (input.phone !== undefined) profile.phone = input.phone.trim();
  if (input.bio !== undefined) profile.bio = input.bio.trim();
  if (input.languages !== undefined) {
    profile.languages = Array.from(new Set(input.languages.map((l) => l.trim()).filter(Boolean)));
  }
  if (input.hourlyRate !== undefined) {
    profile.hourlyRate = input.hourlyRate === null ? undefined : input.hourlyRate;
  }
  if (input.skills !== undefined) {
    profile.skills = Array.from(new Set(input.skills.map((s) => s.trim()).filter(Boolean)));
  }
  if (input.experienceYears !== undefined) {
    profile.experienceYears = input.experienceYears;
  }
  if (input.workHistory !== undefined) {
    profile.workHistory = input.workHistory.map((item) => ({
      title: item.title.trim(),
      organization: item.organization.trim(),
      duration: item.duration.trim(),
      summary: item.summary?.trim() || '',
    }));
  }
  if (input.location !== undefined) {
    profile.location = {
      addressLine: input.location.addressLine?.trim() ?? profile.location.addressLine,
      city: input.location.city?.trim() ?? profile.location.city,
      state: input.location.state?.trim() ?? profile.location.state,
      postalCode: input.location.postalCode?.trim() ?? profile.location.postalCode,
      country: input.location.country?.trim() ?? profile.location.country ?? 'India',
      serviceRadiusKm: input.location.serviceRadiusKm ?? profile.location.serviceRadiusKm ?? 15,
    };
  }

  await profile.save();

  return {
    profile,
    completeness: computeCompleteness(profile),
  };
}

export async function updateProfilePhoto(userId: string, file: Express.Multer.File) {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) {
    throw ApiError.notFound('Provider profile not found');
  }

  assertEditableBeforeApproval(profile);

  const ext = path.extname(file.originalname).toLowerCase() || '.png';
  const fileName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const previousFileName = profile.profilePhoto?.fileName;
  const photoUrl = `/uploads/photos/${fileName}`;

  await saveStoredFile('photos', fileName, file.buffer, file.mimetype);

  profile.profilePhoto = {
    fileName,
    originalName: file.originalname,
    fileUrl: photoUrl,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    uploadedAt: new Date(),
  };

  try {
    await profile.save();
    await User.findByIdAndUpdate(userId, { avatarUrl: photoUrl });
  } catch (err) {
    await deleteStoredFile('photos', fileName);
    throw err;
  }

  if (previousFileName && previousFileName !== fileName) {
    await deleteStoredFile('photos', previousFileName);
  }

  return {
    profile,
    completeness: computeCompleteness(profile),
  };
}

export async function addVerificationDocument(
  userId: string,
  file: Express.Multer.File,
  meta: { docType: DocumentType; title?: string }
) {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) {
    throw ApiError.notFound('Provider profile not found');
  }

  assertEditableBeforeApproval(profile);

  if (profile.documents.length >= 12) {
    throw ApiError.badRequest('Maximum of 12 verification documents allowed per profile');
  }

  const ext = path.extname(file.originalname).toLowerCase() || '.pdf';
  const fileName = `${Date.now()}-${crypto.randomUUID()}${ext}`;

  await saveStoredFile('documents', fileName, file.buffer, file.mimetype);

  const defaultLabels: Record<DocumentType, string> = {
    government_id: 'Government ID',
    address_proof: 'Address Proof',
    trade_license: 'Trade License / Certificate',
    background_check: 'Background Check',
    portfolio: 'Work Portfolio',
  };

  profile.documents.push({
    docType: meta.docType,
    title: meta.title?.trim() || defaultLabels[meta.docType],
    fileName,
    originalName: file.originalname,
    fileUrl: `/api/providers/files/documents/${fileName}`,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    uploadedAt: new Date(),
  });

  try {
    await profile.save();
  } catch (err) {
    await deleteStoredFile('documents', fileName);
    throw err;
  }

  return {
    profile,
    completeness: computeCompleteness(profile),
  };
}

export async function removeVerificationDocument(userId: string, docId: string) {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) {
    throw ApiError.notFound('Provider profile not found');
  }

  assertEditableBeforeApproval(profile);

  const docIndex = profile.documents.findIndex((doc) => String(doc._id) === docId);
  if (docIndex === -1) {
    throw ApiError.notFound('Verification document not found');
  }

  const [removed] = profile.documents.splice(docIndex, 1);
  await profile.save();
  await deleteStoredFile('documents', removed.fileName);

  return {
    profile,
    completeness: computeCompleteness(profile),
  };
}

export async function submitProviderApplication(userId: string) {
  const profile = await ProviderProfile.findOne({ userId });
  if (!profile) {
    throw ApiError.notFound('Provider profile not found');
  }

  if (profile.status === 'approved') {
    throw ApiError.conflict('Your application is already approved', 'ALREADY_APPROVED');
  }

  if (profile.status === 'submitted' || profile.status === 'under_review') {
    throw ApiError.conflict(
      'Your application is already submitted and awaiting review',
      'ALREADY_SUBMITTED'
    );
  }

  const completeness = computeCompleteness(profile);
  if (!completeness.isReadyToSubmit) {
    throw ApiError.badRequest(
      'Please complete all required onboarding sections before submitting',
      completeness.missingRequirements.map((item) => ({
        field: 'completeness',
        message: `Missing: ${item}`,
      })),
      'INCOMPLETE_APPLICATION'
    );
  }

  const isResubmission = profile.status === 'rejected';
  profile.status = 'submitted';
  profile.submittedAt = new Date();
  profile.rejectionRemarks = '';
  profile.statusHistory.push({
    status: 'submitted',
    changedBy: profile.userId,
    changedByName: profile.fullName,
    changedByRole: 'provider',
    remarks: isResubmission
      ? 'Updated profile and resubmitted for verification'
      : 'Application submitted for admin verification',
    changedAt: new Date(),
  });

  await profile.save();

  await dispatchNotification({
    userId: String(profile.userId),
    recipientEmail: profile.email,
    recipientName: profile.fullName,
    type: 'application_submitted',
    subject: `Application ${profile.applicationCode} Submitted for Verification`,
    headline: isResubmission ? 'Application Resubmitted' : 'Application Received',
    bodyText: `We have received your verification packet (${profile.applicationCode}). Our onboarding specialists typically complete document reviews within 24–48 hours.`,
  });

  return {
    profile,
    completeness,
  };
}
