export interface ServiceCategoryMeta {
  slug: string;
  name: string;
  tagline: string;
  recommendedCert: string;
  avgRateHint: string;
}

export const SERVICE_CATEGORIES: ServiceCategoryMeta[] = [
  {
    slug: 'plumbing',
    name: 'Plumbing & Pipefitting',
    tagline: 'Leak repairs, fixture installation, water heater & drainage lines',
    recommendedCert: 'Licensed Plumber / Trade Guild Card',
    avgRateHint: '$35–$80/hr',
  },
  {
    slug: 'electrical',
    name: 'Electrical & Wiring',
    tagline: 'Panel upgrades, lighting fixtures, EV chargers & fault diagnostics',
    recommendedCert: 'State Electrical Contractor License',
    avgRateHint: '$45–$95/hr',
  },
  {
    slug: 'deep-cleaning',
    name: 'Home & Deep Cleaning',
    tagline: 'Move-in/out sanitization, kitchen degreasing & upholstery care',
    recommendedCert: 'Background Verification & Eco-Safe Cert',
    avgRateHint: '$25–$55/hr',
  },
  {
    slug: 'appliance-repair',
    name: 'Appliance Repair',
    tagline: 'Washers, refrigerators, ovens, dishwashers & microwave servicing',
    recommendedCert: 'OEM / Technician Certification',
    avgRateHint: '$40–$85/hr',
  },
  {
    slug: 'carpentry',
    name: 'Carpentry & Joinery',
    tagline: 'Custom cabinetry, door alignment, furniture assembly & woodcraft',
    recommendedCert: 'Woodworking / Carpentry Trade Diploma',
    avgRateHint: '$35–$75/hr',
  },
  {
    slug: 'hvac-cooling',
    name: 'HVAC & AC Servicing',
    tagline: 'Split AC servicing, duct cleaning, refrigerant recharge & thermostats',
    recommendedCert: 'EPA / HVAC Technician License',
    avgRateHint: '$50–$110/hr',
  },
  {
    slug: 'painting',
    name: 'Painting & Wall Finishes',
    tagline: 'Interior/exterior coating, texture work, waterproofing & primers',
    recommendedCert: 'Safety & Surface Prep Certification',
    avgRateHint: '$30–$65/hr',
  },
  {
    slug: 'pest-control',
    name: 'Pest Control & Sanitization',
    tagline: 'Termite barriers, rodent exclusion & botanical pest treatments',
    recommendedCert: 'Licensed Pest Applicator Permit',
    avgRateHint: '$40–$90/visit',
  },
  {
    slug: 'smart-home',
    name: 'Smart Home & Security',
    tagline: 'Smart locks, video doorbells, mesh Wi-Fi & automation hubs',
    recommendedCert: 'Low-Voltage / Network Installer Cert',
    avgRateHint: '$45–$95/hr',
  },
  {
    slug: 'salon-wellness',
    name: 'Salon & At-Home Wellness',
    tagline: 'Hair styling, grooming, skincare rituals & therapeutic massage',
    recommendedCert: 'Cosmetology / Esthetician License',
    avgRateHint: '$35–$85/session',
  },
];

export const VALID_CATEGORY_SLUGS = new Set(SERVICE_CATEGORIES.map((c) => c.slug));
