const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function Svg({ size = 20, className = '', children, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      {...base}
      {...rest}
    >
      {children}
    </svg>
  );
}

export const GridIcon = (props) => (
  <Svg {...props}>
    <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
  </Svg>
);

export const BriefcaseIcon = (props) => (
  <Svg {...props}>
    <rect x="2.5" y="7" width="19" height="13" rx="2.5" />
    <path d="M8.5 7V5.5A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.5V7" />
    <path d="M2.5 12.5h19" />
  </Svg>
);

export const FileIcon = (props) => (
  <Svg {...props}>
    <path d="M14 3v4a1 1 0 0 0 1 1h4" />
    <path d="M19 8v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h6z" />
    <path d="M9 13h6M9 17h4" />
  </Svg>
);

export const UserIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
  </Svg>
);

export const UsersIcon = (props) => (
  <Svg {...props}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M2.8 19.5a6.2 6.2 0 0 1 12.4 0" />
    <path d="M16.5 5.2a3.2 3.2 0 0 1 0 5.9" />
    <path d="M18.2 14.2a6.2 6.2 0 0 1 3 5.3" />
  </Svg>
);

export const BuildingIcon = (props) => (
  <Svg {...props}>
    <path d="M3.5 21h17" />
    <path d="M5.5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
    <path d="M15.5 10H18a2 2 0 0 1 2 2v9" />
    <path d="M9 7.5h3M9 11.5h3M9 15.5h3" />
  </Svg>
);

export const PlusIcon = (props) => (
  <Svg {...props}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

export const BellIcon = (props) => (
  <Svg {...props}>
    <path d="M18 8.5a6 6 0 1 0-12 0c0 5-2 6.5-2 6.5h16s-2-1.5-2-6.5" />
    <path d="M10.3 19a2 2 0 0 0 3.4 0" />
  </Svg>
);

export const LogoutIcon = (props) => (
  <Svg {...props}>
    <path d="M14.5 16.5 19 12l-4.5-4.5" />
    <path d="M19 12H9" />
    <path d="M12 3.5H7A2.5 2.5 0 0 0 4.5 6v12A2.5 2.5 0 0 0 7 20.5h5" />
  </Svg>
);

export const MenuIcon = (props) => (
  <Svg {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
);

export const CloseIcon = (props) => (
  <Svg {...props}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

export const SearchIcon = (props) => (
  <Svg {...props}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </Svg>
);

export const ChevronDownIcon = (props) => (
  <Svg {...props}>
    <path d="m6 9.5 6 6 6-6" />
  </Svg>
);

export const ChevronRightIcon = (props) => (
  <Svg {...props}>
    <path d="m9.5 6 6 6-6 6" />
  </Svg>
);

export const ArrowLeftIcon = (props) => (
  <Svg {...props}>
    <path d="M19 12H5" />
    <path d="m11 6-6 6 6 6" />
  </Svg>
);

export const CheckIcon = (props) => (
  <Svg {...props}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
);

export const CheckCircleIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12.3 2.4 2.4 4.6-4.9" />
  </Svg>
);

export const XCircleIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="m9.3 9.3 5.4 5.4M14.7 9.3l-5.4 5.4" />
  </Svg>
);

export const ClockIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 1.8" />
  </Svg>
);

export const CalendarIcon = (props) => (
  <Svg {...props}>
    <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
    <path d="M3.5 10h17M8.5 3.5v3M15.5 3.5v3" />
  </Svg>
);

export const MapPinIcon = (props) => (
  <Svg {...props}>
    <path d="M12 21s7-5.2 7-10.5A7 7 0 0 0 5 10.5C5 15.8 12 21 12 21z" />
    <circle cx="12" cy="10.3" r="2.6" />
  </Svg>
);

export const RupeeIcon = (props) => (
  <Svg {...props}>
    <path d="M7 4h10M7 9h10" />
    <path d="M13.5 4c2.4 0 3.5 1.6 3.5 3.5S15.9 11 13.5 11H9l8 9" />
  </Svg>
);

