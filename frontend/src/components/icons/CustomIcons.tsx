import React from 'react';

export interface IconProps {
  className?: string;
  size?: number;
}

const base = (size: number, className = '') => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  className,
  'aria-hidden': true as const,
});

export const BrandEmblem: React.FC<IconProps> = ({ className = '', size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect x="2" y="2" width="36" height="36" rx="12" fill="currentColor" />
    <path
      d="M11 19L20 11L29 19V27.5C29 28.88 27.88 30 26.5 30H13.5C12.12 30 11 28.88 11 27.5V19Z"
      fill="#FAF8F5"
      fillOpacity="0.18"
      stroke="#FAF8F5"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 22L19 25L25 18.5"
      stroke="#E06A46"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CompassOverviewIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg {...base(size, className)}>
    <rect x="3" y="3" width="18" height="18" rx="6" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
    <path d="M14.5 9.5L12.8 13.8L8.5 15.5L10.2 11.2L14.5 9.5Z" fill="currentColor" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);

export const ArtisanBadgeIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg {...base(size, className)}>
    <rect x="4" y="3.5" width="16" height="17" rx="5" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8.2 16.5C8.9 14.7 10.3 13.8 12 13.8C13.7 13.8 15.1 14.7 15.8 16.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const VaultShieldIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg {...base(size, className)}>
    <path
      d="M12 3L19 5.8V11.6C19 16.1 15.9 19.6 12 21C8.1 19.6 5 16.1 5 11.6V5.8L12 3Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M9.5 12L11.3 13.8L14.8 10.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const QueueClipboardIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg {...base(size, className)}>
    <rect x="5" y="4.5" width="14" height="16.5" rx="4.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
    <rect x="9" y="2.5" width="6" height="3.5" rx="1.75" fill="currentColor" />
    <path d="M8.5 10.5H15.5M8.5 14H13.5M8.5 17.5H11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const AnalyticsBarsIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg {...base(size, className)}>
    <rect x="4" y="13" width="4" height="7" rx="2" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.7" />
    <rect x="10" y="8" width="4" height="12" rx="2" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.7" />
    <rect x="16" y="4" width="4" height="16" rx="2" fill="currentColor" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.7" />
  </svg>
);

export const BellInboxIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg {...base(size, className)}>
    <path
      d="M6.5 10.2C6.5 7.1 8.9 4.5 12 4.5C15.1 4.5 17.5 7.1 17.5 10.2V14.2L19 16.4C19.2 16.7 19 17.2 18.6 17.2H5.4C5 17.2 4.8 16.7 5 16.4L6.5 14.2V10.2Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M10.2 19.5C10.6 20.3 11.2 20.7 12 20.7C12.8 20.7 13.4 20.3 13.8 19.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const SunCraftIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <circle cx="12" cy="12" r="4.2" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M12 3V5M12 19V21M4.9 4.9L6.4 6.4M17.6 17.6L19.1 19.1M3 12H5M19 12H21M4.9 19.1L6.4 17.6M17.6 6.4L19.1 4.9"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const MoonCrescentIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <path
      d="M18.8 14.5C17.7 15 16.5 15.2 15.2 15.2C10.8 15.2 7.3 11.7 7.3 7.3C7.3 6 7.6 4.8 8.1 3.7C5.1 4.9 3 7.8 3 11.3C3 15.8 6.7 19.5 11.2 19.5C14.7 19.5 17.6 17.4 18.8 14.5Z"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

export const SearchLensIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <circle cx="10.8" cy="10.8" r="6.2" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.9" />
    <path d="M15.6 15.6L20 20" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

export const FilterSlidersIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <path d="M4 7H20M4 12H20M4 17H20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="8.5" cy="7" r="2.2" fill="currentColor" />
    <circle cx="15.5" cy="12" r="2.2" fill="currentColor" />
    <circle cx="10" cy="17" r="2.2" fill="currentColor" />
  </svg>
);

