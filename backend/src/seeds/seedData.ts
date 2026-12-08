import bcrypt from 'bcryptjs';
import { NotificationLog } from '../models/NotificationLog';
import { ApplicationStatus, DocumentType, ProviderProfile } from '../models/ProviderProfile';
import { User } from '../models/User';
import { saveStoredFile } from '../services/storageService';

function buildSamplePdfBuffer(title: string, holder: string, code: string): Buffer {
  const safeText = `${title} | Holder: ${holder} | Ref: ${code} | Verified Sample Document`;
  const escaped = safeText.replace(/[()\\]/g, '\\$&');
  const streamContent = `BT /F1 14 Tf 50 720 Td (${escaped}) Tj 0 -28 Td (CraftBridge Verification Sample Attachment) Tj ET`;
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(streamContent)} >> stream\n${streamContent}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${obj}\n`;
  }
  const xrefPos = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return Buffer.from(pdf, 'utf-8');
}

function buildAvatarSvg(initials: string, bgHex: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <rect width="240" height="240" rx="48" fill="${bgHex}" />
  <circle cx="120" cy="90" r="36" fill="#FAF8F5" fill-opacity="0.22" />
  <rect x="64" y="138" width="112" height="58" rx="28" fill="#FAF8F5" fill-opacity="0.22" />
  <text x="120" y="132" text-anchor="middle" font-family="Arial, sans-serif" font-size="64" font-weight="700" fill="#FAF8F5">${initials}</text>
</svg>`;
}

async function ensureSamplePhoto(
  fileName: string,
  initials: string,
  bgHex: string
): Promise<{ sizeBytes: number }> {
  const content = buildAvatarSvg(initials, bgHex);
  const buf = Buffer.from(content, 'utf-8');
  await saveStoredFile('photos', fileName, buf, 'image/svg+xml');
  return { sizeBytes: buf.length };
}

async function ensureSampleDocument(
  fileName: string,
  title: string,
  holder: string,
  code: string
): Promise<{ sizeBytes: number }> {
  const buf = buildSamplePdfBuffer(title, holder, code);
  await saveStoredFile('documents', fileName, buf, 'application/pdf');
  return { sizeBytes: buf.length };
}

interface SeedProviderDef {
  applicationCode: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  bio: string;
  languages: string[];
  hourlyRate: number;
  serviceCategories: string[];
  skills: string[];
  experienceYears: number;
  city: string;
  state: string;
  postalCode: string;
  addressLine: string;
  serviceRadiusKm: number;
  status: ApplicationStatus;
  rejectionRemarks?: string;
  adminNotes?: string;
  avatarColor: string;
  docs: Array<{ docType: DocumentType; title: string }>;
}