export const TrendingUpIcon = (props) => (
  <Svg {...props}>
    <path d="m3.5 16.5 5.5-5.5 3.5 3.5 7-7.5" />
    <path d="M15 7h5.5v5.5" />
  </Svg>
);

export const AwardIcon = (props) => (
  <Svg {...props}>
    <circle cx="12" cy="9" r="5.5" />
    <path d="m8.5 13.8-1.3 6.7 4.8-2.6 4.8 2.6-1.3-6.7" />
  </Svg>
);

export const GraduationIcon = (props) => (
  <Svg {...props}>
    <path d="M2.5 9 12 4.5 21.5 9 12 13.5 2.5 9z" />
    <path d="M6.5 11v4.8c0 1.6 2.6 2.9 5.5 2.9s5.5-1.3 5.5-2.9V11" />
    <path d="M21.5 9v5" />
  </Svg>
);

export const ShieldIcon = (props) => (
  <Svg {...props}>
    <path d="M12 3.2 19 6v5.4c0 4.4-3 7.6-7 9.4-4-1.8-7-5-7-9.4V6l7-2.8z" />
    <path d="m9.3 12 1.9 1.9 3.6-3.8" />
  </Svg>
);

export const LinkIcon = (props) => (
  <Svg {...props}>
    <path d="M14 10.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" />
    <path d="M10 13.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1" />
  </Svg>
);

export const MailIcon = (props) => (
  <Svg {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7.5 7.1 4.7a2 2 0 0 0 2.2 0L20.5 7.5" />
  </Svg>
);

export const PhoneIcon = (props) => (
  <Svg {...props}>
    <path d="M6.5 3.5h2.2l1.4 3.6-1.8 1.3a11 11 0 0 0 5.3 5.3l1.3-1.8 3.6 1.4v2.2a2.5 2.5 0 0 1-2.7 2.5C9.9 17.4 6.6 14.1 4 7.2A2.5 2.5 0 0 1 6.5 3.5z" />
  </Svg>
);

export const FilterIcon = (props) => (
  <Svg {...props}>
    <path d="M3.5 6h17M6.5 12h11M10 18h4" />
  </Svg>
);

export const InboxIcon = (props) => (
  <Svg {...props}>
    <path d="M3.5 13.5h4l1.5 3h6l1.5-3h4" />
    <path d="M5.4 5.6 3.5 13.5v3A2.5 2.5 0 0 0 6 19h12a2.5 2.5 0 0 0 2.5-2.5v-3l-1.9-7.9A2.5 2.5 0 0 0 16.2 3.7H7.8a2.5 2.5 0 0 0-2.4 1.9z" />
  </Svg>
);

export const AlertIcon = (props) => (
  <Svg {...props}>
    <path d="M12 4.5 2.8 20h18.4L12 4.5z" />
    <path d="M12 10v4M12 17.2h.01" />
  </Svg>
);

export const SparkIcon = (props) => (
  <Svg {...props}>
    <path d="M12 3.5 13.7 9l5.5 1.7-5.5 1.7L12 18l-1.7-5.6L4.8 10.7 10.3 9 12 3.5z" />
  </Svg>
);

export const EyeIcon = (props) => (
  <Svg {...props}>
    <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="2.8" />
  </Svg>
);

export const LogoMark = ({ size = 36, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect width="40" height="40" rx="11" fill="url(#ch-logo)" />
    <path
      d="M12 25.5V17a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v8.5"
      stroke="white"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M12 21h16"
      stroke="white"
      strokeWidth="2.4"
      strokeLinecap="round"
      opacity="0.7"
    />
    <circle cx="20" cy="21" r="2.4" fill="white" />
    <defs>
      <linearGradient id="ch-logo" x1="0" y1="0" x2="40" y2="40">
        <stop stopColor="#635bff" />
        <stop offset="1" stopColor="#3730a3" />
      </linearGradient>
    </defs>
  </svg>
);