export const UploadTrayIcon: React.FC<IconProps> = ({ className = '', size = 22 }) => (
  <svg {...base(size, className)}>
    <rect x="3.5" y="13.5" width="17" height="7" rx="3" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 15V4.5M12 4.5L8.2 8.3M12 4.5L15.8 8.3" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const DocumentScrollIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg {...base(size, className)}>
    <rect x="5" y="3" width="14" height="18" rx="4" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8.5 8.5H15.5M8.5 12H15.5M8.5 15.5H12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const PhotoFrameIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg {...base(size, className)}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="4.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="9" cy="9.5" r="1.6" fill="currentColor" />
    <path d="M5.8 17.5L10.3 13C10.9 12.4 11.9 12.4 12.5 13L15.2 15.7L16.7 14.2C17.2 13.7 18 13.7 18.5 14.2L20 15.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const LocationRadarIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg {...base(size, className)}>
    <path
      d="M12 20.5C12 20.5 18 15.1 18 10.2C18 6.8 15.3 4 12 4C8.7 4 6 6.8 6 10.2C6 15.1 12 20.5 12 20.5Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="10" r="2.3" fill="currentColor" />
  </svg>
);

export const ToolsCraftIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg {...base(size, className)}>
    <path
      d="M14.7 5.2C13.6 4.7 12.2 4.9 11.3 5.8C10.4 6.7 10.2 8 10.7 9.1L5.2 14.6C4.4 15.4 4.4 16.7 5.2 17.5L6.5 18.8C7.3 19.6 8.6 19.6 9.4 18.8L14.9 13.3C16 13.8 17.3 13.6 18.2 12.7C19.1 11.8 19.3 10.4 18.8 9.3L16.3 11.8L12.2 7.7L14.7 5.2Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

export const CheckSealIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8.5 12.2L10.9 14.6L15.8 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const RejectNoteIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
    <path d="M9 9L15 15M15 9L9 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const ClockHourglassIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 7.5V12.2L15 14" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const EditPenIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <path
      d="M14.8 4.8L19.2 9.2L9.4 19H5V14.6L14.8 4.8Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M12.6 7L17 11.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const TrashBinIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <rect x="6" y="7" width="12" height="13" rx="3.5" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4.5 7H19.5M9.5 4.2H14.5M10 11V16M14 11V16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const EyeInspectIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <path
      d="M3 12C4.9 8.2 8.2 6.2 12 6.2C15.8 6.2 19.1 8.2 21 12C19.1 15.8 15.8 17.8 12 17.8C8.2 17.8 4.9 15.8 3 12Z"
      fill="currentColor"
      fillOpacity="0.15"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="2.6" fill="currentColor" />
  </svg>
);

export const LogoutDoorIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <path
      d="M14 4.5H7.5C5.8 4.5 4.5 5.8 4.5 7.5V16.5C4.5 18.2 5.8 19.5 7.5 19.5H14"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path d="M10.5 12H19.5M19.5 12L16.3 8.8M19.5 12L16.3 15.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowTrailIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <path d="M5 12H19M19 12L13.8 6.8M19 12L13.8 17.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronIcon: React.FC<IconProps & { direction?: 'left' | 'right' | 'down' }> = ({
  className = '',
  size = 16,
  direction = 'right',
}) => {
  const rotate =
    direction === 'left' ? 'rotate-180' : direction === 'down' ? 'rotate-90' : '';
  return (
    <svg {...base(size, `${rotate} ${className}`)}>
      <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const PlusNodeIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" />
    <path d="M12 7.5V16.5M7.5 12H16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const CloseCrossIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <path d="M7 7L17 17M17 7L7 17" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

export const LockShieldIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <rect x="5" y="10.5" width="14" height="9.5" rx="3.5" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8.5 10.5V7.8C8.5 5.9 10.1 4.3 12 4.3C13.9 4.3 15.5 5.9 15.5 7.8V10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const SparkNoteIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <path
      d="M12 3.5L14.2 9.8L20.5 12L14.2 14.2L12 20.5L9.8 14.2L3.5 12L9.8 9.8L12 3.5Z"
      fill="currentColor"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
  </svg>
);

export const GoogleMarkIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg {...base(size, className)}>
    <path
      d="M20.2 12.2C20.2 11.5 20.1 10.9 20 10.3H12V13.9H16.6C16.4 15 15.8 16 14.8 16.6V18.9H17.7C19.3 17.4 20.2 15.1 20.2 12.2Z"
      fill="#165B4A"
    />
    <path
      d="M12 20.5C14.3 20.5 16.2 19.7 17.7 18.9L14.8 16.6C14 17.1 13.1 17.4 12 17.4C9.8 17.4 7.9 15.9 7.3 13.9H4.3V16.3C5.8 18.9 8.7 20.5 12 20.5Z"
      fill="#15803D"
    />
    <path
      d="M7.3 13.9C7.1 13.3 7 12.7 7 12C7 11.3 7.1 10.7 7.3 10.1V7.7H4.3C3.6 9 3.2 10.5 3.2 12C3.2 13.5 3.6 15 4.3 16.3L7.3 13.9Z"
      fill="#D97706"
    />
    <path
      d="M12 6.6C13.3 6.6 14.4 7 15.3 7.9L17.8 5.4C16.2 4 14.3 3.5 12 3.5C8.7 3.5 5.8 5.1 4.3 7.7L7.3 10.1C7.9 8.1 9.8 6.6 12 6.6Z"
      fill="#C24E2B"
    />
  </svg>
);