const SAMPLE_PROVIDERS: SeedProviderDef[] = [
  {
    applicationCode: 'CB-2026-1001',
    fullName: 'Arjun Mehta',
    businessName: 'VoltCraft Electricals',
    email: 'arjun.mehta@craftbridge.io',
    phone: '+91 98450 11223',
    bio: 'Master residential electrician specializing in smart breaker upgrades, surge protection, and home EV charger installations across South Bengaluru.',
    languages: ['English', 'Hindi', 'Kannada'],
    hourlyRate: 45,
    serviceCategories: ['electrical', 'smart-home'],
    skills: ['Circuit Panel Upgrade', 'EV Charger Setup', 'Smart Switch Wiring', 'Earthing Audit'],
    experienceYears: 7,
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560034',
    addressLine: '42, 4th Cross, Koramangala 6th Block',
    serviceRadiusKm: 20,
    status: 'approved',
    adminNotes: 'State electrical license verified with issuing board.',
    avatarColor: '#165B4A',
    docs: [
      { docType: 'government_id', title: 'National ID Card' },
      { docType: 'trade_license', title: 'Karnataka Wireman Permit' },
      { docType: 'background_check', title: 'Police Verification Clearance' },
    ],
  },
  {
    applicationCode: 'CB-2026-1002',
    fullName: 'Priya Nair',
    businessName: 'PureHearth Home Care',
    email: 'priya.nair@craftbridge.io',
    phone: '+91 98201 44556',
    bio: 'Detail-focused home sanitization specialist offering non-toxic steam cleaning, kitchen deep degreasing, and sofa restoration services.',
    languages: ['English', 'Malayalam', 'Hindi'],
    hourlyRate: 30,
    serviceCategories: ['deep-cleaning'],
    skills: ['Steam Sanitization', 'Kitchen Degreasing', 'Upholstery Extraction', 'Eco-Safe Cleaning'],
    experienceYears: 4,
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400050',
    addressLine: '18 Chapel Road, Bandra West',
    serviceRadiusKm: 15,
    status: 'submitted',
    avatarColor: '#C24E2B',
    docs: [
      { docType: 'government_id', title: 'Government Photo ID' },
      { docType: 'address_proof', title: 'Utility Bill Address Proof' },
    ],
  },
  {
    applicationCode: 'CB-2026-1003',
    fullName: 'Rohan Kulkarni',
    businessName: 'FlowLine Plumbing Works',
    email: 'rohan.kulkarni@craftbridge.io',
    phone: '+91 97654 22109',
    bio: 'Experienced pipefitter handling concealed leak diagnostics, hydro-jetting, bathroom fixtures, and solar water heater piping.',
    languages: ['English', 'Marathi', 'Hindi'],
    hourlyRate: 40,
    serviceCategories: ['plumbing'],
    skills: ['Acoustic Leak Detection', 'CPVC & Copper Brazing', 'Water Heater Fitting', 'Drainage Clearing'],
    experienceYears: 6,
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '411004',
    addressLine: '112 Fergusson College Road, Shivajinagar',
    serviceRadiusKm: 18,
    status: 'under_review',
    adminNotes: 'Confirming municipal plumber guild registration number.',
    avatarColor: '#6B21A8',
    docs: [
      { docType: 'government_id', title: 'Aadhaar Identity Proof' },
      { docType: 'trade_license', title: 'PMC Plumbing Trade Card' },
    ],
  },
  {
    applicationCode: 'CB-2026-1004',
    fullName: 'Sana Qureshi',
    businessName: 'Atelier Sana Wellness',
    email: 'sana.qureshi@craftbridge.io',
    phone: '+91 98112 77889',
    bio: 'Certified cosmetologist and bridal hair stylist bringing salon-grade skincare and holistic grooming rituals to client homes.',
    languages: ['English', 'Hindi', 'Urdu'],
    hourlyRate: 50,
    serviceCategories: ['salon-wellness'],
    skills: ['Bridal Styling', 'Hydra Facial Care', 'Keratin Treatment', 'Hygiene Kit Protocol'],
    experienceYears: 3,
    city: 'New Delhi',
    state: 'Delhi',
    postalCode: '110016',
    addressLine: 'B-24 Green Park Main',
    serviceRadiusKm: 12,
    status: 'rejected',
    rejectionRemarks:
      'Uploaded Cosmetology Certificate file appears cropped at the registration seal. Please upload a full-page PDF scan along with a legible Government ID.',
    avatarColor: '#991B1B',
    docs: [
      { docType: 'government_id', title: 'Passport Front & Back' },
      { docType: 'trade_license', title: 'Cosmetology Diploma (Cropped)' },
    ],
  },
  {
    applicationCode: 'CB-2026-1005',
    fullName: 'Vikram Singh',
    businessName: 'CoolAir Climate Systems',
    email: 'vikram.singh@craftbridge.io',
    phone: '+91 99490 55661',
    bio: 'Senior HVAC technician certified in inverter split AC PCB repair, nitrogen pressure leak testing, and VRF preventive maintenance.',
    languages: ['English', 'Hindi', 'Telugu'],
    hourlyRate: 55,
    serviceCategories: ['hvac-cooling', 'appliance-repair'],
    skills: ['Inverter PCB Repair', 'R32 Refrigerant Charging', 'Duct Sanitization', 'Compressor Diagnostics'],
    experienceYears: 8,
    city: 'Hyderabad',
    state: 'Telangana',
    postalCode: '500081',
    addressLine: 'Plot 78, Madhapur High-Tech City',
    serviceRadiusKm: 25,
    status: 'submitted',
    avatarColor: '#B45309',
    docs: [
      { docType: 'government_id', title: 'Driving License ID' },
      { docType: 'trade_license', title: 'HVAC Safety Certification' },
      { docType: 'portfolio', title: 'Commercial Installation Portfolio' },
    ],
  },
  {
    applicationCode: 'CB-2026-1006',
    fullName: 'Ananya Roy',
    businessName: 'Grain & Coat Studio',
    email: 'ananya.roy@craftbridge.io',
    phone: '+91 98300 66772',
    bio: 'Interior finishes artisan specializing in limewash textures, modular wardrobe joinery, and low-VOC matte wall coatings.',
    languages: ['English', 'Bengali', 'Hindi'],
    hourlyRate: 38,
    serviceCategories: ['painting', 'carpentry'],
    skills: ['Limewash Finishes', 'Cabinet Hinge Alignment', 'Moisture Waterproofing', 'PU Wood Polish'],
    experienceYears: 5,
    city: 'Kolkata',
    state: 'West Bengal',
    postalCode: '700019',
    addressLine: '19 Ballygunge Circular Road',
    serviceRadiusKm: 15,
    status: 'approved',
    adminNotes: 'Portfolio and trade background verified.',
    avatarColor: '#15803D',
    docs: [
      { docType: 'government_id', title: 'National ID Card' },
      { docType: 'portfolio', title: 'Residential Finish Lookbook' },
    ],
  },
  {
    applicationCode: 'CB-2026-1007',
    fullName: 'Karthik Rajan',
    businessName: 'FixIt Pro Appliances',
    email: 'karthik.rajan@craftbridge.io',
    phone: '+91 98401 33445',
    bio: 'Factory-trained technician repairing front-load washing machines, inverter refrigerators, convection ovens, and dishwashers.',
    languages: ['English', 'Tamil'],
    hourlyRate: 42,
    serviceCategories: ['appliance-repair'],
    skills: ['Washer Drum Bearings', 'Refrigerator Defrost Systems', 'Induction Hob Repair', 'Dishwasher Pumps'],
    experienceYears: 6,
    city: 'Chennai',
    state: 'Tamil Nadu',
    postalCode: '600020',
    addressLine: '31 Sardar Patel Road, Adyar',
    serviceRadiusKm: 20,
    status: 'submitted',
    avatarColor: '#7C2D12',
    docs: [
      { docType: 'government_id', title: 'Government Identity Card' },
      { docType: 'trade_license', title: 'Appliance OEM Service Cert' },
    ],
  },
  {
    applicationCode: 'CB-2026-1008',
    fullName: 'Meera Desai',
    businessName: 'GreenShield Pest Care',
    email: 'meera.desai@craftbridge.io',
    phone: '+91 98250 99881',
    bio: 'Eco-conscious pest management practitioner using child-safe gel baits and targeted barrier treatments for homes.',
    languages: ['English', 'Gujarati', 'Hindi'],
    hourlyRate: 35,
    serviceCategories: ['pest-control'],
    skills: ['Termite Barrier Treatment', 'Gel Bait Application', 'Rodent Proofing'],
    experienceYears: 2,
    city: 'Ahmedabad',
    state: 'Gujarat',
    postalCode: '380015',
    addressLine: '14 Satellite Road, Jodhpur Cross',
    serviceRadiusKm: 15,
    status: 'draft',
    avatarColor: '#57534E',
    docs: [],
  },
  {
    applicationCode: 'CB-2026-1009',
    fullName: 'Dev Sharma',
    businessName: 'Jaipur Hydro & Climate',
    email: 'dev.sharma@craftbridge.io',
    phone: '+91 98290 12121',
    bio: 'Nine years solving complex residential pressure booster installations, RO plumbing lines, and seasonal AC overhauls.',
    languages: ['English', 'Hindi'],
    hourlyRate: 44,
    serviceCategories: ['plumbing', 'hvac-cooling'],
    skills: ['Pressure Booster Pumps', 'Split AC Jet Wash', 'Copper Piping', 'Bathroom Retrofits'],
    experienceYears: 9,
    city: 'Jaipur',
    state: 'Rajasthan',
    postalCode: '302001',
    addressLine: '88 MI Road, Panch Batti',
    serviceRadiusKm: 22,
    status: 'approved',
    adminNotes: 'Veteran technician, all documents validated.',
    avatarColor: '#165B4A',
    docs: [
      { docType: 'government_id', title: 'National ID Card' },
      { docType: 'address_proof', title: 'Lease Agreement Proof' },
      { docType: 'trade_license', title: 'Certified HVAC & Plumbing Card' },
    ],
  },
  {
    applicationCode: 'CB-2026-1010',
    fullName: 'Neha Kapoor',
    businessName: 'NestLogic Smart Homes',
    email: 'neha.kapoor@craftbridge.io',
    phone: '+91 99001 76543',
    bio: 'Low-voltage automation integrator installing smart mortise locks, PoE cameras, Matter hubs, and enterprise home Wi-Fi meshes.',
    languages: ['English', 'Hindi'],
    hourlyRate: 60,
    serviceCategories: ['smart-home', 'electrical'],
    skills: ['Smart Lock Mortising', 'PoE CCTV Cabling', 'Matter & Zigbee Hubs', 'Mesh Wi-Fi Tuning'],
    experienceYears: 5,
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560038',
    addressLine: '74 12th Main, Indiranagar',
    serviceRadiusKm: 18,
    status: 'under_review',
    adminNotes: 'Checking low-voltage installer certificate.',
    avatarColor: '#6B21A8',
    docs: [
      { docType: 'government_id', title: 'Passport Verification' },
      { docType: 'trade_license', title: 'Network & Low-Voltage Cert' },
    ],
  },
  {
    applicationCode: 'CB-2026-1011',
    fullName: 'Farhan Ali',
    businessName: 'Timberline Joinery',
    email: 'farhan.ali@craftbridge.io',
    phone: '+91 98211 65432',
    bio: 'Bespoke furniture restorer and interior painter handling solid wood door planing, veneer repair, and wall texture coats.',
    languages: ['English', 'Hindi', 'Marathi'],
    hourlyRate: 36,
    serviceCategories: ['carpentry', 'painting'],
    skills: ['Solid Wood Planing', 'Veneer Patching', 'Interior Emulsion', 'Hardware Fitting'],
    experienceYears: 4,
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400053',
    addressLine: '9 Lokhandwala Complex, Andheri West',
    serviceRadiusKm: 14,
    status: 'rejected',
    rejectionRemarks:
      'Service location postal code does not match the uploaded address proof document. Please update your service address or attach matching proof.',
    avatarColor: '#C24E2B',
    docs: [
      { docType: 'government_id', title: 'Government ID Card' },
      { docType: 'address_proof', title: 'Bank Statement Address Proof' },
    ],
  },
];

