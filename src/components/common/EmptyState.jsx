import { FiRefreshCw } from "react-icons/fi";

function ScreenshotsIllustration({ compact }) {
  return (
    <svg
      viewBox="0 0 190 120"
      className={`${compact ? "w-[96px]" : "w-[170px] sm:w-[190px]"} h-auto mx-auto select-none pointer-events-none`}
      aria-hidden="true"
    >
      {/* Back Stacked Card */}
      <rect
        x="38"
        y="12"
        width="126"
        height="82"
        rx="7"
        fill="#F8FAFC"
        stroke="#CBD5E1"
        strokeWidth="2"
        transform="rotate(3 101 53)"
      />
      {/* Main Screenshot Frame */}
      <rect
        x="24"
        y="16"
        width="134"
        height="86"
        rx="7"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="2.2"
      />
      {/* Frame Header */}
      <line x1="24" y1="31" x2="158" y2="31" stroke="#CBD5E1" strokeWidth="1.8" />
      <circle cx="34" cy="23.5" r="2.1" fill="#15202C" />
      <circle cx="42" cy="23.5" r="2.1" fill="#94A3B8" />
      <circle cx="50" cy="23.5" r="2.1" fill="#15202C" />

      {/* Placeholder Image Box */}
      <rect x="35" y="40" width="60" height="50" rx="5" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1.4" />
      <circle cx="50" cy="54" r="5" fill="#CBD5E1" />
      <path
        d="M40 82 L56 64 L68 75 L77 66 L90 82 Z"
        fill="#CBD5E1"
        stroke="#94A3B8"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Extracted Lines Placeholder */}
      <line x1="104" y1="47" x2="147" y2="47" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="104" y1="57" x2="138" y2="57" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="6 4" />
      <line x1="104" y1="67" x2="144" y2="67" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 4" />
      <line x1="104" y1="77" x2="132" y2="77" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="6 4" />

      {/* Gold Upload Accent Badge */}
      <g>
        <circle cx="152" cy="84" r="14" fill="#FFFFFF" />
        <circle cx="152" cy="84" r="11.5" fill="#9C6B12" />
        <path
          d="M152 89.5 V78.5 M147.5 83 L152 78.5 L156.5 83"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

function ReviewIllustration({ compact }) {
  return (
    <svg
      viewBox="0 0 190 120"
      className={`${compact ? "w-[96px]" : "w-[170px] sm:w-[190px]"} h-auto mx-auto select-none pointer-events-none`}
      aria-hidden="true"
    >
      {/* Document Card */}
      <rect
        x="30"
        y="12"
        width="130"
        height="94"
        rx="7"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="2.2"
      />
      {/* Top Header Strip */}
      <line x1="30" y1="28" x2="160" y2="28" stroke="#CBD5E1" strokeWidth="1.8" />
      <circle cx="40" cy="20" r="2.1" fill="#15202C" />
      <circle cx="48" cy="20" r="2.1" fill="#94A3B8" />
      <circle cx="56" cy="20" r="2.1" fill="#15202C" />

      {/* Checklist Rows */}
      <rect x="42" y="38" width="12" height="12" rx="3" fill="#F1F5F9" stroke="#15202C" strokeWidth="1.8" />
      <path d="M45 44 L47.2 46.2 L51 42" fill="none" stroke="#9C6B12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="62" y1="44" x2="128" y2="44" stroke="#64748B" strokeWidth="2.4" strokeLinecap="round" />

      <rect x="42" y="58" width="12" height="12" rx="3" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1.8" />
      <path d="M45 64 L47.2 66.2 L51 62" fill="none" stroke="#64748B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="62" y1="64" x2="116" y2="64" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="6 4" />

      <rect x="42" y="78" width="12" height="12" rx="3" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.8" />
      <line x1="62" y1="84" x2="104" y2="84" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 4" />

      {/* Floating Check Badge */}
      <circle cx="144" cy="84" r="19" fill="#0F172A" opacity="0.06" />
      <circle cx="142" cy="81" r="16" fill="#FFFFFF" stroke="#15202C" strokeWidth="2.6" />
      <circle cx="142" cy="81" r="11" fill="#9C6B12" />
      <path
        d="M137 81.2 L140.5 84.7 L147.2 77.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DashboardJobsIllustration({ compact }) {
  return (
    <svg
      viewBox="0 0 190 120"
      className={`${compact ? "w-[96px]" : "w-[170px] sm:w-[190px]"} h-auto mx-auto select-none pointer-events-none`}
      aria-hidden="true"
    >
      {/* Spreadsheet / Table Card */}
      <rect
        x="24"
        y="12"
        width="142"
        height="90"
        rx="7"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="2.2"
      />
      {/* Header Bar */}
      <line x1="24" y1="28" x2="166" y2="28" stroke="#CBD5E1" strokeWidth="1.8" />
      <circle cx="34" cy="20" r="2.2" fill="#15202C" />
      <circle cx="42" cy="20" r="2.2" fill="#94A3B8" />
      <circle cx="50" cy="20" r="2.2" fill="#15202C" />

      {/* Empty Table Rows */}
      <rect x="34" y="37" width="122" height="10" rx="2.5" fill="#F1F5F9" />
      <line x1="40" y1="42" x2="98" y2="42" stroke="#64748B" strokeWidth="2.3" strokeLinecap="round" />
      <line x1="108" y1="42" x2="132" y2="42" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="140" y1="42" x2="150" y2="42" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />

      <line x1="40" y1="56" x2="88" y2="56" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="6 4" />
      <line x1="98" y1="56" x2="146" y2="56" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="7 5" />

      <rect x="34" y="66" width="122" height="10" rx="2.5" fill="#F1F5F9" />
      <line x1="40" y1="71" x2="82" y2="71" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 4" />
      <line x1="92" y1="71" x2="136" y2="71" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="6 4" />

      <line x1="40" y1="85" x2="112" y2="85" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 5" />

      {/* Gold Status / Plus Dot */}
      <circle cx="151" cy="24" r="10.5" fill="#9C6B12" stroke="#FFFFFF" strokeWidth="2.2" />
      <path
        d="M151 19.8 V28.2 M146.8 24 H155.2"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function VaultIllustration({ compact }) {
  return (
    <svg
      viewBox="0 0 160 100"
      className={`${compact ? "w-[88px]" : "w-[155px]"} h-auto mx-auto select-none pointer-events-none`}
      aria-hidden="true"
    >
      {/* Folder Back Tab */}
      <path
        d="M28 24 Q28 18 34 18 H62 L70 27 H126 Q132 27 132 33 V78 Q132 84 126 84 H34 Q28 84 28 78 Z"
        fill="#F1F5F9"
        stroke="#CBD5E1"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Inner Sheet Peeking Out */}
      <rect
        x="42"
        y="30"
        width="76"
        height="34"
        rx="4"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="1.8"
      />
      <line x1="52" y1="40" x2="96" y2="40" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 4" />
      <line x1="52" y1="49" x2="84" y2="49" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="4 4" />
      {/* Folder Front Flap */}
      <path
        d="M24 44 Q24 38 30 38 H130 Q136 38 136 44 L131 80 Q130 85 125 85 H35 Q30 85 29 80 Z"
        fill="#FFFFFF"
        stroke="#15202C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Subtle Horizontal Line */}
      <line x1="56" y1="62" x2="104" y2="62" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="6 4" />
      {/* Gold Accent Dot */}
      <circle cx="122" cy="40" r="8" fill="#9C6B12" stroke="#FFFFFF" strokeWidth="2.2" />
    </svg>
  );
}

function ActivityIllustration({ compact }) {
  return (
    <svg
      viewBox="0 0 190 120"
      className={`${compact ? "w-[96px]" : "w-[170px] sm:w-[190px]"} h-auto mx-auto select-none pointer-events-none`}
      aria-hidden="true"
    >
      <rect
        x="26"
        y="12"
        width="138"
        height="92"
        rx="7"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="2.2"
      />
      <line x1="26" y1="28" x2="164" y2="28" stroke="#CBD5E1" strokeWidth="1.8" />
      <circle cx="36" cy="20" r="2.1" fill="#15202C" />
      <circle cx="44" cy="20" r="2.1" fill="#94A3B8" />
      <circle cx="52" cy="20" r="2.1" fill="#15202C" />

      {/* Timeline Axis */}
      <line x1="48" y1="40" x2="48" y2="88" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 4" />
      <circle cx="48" cy="44" r="4" fill="#9C6B12" />
      <circle cx="48" cy="64" r="3.6" fill="#15202C" />
      <circle cx="48" cy="84" r="3.6" fill="#94A3B8" />

      {/* Activity Lines */}
      <line x1="62" y1="44" x2="138" y2="44" stroke="#64748B" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="62" y1="64" x2="122" y2="64" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="6 4" />
      <line x1="62" y1="84" x2="110" y2="84" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 4" />

      {/* Clock Badge */}
      <circle cx="144" cy="82" r="14" fill="#FFFFFF" stroke="#15202C" strokeWidth="2.4" />
      <path d="M144 75 V82 L149 85" fill="none" stroke="#9C6B12" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ILLUSTRATIONS = {
  screenshots: ScreenshotsIllustration,
  review: ReviewIllustration,
  dashboard: DashboardJobsIllustration,
  vault: VaultIllustration,
  activity: ActivityIllustration,
};

export default function EmptyState({
  variant = "dashboard",
  title,
  subtitle,
  actionLabel = "Refresh list",
  onAction,
  actionLoading = false,
  compact = false,
  className = "",
}) {
  const Illustration = ILLUSTRATIONS[variant] || DashboardJobsIllustration;

  return (
    <div
      className={`text-center flex flex-col items-center justify-center text-[#5A6777] ${
        compact ? "py-4 px-2 gap-1.5" : "py-8 px-4 gap-2"
      } ${className}`}
    >
      <Illustration compact={compact} />

      <div className="flex flex-col items-center gap-0.5">
        <b
          className={`text-[#15202C] font-semibold ${
            compact ? "text-[0.84rem]" : "text-[0.98rem]"
          }`}
        >
          {title}
        </b>
        {subtitle && (
          <span
            className={`max-w-md ${
              compact ? "text-[0.76rem]" : "text-[0.82rem]"
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>

      {onAction && (
        <button
          type="button"
          disabled={actionLoading}
          onClick={onAction}
          className="mt-1 inline-flex items-center gap-2 border border-[#9C6B12] bg-[#9C6B12] hover:brightness-105 text-white rounded-[6px] px-4 py-1.5 text-[0.82rem] font-semibold transition-all cursor-pointer shadow-xs disabled:opacity-60"
        >
          <FiRefreshCw
            className={`w-3.5 h-3.5 ${actionLoading ? "animate-spin" : ""}`}
          />
          <span>{actionLoading ? "Refreshing..." : actionLabel}</span>
        </button>
      )}
    </div>
  );
}