export const CategoryEmblem: React.FC<{ slug: string; size?: number; className?: string }> = ({
  slug,
  size = 24,
  className = '',
}) => {
  switch (slug) {
    case 'plumbing':
      return (
        <svg {...base(size, className)}>
          <path d="M5 10H14C15.7 10 17 11.3 17 13V19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <rect x="4" y="7.5" width="4" height="5" rx="1.5" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="1.6" />
          <path d="M11 6V10M8.5 6H13.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M17 21C18.4 19.6 19.2 18.6 19.2 17.6C19.2 16.5 18.2 15.6 17 15.6C15.8 15.6 14.8 16.5 14.8 17.6C14.8 18.6 15.6 19.6 17 21Z" fill="currentColor" fillOpacity="0.28" />
        </svg>
      );
    case 'electrical':
      return (
        <svg {...base(size, className)}>
          <rect x="4" y="4" width="16" height="16" rx="5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.7" />
          <path d="M13 6.8L8.5 12.6H12L11 17.2L15.5 11.4H12L13 6.8Z" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 'deep-cleaning':
      return (
        <svg {...base(size, className)}>
          <path d="M12 4V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M6.5 13.5C6.5 11.6 8 10.5 12 10.5C16 10.5 17.5 11.6 17.5 13.5L18.5 19.5H5.5L6.5 13.5Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" />
          <circle cx="6.5" cy="7.5" r="1.1" fill="currentColor" />
        </svg>
      );
    case 'appliance-repair':
      return (
        <svg {...base(size, className)}>
          <rect x="4.5" y="3.5" width="15" height="17" rx="4" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="13.5" r="4" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" />
          <path d="M8 7H11M15 7H16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'carpentry':
      return (
        <svg {...base(size, className)}>
          <path d="M4.5 17.5L14.5 7.5L17.5 10.5L7.5 20.5H4.5V17.5Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M14 4.5L19.5 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'hvac-cooling':
      return (
        <svg {...base(size, className)}>
          <rect x="3.5" y="5.5" width="17" height="8.5" rx="3.5" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.8" />
          <path d="M7.5 10.5H16.5M8 17C8 18.2 7 19 6.5 19.5M12 17V20M16 17C16 18.2 17 19 17.5 19.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'painting':
      return (
        <svg {...base(size, className)}>
          <rect x="4" y="4.5" width="13" height="5.5" rx="2.5" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="1.8" />
          <path d="M17 7.2H19.2C19.8 7.2 20.2 7.7 20.2 8.2V10.8C20.2 11.4 19.8 11.8 19.2 11.8H11.5V14.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="9.5" y="14.5" width="4" height="6" rx="2" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case 'pest-control':
      return (
        <svg {...base(size, className)}>
          <path d="M12 3.5L18.5 6.2V11.8C18.5 15.8 15.7 19 12 20.5C8.3 19 5.5 15.8 5.5 11.8V6.2L12 3.5Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M9.5 14C9.5 11.2 11.5 9.2 14.5 9.2C14.5 12.2 12.5 14.2 9.5 14Z" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 'smart-home':
      return (
        <svg {...base(size, className)}>
          <path d="M4.5 11L12 4.8L19.5 11V18.2C19.5 19.3 18.6 20.2 17.5 20.2H6.5C5.4 20.2 4.5 19.3 4.5 18.2V11Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M9 14.2C10.6 12.6 13.4 12.6 15 14.2M10.7 16.2C11.4 15.5 12.6 15.5 13.3 16.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'salon-wellness':
    default:
      return (
        <svg {...base(size, className)}>
          <circle cx="12" cy="9.5" r="5" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 14.5V20M9 18H15" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
  }
};
