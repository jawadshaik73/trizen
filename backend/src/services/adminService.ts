import mongoose from 'mongoose';
import path from 'path';
import { SERVICE_CATEGORIES } from '../config/categories';
import { DOCUMENTS_DIR } from '../middleware/upload';
import { ApplicationStatus, ProviderProfile } from '../models/ProviderProfile';
import { AuthenticatedUser } from '../middleware/auth';
import { ApiError } from '../utils/ApiError';
import { computeCompleteness } from '../utils/completeness';
import { dispatchNotification } from './emailService';

export interface ListProvidersQuery {
  search?: string;
  status?: ApplicationStatus | 'all';
  category?: string;
  city?: string;
  minExperience?: number;
  sortBy?: 'newest' | 'oldest' | 'experience_desc' | 'name_asc';
  page: number;
  limit: number;
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listAllProviders(query: ListProvidersQuery) {
  const filter: Record<string, unknown> = {};

  if (query.status && query.status !== 'all') {
    filter.status = query.status;
  }

  if (query.category && query.category !== 'all') {
    filter.serviceCategories = query.category;
  }

  if (query.city && query.city.trim()) {
    filter['location.city'] = new RegExp(escapeRegex(query.city.trim()), 'i');
  }

  if (typeof query.minExperience === 'number' && query.minExperience > 0) {
    filter.experienceYears = { $gte: query.minExperience };
  }

  if (query.search && query.search.trim()) {
    const escaped = escapeRegex(query.search.trim());
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { fullName: regex },
      { businessName: regex },
      { email: regex },
      { phone: regex },
      { applicationCode: regex },
      { 'location.city': regex },
      { skills: regex },
    ];
  }

