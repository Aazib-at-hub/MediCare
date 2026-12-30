import type { DosageFormId } from '../../types/pharmacy';
import { getDosageFormLabel } from '../../lib/dosageForm';

interface DosageFormVisualProps {
  form: DosageFormId;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  showTooltip?: boolean;
  className?: string;
}

function renderArtwork(form: DosageFormId) {
  switch (form) {
    case 'tablet-strip':
      return (
        <>
          <rect
            x="6.5"
            y="4.5"
            width="19"
            height="23"
            rx="3"
            fill="#d1fae5"
            fillOpacity="0.6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="12" cy="10" r="2.1" fill="#ffffff" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="20" cy="10" r="2.1" fill="#ffffff" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="12" cy="16" r="2.1" fill="#ffffff" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="20" cy="16" r="2.1" fill="#ffffff" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="12" cy="22" r="2.1" fill="#ffffff" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="20" cy="22" r="2.1" fill="#ffffff" stroke="currentColor" strokeWidth="1.4" />
        </>
      );

    case 'capsule-pack':
      return (
        <g transform="rotate(-38 16 16)">
          <rect
            x="11"
            y="5.5"
            width="10"
            height="21"
            rx="5"
            fill="#ffffff"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M11 16H21V10.5C21 7.73858 18.7614 5.5 16 5.5C13.2386 5.5 11 7.73858 11 10.5V16Z"
            fill="currentColor"
          />
          <line x1="11" y1="16" x2="21" y2="16" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M14 21.5V23"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      );

    case 'syrup-bottle':
      return (
        <>
          <rect x="12" y="4.5" width="8" height="4" rx="1.2" fill="currentColor" />
          <path
            d="M13 8.5H19L20.5 11.5C21.5 12.2 22 13.4 22 14.8V24.5C22 25.9 20.9 27 19.5 27H12.5C11.1 27 10 25.9 10 24.5V14.8C10 13.4 10.5 12.2 11.5 11.5L13 8.5Z"
            fill="#d1fae5"
            fillOpacity="0.65"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect x="12.5" y="15.5" width="7" height="7" rx="1" fill="#ffffff" stroke="currentColor" strokeWidth="1.1" />
          <line x1="16" y1="17.5" x2="16" y2="20.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="14.5" y1="19" x2="17.5" y2="19" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </>
      );

    case 'cream-tube':
      return (
        <>
          <path
            d="M9 5.5H23L20.5 21H11.5L9 5.5Z"
            fill="#d1fae5"
            fillOpacity="0.65"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line x1="9" y1="8.5" x2="23" y2="8.5" stroke="currentColor" strokeWidth="1.4" />
          <rect x="13" y="21" width="6" height="5.5" rx="1" fill="currentColor" />
          <line x1="13" y1="14.5" x2="19" y2="14.5" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.3" strokeLinecap="round" />
        </>
      );

    case 'nasal-spray':
      return (
        <>
          <path
            d="M14.5 5.5H17.5L18.5 10.5H13.5L14.5 5.5Z"
            fill="currentColor"
          />
          <path
            d="M10.5 10.5H21.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <rect
            x="11"
            y="13"
            width="10"
            height="14"
            rx="2.5"
            fill="#d1fae5"
            fillOpacity="0.65"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <line x1="16" y1="10.5" x2="16" y2="13" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="9.5" cy="6.5" r="0.9" fill="currentColor" opacity="0.55" />
          <circle cx="22.5" cy="6.5" r="0.9" fill="currentColor" opacity="0.55" />
          <circle cx="11.5" cy="4.5" r="0.7" fill="currentColor" opacity="0.35" />
          <circle cx="20.5" cy="4.5" r="0.7" fill="currentColor" opacity="0.35" />
          <line x1="13.5" y1="19.5" x2="18.5" y2="19.5" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.3" strokeLinecap="round" />
        </>
      );

    case 'sachet':
      return (
        <>
          <path
            d="M7.5 6H24.5V26H7.5V6Z"
            fill="#d1fae5"
            fillOpacity="0.6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 10.5H24.5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
          <path
            d="M16 14.5C16 14.5 13 18 13 20C13 21.6569 14.3431 23 16 23C17.6569 23 19 21.6569 19 20C19 18 16 14.5 16 14.5Z"
            fill="#ffffff"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </>
      );

    case 'balm-jar':
      return (
        <>
          <rect x="8.5" y="7" width="15" height="5" rx="2" fill="currentColor" />
          <rect
            x="7"
            y="12"
            width="18"
            height="13.5"
            rx="4"
            fill="#d1fae5"
            fillOpacity="0.65"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="10.5"
            y="16"
            width="11"
            height="5.5"
            rx="1.2"
            fill="#ffffff"
            stroke="currentColor"
            strokeWidth="1.15"
          />
          <line x1="13" y1="18.75" x2="19" y2="18.75" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.25" strokeLinecap="round" />
        </>
      );

    case 'antiseptic-bottle':
      return (
        <>
          <rect x="12.5" y="4.5" width="7" height="3.5" rx="1" fill="currentColor" />
          <path
            d="M12.5 8H19.5L22.5 12.5V24.5C22.5 25.9 21.4 27 20 27H12C10.6 27 9.5 25.9 9.5 24.5V12.5L12.5 8Z"
            fill="#d1fae5"
            fillOpacity="0.65"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M16 14L20 15.6V19C20 21.6 18.2 23.4 16 24.2C13.8 23.4 12 21.6 12 19V15.6L16 14Z"
            fill="#ffffff"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M16 17V20.5M14.25 18.75H17.75" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </>
      );

    case 'first-aid':
      return (
        <g transform="rotate(-35 16 16)">
          <rect
            x="4.5"
            y="10.5"
            width="23"
            height="11"
            rx="5"
            fill="#d1fae5"
            fillOpacity="0.7"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="12"
            y="10.5"
            width="8"
            height="11"
            rx="1"
            fill="#ffffff"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <circle cx="8.5" cy="14" r="0.8" fill="currentColor" opacity="0.5" />
          <circle cx="8.5" cy="18" r="0.8" fill="currentColor" opacity="0.5" />
          <circle cx="23.5" cy="14" r="0.8" fill="currentColor" opacity="0.5" />
          <circle cx="23.5" cy="18" r="0.8" fill="currentColor" opacity="0.5" />
          <path d="M16 14V18M14 16H18" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
        </g>
      );

    case 'medical-device':
      return (
        <>
          <rect
            x="7"
            y="5.5"
            width="18"
            height="21"
            rx="3.5"
            fill="#d1fae5"
            fillOpacity="0.65"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="10"
            y="8.8"
            width="12"
            height="8.2"
            rx="1.5"
            fill="#ffffff"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M11.5 13H13.3L14.5 10.8L16.3 15L17.6 12.2L18.6 13H20.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="21.8" r="2.2" fill="#ffffff" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="16" cy="21.8" r="0.7" fill="currentColor" />
        </>
      );
  }
}

export function DosageFormVisual({
  form,
  size = 'sm',
  active = false,
  showTooltip = true,
  className = '',
}: DosageFormVisualProps) {
  const label = getDosageFormLabel(form);

  const boxSize =
    size === 'lg'
      ? 'h-12 w-12 rounded-xl'
      : size === 'md'
      ? 'h-10.5 w-10.5 rounded-xl'
      : 'h-9 w-9 rounded-xl';

  const iconSize = size === 'lg' ? 28 : size === 'md' ? 25 : 22;

  return (
    <span
      title={showTooltip ? label : undefined}
      aria-label={label}
      className={`inline-flex shrink-0 items-center justify-center border text-emerald-brand transition-colors ${boxSize} ${
        active
          ? 'border-emerald-brand bg-mint-soft shadow-xs'
          : 'border-emerald-brand/15 bg-mint-soft/75'
      } ${className}`}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        {renderArtwork(form)}
      </svg>
    </span>
  );
}
