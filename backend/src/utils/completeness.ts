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

export interface ProviderCompletenessInput {
  fullName?: string;
  phone?: string;
  bio?: string;
  serviceCategories?: string[];
  skills?: string[];
  experienceYears?: number;
  location?: {
    addressLine?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    serviceRadiusKm?: number;
  };
  profilePhoto?: {
    fileUrl?: string;
  };
  documents?: Array<{
    docType?: string;
  }>;
}

export function computeCompleteness(profile: ProviderCompletenessInput): ProfileCompleteness {
  const hasIdentity = Boolean(
    profile.fullName?.trim() &&
      profile.phone?.trim() &&
      profile.bio &&
      profile.bio.trim().length >= 20
  );

  const hasCategories = Boolean(profile.serviceCategories && profile.serviceCategories.length >= 1);

  const hasSkillsAndExp = Boolean(
    profile.skills &&
      profile.skills.length >= 1 &&
      typeof profile.experienceYears === 'number' &&
      profile.experienceYears >= 0
  );

  const hasLocation = Boolean(
    profile.location?.addressLine?.trim() &&
      profile.location?.city?.trim() &&
      profile.location?.state?.trim() &&
      profile.location?.postalCode?.trim() &&
      (profile.location?.serviceRadiusKm ?? 0) >= 1
  );

  const hasProfilePhoto = Boolean(profile.profilePhoto?.fileUrl?.trim());

  const hasGovId = Boolean(
    profile.documents && profile.documents.some((doc) => doc.docType === 'government_id')
  );

  const checklist: ChecklistItem[] = [
    {
      key: 'basicIdentity',
      label: 'Personal & Business Identity',
      completed: hasIdentity,
      hint: 'Add your full name, contact phone, and a short 20+ character bio.',
    },
    {
      key: 'categories',
      label: 'Service Categories',
      completed: hasCategories,
      hint: 'Choose at least one primary service category you specialize in.',
    },
    {
      key: 'skillsExperience',
      label: 'Skills & Experience',
      completed: hasSkillsAndExp,
      hint: 'Add at least 1 core skill and your years of field experience.',
    },
    {
      key: 'serviceLocation',
      label: 'Service Coverage Location',
      completed: hasLocation,
      hint: 'Specify street/area, city, state, postal code, and travel radius.',
    },
    {
      key: 'profilePhoto',
      label: 'Profile Photo',
      completed: hasProfilePhoto,
      hint: 'Upload a clear, front-facing profile photo (JPG, PNG, or WebP).',
    },
    {
      key: 'governmentId',
      label: 'Government ID Verification Document',
      completed: hasGovId,
      hint: 'Upload at least one Government-issued ID document (PDF or image).',
    },
  ];

  const completedCount = checklist.filter((item) => item.completed).length;
  const percentage = Math.round((completedCount / checklist.length) * 100);
  const missingRequirements = checklist.filter((item) => !item.completed).map((item) => item.label);

  return {
    percentage,
    isReadyToSubmit: missingRequirements.length === 0,
    missingRequirements,
    checklist,
  };
}