export async function seedDemoDatabase(): Promise<void> {
  const existingCount = await User.countDocuments();
  if (existingCount > 0) {
    return;
  }

  console.log('[Seed] Seeding demo Admin and 11 Provider profiles...');
  const adminPasswordHash = await bcrypt.hash('Admin@12345', 10);
  const providerPasswordHash = await bcrypt.hash('Provider@123', 10);

  const adminUser = await User.create({
    name: 'Elena Vance (Verification Lead)',
    email: 'admin@craftbridge.io',
    passwordHash: adminPasswordHash,
    role: 'admin',
    authProvider: 'local',
  });

  for (let idx = 0; idx < SAMPLE_PROVIDERS.length; idx += 1) {
    const item = SAMPLE_PROVIDERS[idx];
    const initials = item.fullName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const photoFileName = `seed-avatar-${item.applicationCode.toLowerCase()}.svg`;
    const photoMeta = await ensureSamplePhoto(photoFileName, initials, item.avatarColor);
    const photoUrl = `/uploads/photos/${photoFileName}`;

    const user = await User.create({
      name: item.fullName,
      email: item.email,
      passwordHash: providerPasswordHash,
      role: 'provider',
      authProvider: 'local',
      avatarUrl: photoUrl,
    });

    const docs = await Promise.all(
      item.docs.map(async (doc, docIdx) => {
        const docFileName = `seed-doc-${item.applicationCode.toLowerCase()}-${docIdx + 1}.pdf`;
        const docFileMeta = await ensureSampleDocument(
          docFileName,
          doc.title,
          item.fullName,
          item.applicationCode
        );
        return {
          docType: doc.docType,
          title: doc.title,
          fileName: docFileName,
          originalName: `${doc.title.replace(/[^a-z0-9]/gi, '_')}.pdf`,
          fileUrl: `/api/providers/files/documents/${docFileName}`,
          mimeType: 'application/pdf',
          sizeBytes: docFileMeta.sizeBytes,
          uploadedAt: new Date(Date.now() - (idx + 2) * 86400000),
        };
      })
    );

    const submittedAt =
      item.status !== 'draft' ? new Date(Date.now() - (idx + 1) * 43200000) : undefined;
    const reviewedAt =
      item.status === 'approved' || item.status === 'rejected' || item.status === 'under_review'
        ? new Date(Date.now() - idx * 18000000)
        : undefined;

    const statusHistory: Array<{
      status: ApplicationStatus;
      changedBy: typeof adminUser._id;
      changedByName: string;
      changedByRole: 'provider' | 'admin';
      remarks: string;
      changedAt: Date;
    }> = [
      {
        status: 'draft',
        changedBy: user._id,
        changedByName: item.fullName,
        changedByRole: 'provider',
        remarks: 'Onboarding profile created',
        changedAt: new Date(Date.now() - (idx + 4) * 86400000),
      },
    ];

    if (item.status !== 'draft') {
      statusHistory.push({
        status: 'submitted',
        changedBy: user._id,
        changedByName: item.fullName,
        changedByRole: 'provider',
        remarks: 'Application submitted for admin verification',
        changedAt: submittedAt!,
      });
    }

    if (item.status === 'under_review' || item.status === 'approved' || item.status === 'rejected') {
      statusHistory.push({
        status: item.status,
        changedBy: adminUser._id,
        changedByName: adminUser.name,
        changedByRole: 'admin',
        remarks:
          item.rejectionRemarks ||
          item.adminNotes ||
          'Verification review logged by onboarding operations',
        changedAt: reviewedAt!,
      });
    }

    await ProviderProfile.create({
      userId: user._id,
      applicationCode: item.applicationCode,
      fullName: item.fullName,
      businessName: item.businessName,
      email: item.email,
      phone: item.phone,
      bio: item.bio,
      languages: item.languages,
      hourlyRate: item.hourlyRate,
      serviceCategories: item.serviceCategories,
      skills: item.skills,
      experienceYears: item.experienceYears,
      workHistory: [
        {
          title: 'Lead Specialist',
          organization: item.businessName,
          duration: `${item.experienceYears} yrs`,
          summary: `Independent residential & commercial service delivery across ${item.city}.`,
        },
      ],
      location: {
        addressLine: item.addressLine,
        city: item.city,
        state: item.state,
        postalCode: item.postalCode,
        country: 'India',
        serviceRadiusKm: item.serviceRadiusKm,
      },
      profilePhoto: {
        fileName: photoFileName,
        originalName: `${item.fullName.replace(/\s+/g, '_')}.svg`,
        fileUrl: photoUrl,
        mimeType: 'image/svg+xml',
        sizeBytes: photoMeta.sizeBytes,
        uploadedAt: new Date(Date.now() - (idx + 3) * 86400000),
      },
      documents: docs,
      status: item.status,
      submittedAt,
      reviewedAt,
      reviewedBy: reviewedAt ? adminUser._id : undefined,
      rejectionRemarks: item.rejectionRemarks || '',
      adminNotes: item.adminNotes || '',
      statusHistory,
    });

    await NotificationLog.create({
      userId: user._id,
      recipientEmail: item.email,
      type:
        item.status === 'approved'
          ? 'approved'
          : item.status === 'rejected'
            ? 'rejected'
            : item.status === 'under_review'
              ? 'under_review'
              : item.status === 'submitted'
                ? 'application_submitted'
                : 'welcome',
      subject:
        item.status === 'rejected'
          ? `Action Needed on Application ${item.applicationCode}`
          : `CraftBridge Onboarding Update (${item.applicationCode})`,
      bodyPreview:
        item.rejectionRemarks ||
        item.adminNotes ||
        `Your application (${item.applicationCode}) is currently ${item.status.replace('_', ' ')}.`,
      deliveryChannel: 'in_app_fallback',
      deliveryStatus: 'logged',
      isRead: item.status === 'approved',
    });
  }

  console.log('[Seed] Seeded 1 Admin and 11 Provider accounts.');
}