  const sortMap: Record<NonNullable<ListProvidersQuery['sortBy']>, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    experience_desc: { experienceYears: -1, createdAt: -1 },
    name_asc: { fullName: 1 },
  };
  const sortOption = sortMap[query.sortBy || 'newest'];

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    ProviderProfile.find(filter).sort(sortOption).skip(skip).limit(query.limit).lean(),
    ProviderProfile.countDocuments(filter),
  ]);

  const enrichedItems = items.map((item) => ({
    ...item,
    completeness: computeCompleteness(item),
  }));

  return {
    items: enrichedItems,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getProviderDetailForAdmin(providerId: string) {
  if (!mongoose.Types.ObjectId.isValid(providerId)) {
    throw ApiError.badRequest('Invalid provider identifier');
  }

  const profile = await ProviderProfile.findById(providerId).lean();
  if (!profile) {
    throw ApiError.notFound('Provider application not found');
  }

  return {
    profile,
    completeness: computeCompleteness(profile),
  };
}

export async function reviewProviderApplication(
  providerId: string,
  adminUser: AuthenticatedUser,
  payload: {
    status: 'under_review' | 'approved' | 'rejected';
    remarks?: string;
  }
) {
  if (!mongoose.Types.ObjectId.isValid(providerId)) {
    throw ApiError.badRequest('Invalid provider identifier');
  }

  const profile = await ProviderProfile.findById(providerId);
  if (!profile) {
    throw ApiError.notFound('Provider application not found');
  }

  if (profile.status === 'draft') {
    throw ApiError.badRequest(
      'Cannot review a draft application before the provider submits it',
      undefined,
      'CANNOT_REVIEW_DRAFT'
    );
  }

  const trimmedRemarks = payload.remarks?.trim() || '';

  if (payload.status === 'rejected' && trimmedRemarks.length < 5) {
    throw ApiError.badRequest(
      'Please provide clear rejection remarks (at least 5 characters) explaining what needs correction',
      [{ field: 'remarks', message: 'Rejection remarks are required' }],
      'REJECTION_REMARKS_REQUIRED'
    );
  }

  profile.status = payload.status;
  profile.reviewedAt = new Date();
  profile.reviewedBy = new mongoose.Types.ObjectId(adminUser.userId);

  if (payload.status === 'rejected') {
    profile.rejectionRemarks = trimmedRemarks;
    profile.adminNotes = trimmedRemarks;
  } else if (payload.status === 'approved') {
    profile.rejectionRemarks = '';
    if (trimmedRemarks) profile.adminNotes = trimmedRemarks;
  } else if (trimmedRemarks) {
    profile.adminNotes = trimmedRemarks;
  }

  profile.statusHistory.push({
    status: payload.status,
    changedBy: new mongoose.Types.ObjectId(adminUser.userId),
    changedByName: adminUser.name,
    changedByRole: 'admin',
    remarks:
      trimmedRemarks ||
      (payload.status === 'approved'
        ? 'All documents verified and application approved'
        : 'Application moved into active verification review'),
    changedAt: new Date(),
  });

  await profile.save();

  if (payload.status === 'approved') {
    await dispatchNotification({
      userId: String(profile.userId),
      recipientEmail: profile.email,
      recipientName: profile.fullName,
      type: 'approved',
      subject: `Approved! Welcome as a Verified CraftBridge Provider (${profile.applicationCode})`,
      headline: 'Your Provider Application Is Approved',
      bodyText:
        'Congratulations! Our verification team has validated your identity, service expertise, and supporting documents. Your verified profile is now active on CraftBridge.',
      remarks: trimmedRemarks || undefined,
    });
  } else if (payload.status === 'rejected') {
    await dispatchNotification({
      userId: String(profile.userId),
      recipientEmail: profile.email,
      recipientName: profile.fullName,
      type: 'rejected',
      subject: `Action Needed on Application ${profile.applicationCode}`,
      headline: 'Application Requires Updates Before Approval',
      bodyText:
        'Our verification reviewer requested changes before your application can be approved. Review the remarks below, update your profile or documents, and resubmit.',
      remarks: trimmedRemarks,
    });
  } else {
    await dispatchNotification({
      userId: String(profile.userId),
      recipientEmail: profile.email,
      recipientName: profile.fullName,
      type: 'under_review',
      subject: `Application ${profile.applicationCode} Is Now Under Review`,
      headline: 'Verification Team Reviewing Your Profile',
      bodyText:
        'An onboarding specialist has opened your application and is verifying your submitted documents.',
      remarks: trimmedRemarks || undefined,
    });
  }

  return {
    profile,
    completeness: computeCompleteness(profile),
  };
}

export async function getAdminDashboardStats() {
  const [statusAgg, categoryAgg, cityAgg, recentQueue, totalDocsAgg] = await Promise.all([
    ProviderProfile.aggregate<{ _id: ApplicationStatus; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    ProviderProfile.aggregate<{ _id: string; count: number }>([
      { $unwind: '$serviceCategories' },
      { $group: { _id: '$serviceCategories', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ProviderProfile.aggregate<{ _id: string; count: number }>([
      { $match: { 'location.city': { $nin: ['', null] } } },
      { $group: { _id: '$location.city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    ProviderProfile.find({ status: { $in: ['submitted', 'under_review'] } })
      .sort({ submittedAt: -1, updatedAt: -1 })
      .limit(5)
      .select('applicationCode fullName businessName email location.city serviceCategories status submittedAt experienceYears documents')
      .lean(),
    ProviderProfile.aggregate<{ totalDocuments: number }>([
      { $project: { docCount: { $size: { $ifNull: ['$documents', []] } } } },
      { $group: { _id: null, totalDocuments: { $sum: '$docCount' } } },
    ]),
  ]);

  const counts: Record<ApplicationStatus, number> = {
    draft: 0,
    submitted: 0,
    under_review: 0,
    approved: 0,
    rejected: 0,
  };

  for (const row of statusAgg) {
    if (row._id in counts) {
      counts[row._id] = row.count;
    }
  }

  const total = Object.values(counts).reduce((acc, n) => acc + n, 0);
  const decided = counts.approved + counts.rejected;
  const approvalRate = decided > 0 ? Math.round((counts.approved / decided) * 100) : 0;

  const categoryNameMap = new Map(SERVICE_CATEGORIES.map((c) => [c.slug, c.name]));
  const byCategory = categoryAgg.map((row) => ({
    slug: row._id,
    name: categoryNameMap.get(row._id) || row._id,
    count: row.count,
  }));

  const topCities = cityAgg.map((row) => ({
    city: row._id,
    count: row.count,
  }));

  return {
    totals: {
      total,
      ...counts,
      pendingAction: counts.submitted + counts.under_review,
      approvalRate,
      totalDocuments: totalDocsAgg[0]?.totalDocuments || 0,
    },
    byCategory,
    topCities,
    recentQueue,
  };
}

export async function resolveProtectedDocumentMeta(
  fileName: string,
  user: AuthenticatedUser
): Promise<{ fileName: string; originalName: string; mimeType: string }> {
  const safeBaseName = path.basename(fileName);
  const profile = await ProviderProfile.findOne({ 'documents.fileName': safeBaseName }).lean();
  if (!profile) {
    throw ApiError.notFound('Document record not found');
  }

  const isOwner = String(profile.userId) === user.userId;
  const isAdmin = user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw ApiError.forbidden('You do not have permission to view this verification document');
  }

  const docMeta = profile.documents.find((d) => d.fileName === safeBaseName);

  return {
    fileName: safeBaseName,
    originalName: docMeta?.originalName || safeBaseName,
    mimeType: docMeta?.mimeType || 'application/octet-stream',
  };
}

export async function resolveProtectedDocumentPath(
  fileName: string,
  user: AuthenticatedUser
): Promise<{ filePath: string; originalName: string; mimeType: string }> {
  const meta = await resolveProtectedDocumentMeta(fileName, user);
  const resolved = path.resolve(DOCUMENTS_DIR, meta.fileName);
  if (!resolved.startsWith(path.resolve(DOCUMENTS_DIR))) {
    throw ApiError.forbidden('Invalid file path');
  }

  return {
    filePath: resolved,
    originalName: meta.originalName,
    mimeType: meta.mimeType,
  };
}
