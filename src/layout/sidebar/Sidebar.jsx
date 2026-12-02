import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { FiSun, FiMoon, FiX } from "react-icons/fi";
import { LuPanelLeftClose, LuPanelLeftOpen } from "react-icons/lu";
import { logoutUser } from "../../apis/thunks/authThunks";
import { getUser } from "../../apis/apiClient";
import ProfileModal from "../../components/auth/ProfileModal";
import jvAiLogo from "../../assets/jv-ai-logo.png";

/**
 * Reusable NavItem Component with Collapsed Tooltip and Badge Support
 */
function SidebarNavItem({
  to,
  label,
  icon,
  badgeCount,
  badgeVariant = "default",
  end = false,
  isCollapsed = false,
  onNavigate,
}) {
  const showBadge =
    badgeCount !== undefined &&
    badgeCount !== null &&
    Number(badgeCount) > 0;
  const badgeClasses =
    badgeVariant === "info"
      ? "bg-[#235F8C] text-white"
      : "bg-[#9C6B12] text-white";

  return (
    <NavLink
      to={to}
      end={end}
      title={label}
      onClick={onNavigate}
      className={({ isActive }) =>
        `group relative flex items-center ${
          isCollapsed
            ? "justify-center w-full h-[33px] px-0"
            : "gap-2.5 px-2.5 py-1.5"
        } rounded-[6px] text-[0.84rem] font-medium transition-all select-none ${
          isActive
            ? isCollapsed
              ? "bg-[#26333F] text-white shadow-[inset_3px_0_0_#9C6B12]"
              : "bg-[#26333F] text-white shadow-[inset_3px_0_0_#9C6B12]"
            : "text-[#C9D2DD] hover:bg-[#26333F] hover:text-white"
        }`
      }
    >
      <div className="relative flex items-center justify-center shrink-0">
        <svg
          viewBox="0 0 24 24"
          className={`${
            isCollapsed ? "w-[18px] h-[18px]" : "w-4 h-4"
          } shrink-0 stroke-current fill-none transition-all`}
          strokeWidth={isCollapsed ? "1.9" : "1.7"}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {icon}
        </svg>

        {/* Collapsed Badge Pill overlaid on icon */}
        {isCollapsed && showBadge && (
          <span
            className={`hidden min-[901px]:flex absolute -top-1 -right-2 font-['IBM_Plex_Mono',monospace] text-[0.6rem] min-w-[14px] h-[14px] items-center justify-center rounded-full px-0.5 font-bold leading-none shadow-sm ${badgeClasses}`}
          >
            {badgeCount}
          </span>
        )}
      </div>

      {/* Expanded Label and Badge */}
      {!isCollapsed && (
        <>
          <span className="truncate">{label}</span>
          {showBadge && (
            <span
              className={`ml-auto font-['IBM_Plex_Mono',monospace] text-[0.7rem] min-w-[20px] h-[18px] inline-flex items-center justify-center rounded-full px-1.5 font-bold leading-none shrink-0 ${badgeClasses}`}
            >
              {badgeCount}
            </span>
          )}
        </>
      )}

      {/* Floating Hover Tooltip on Desktop when Collapsed */}
      {isCollapsed && (
        <span className="hidden min-[901px]:group-hover:flex absolute left-full ml-3 px-2.5 py-1.5 bg-[#15202C] text-white text-[0.8rem] font-medium rounded-[6px] shadow-[0_6px_20px_rgba(0,0,0,0.45)] border border-[#26333F] whitespace-nowrap z-50 items-center gap-2 pointer-events-none animate-in fade-in duration-150">
          <span>{label}</span>
          {badgeCount !== undefined && badgeCount !== null && badgeCount > 0 && (
            <span
              className={`font-['IBM_Plex_Mono',monospace] text-[0.65rem] rounded-full px-1.5 py-0.2 leading-tight ${badgeClasses}`}
            >
              {badgeCount}
            </span>
          )}
        </span>
      )}
    </NavLink>
  );
}

/**
 * Reusable NavGroup Component
 */
function SidebarNavGroup({ label, children, isCollapsed = false }) {
  return (
    <nav className={`flex flex-col ${isCollapsed ? "gap-[2px]" : "gap-[2.5px]"} shrink-0`} aria-label={label}>
      {label && !isCollapsed && (
        <div className="text-[#C9D2DD] opacity-70 px-2.5 pb-1 text-[0.68rem] uppercase tracking-[0.08em] font-semibold select-none">
          {label}
        </div>
      )}
      {label && isCollapsed && (
        <div className="hidden min-[901px]:block my-1 border-t border-[#26333F]/70 mx-1" />
      )}
      {children}
    </nav>
  );
}

/**
 * Brand Logo & App Identity with Arrow Collapse / Expand Button and 1-Click Theme Toggle
 */
function SidebarBrand({
  isCollapsed,
  onToggleCollapse,
  isDark = false,
  onToggleTheme = () => {},
  onCloseMobile = () => {},
}) {
  if (isCollapsed) {
    return (
      <div className="flex flex-col items-center gap-1.5 px-0 pt-0 pb-1.5 border-b border-[#26333F]/80 shrink-0 select-none">
        {/* Centered Brand Logo */}
        <div
          title="JobVault AI (Click to expand)"
          onClick={onToggleCollapse}
          className="w-[34px] h-[34px] rounded-full overflow-hidden ring-1 ring-[#E0A838]/40 shadow-sm cursor-pointer hover:opacity-90 transition-opacity shrink-0"
        >
          <img
            src={jvAiLogo}
            alt="JobVault AI"
            className="w-full h-full object-cover"
          />
        </div>

        {/* 1-Click Theme Toggle Button (React Icons) in Collapsed Mode */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="w-[32px] h-[24px] rounded-[5px] bg-[#1E2936] hover:bg-[#26333F] text-[#C9D2DD] hover:text-white border border-[#26333F] hover:border-[#3b4c5c] flex items-center justify-center transition-all cursor-pointer shadow-2xs"
        >
          {isDark ? (
            <FiSun className="w-3.5 h-3.5 text-[#E0A838]" />
          ) : (
            <FiMoon className="w-3.5 h-3.5 text-[#C9D2DD]" />
          )}
        </button>

        {/* Expand Sidebar Icon Button (React Icon) */}
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Expand sidebar"
          aria-label="Expand sidebar"
          className="w-[32px] h-[24px] rounded-[5px] bg-[#1E2936] hover:bg-[#26333F] text-[#C9D2DD] hover:text-white border border-[#26333F] hover:border-[#3b4c5c] flex items-center justify-center transition-all cursor-pointer shadow-2xs"
        >
          <LuPanelLeftOpen className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 px-1 pb-2 pt-0.5 border-b border-[#26333F]/80 shrink-0 select-none">
      <div className="flex items-center gap-2.5 min-w-0">
        <img
          src={jvAiLogo}
          alt="JobVault AI"
          className="w-[34px] h-[34px] rounded-full object-cover ring-1 ring-[#E0A838]/40 shrink-0 shadow-xs"
        />

        <div className="min-w-0">
          <b className="font-['Bricolage_Grotesque',sans-serif] font-bold text-[1rem] max-[620px]:text-[0.92rem] text-white tracking-[-0.01em] leading-tight block whitespace-nowrap truncate">
            JobVault AI
          </b>
          {/* <small className="text-[0.7rem] opacity-80 block text-[#C9D2DD] max-[900px]:hidden leading-tight mt-0.5 truncate">
            Screenshot → Excel
          </small> */}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {/* 1-Click Theme Toggle Button (React Icons) */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="w-7 h-7 rounded-[6px] text-[#C9D2DD] hover:text-white hover:bg-[#26333F] border border-[#26333F] hover:border-[#3b4c5c] flex items-center justify-center transition-all cursor-pointer"
        >
          {isDark ? (
            <FiSun className="w-3.5 h-3.5 text-[#E0A838]" />
          ) : (
            <FiMoon className="w-3.5 h-3.5 text-[#C9D2DD]" />
          )}
        </button>

        {/* Sidebar Collapse Icon Button (Desktop) */}
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Collapse sidebar"
          aria-label="Collapse sidebar"
          className="hidden min-[901px]:flex items-center justify-center w-7 h-7 rounded-[6px] text-[#C9D2DD] hover:text-white hover:bg-[#26333F] border border-[#26333F] hover:border-[#3b4c5c] transition-all cursor-pointer shrink-0"
        >
          <LuPanelLeftClose className="w-4 h-4" />
        </button>

        {/* Close Drawer Button (Mobile Only) */}
        <button
          type="button"
          onClick={onCloseMobile}
          title="Close menu"
          aria-label="Close navigation menu"
          className="flex min-[901px]:hidden items-center justify-center w-7 h-7 rounded-[6px] text-[#C9D2DD] hover:text-white hover:bg-[#26333F] border border-[#26333F] transition-all cursor-pointer shrink-0"
        >
          <FiX className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/**
 * Sidebar Footer Component with Profile Section and Interactive Popup (Popover)
 */
function SidebarFooter({
  aiReader = "demo mode",
  // processingCount = 0,
  isCollapsed = false,
  isDark = false,
  onToggleTheme = () => {},
}) {
  const dispatch = useDispatch();
  const reduxUser = useSelector((state) => state.auth?.user);
  const health = useSelector((state) => state.dashboard?.health);
  const storedUser = getUser();
  const hasIdentity = (u) => Boolean(u && (u.username || u.name || u.email));
  const currentUser =
    (hasIdentity(reduxUser) ? reduxUser : null) ||
    (hasIdentity(storedUser) ? storedUser : null) ||
    {};
  const currentEmail = currentUser.email || "admin@company.com";
  const derivedFullName = `${currentUser.first_name || ""} ${currentUser.last_name || ""}`.trim();
  const currentUsername =
    derivedFullName || currentUser.username || currentUser.name || "Admin User";
  const currentRole = currentUser.role || "ADMIN";
  const initialChar = (currentUsername || currentEmail || "A").charAt(0).toUpperCase();

  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const handleSignOut = async () => {
    try {
      await dispatch(logoutUser());
    } catch {
      // ignore
    }
    try {
      sessionStorage.removeItem("jv_token");
      sessionStorage.removeItem("jobvault_auth");
      localStorage.removeItem("jv_token");
      localStorage.removeItem("jobvault_auth");
      sessionStorage.setItem("jv_signed_out", "true");
    } catch {
      // ignore
    }
    setIsOpen(false);
    toast.info("Signed out successfully");
    navigate("/", { state: { fromSignOut: true }, replace: true });
  };

  return (
    <div className="mt-auto shrink-0 select-none">
      {/* 1. Centered Profile & Account Settings Modal */}
      <ProfileModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        currentUser={currentUser}
        currentUsername={currentUsername}
        currentEmail={currentEmail}
        currentRole={currentRole}
        initialChar={initialChar}
        health={health}
        aiReader={aiReader}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        onSignOut={handleSignOut}
      />

      {/* 2. Trigger UI: Bottom Profile Row or Collapsed Avatar Button */}
      {isCollapsed ? (
        <div className="pt-1.5 pb-0.5 border-t border-[#26333F] flex flex-col items-center gap-1.5">
          {/* Collapsed Profile Avatar Button */}
          <button
            type="button"
            onClick={handleToggle}
            title={`${currentUsername} · ${currentEmail} (Click for profile)`}
            className={`w-[34px] h-[34px] rounded-full bg-gradient-to-tr from-[#9C6B12] to-[#E0A838] text-white flex items-center justify-center font-bold text-[0.88rem] shadow-xs cursor-pointer transition-all relative ${
              isOpen ? "ring-2 ring-[#E0A838]" : "hover:ring-2 hover:ring-[#9C6B12]"
            }`}
          >
            {initialChar}
            <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-[#24734A] border-2 border-[#15202C]" />
          </button>
        </div>
      ) : (
        <div className="pt-2 border-t border-[#26333F] flex flex-col gap-1.5">
          {/* Expanded Profile Card Trigger Button */}
          <button
            type="button"
            onClick={handleToggle}
            className={`w-full flex items-center gap-2.5 p-1.5 rounded-[8px] transition-all text-left cursor-pointer border select-none ${
              isOpen
                ? "bg-[#26333F] border-[#3b4c5c] text-white"
                : "border-transparent text-[#C9D2DD] hover:bg-[#26333F] hover:text-white hover:border-[#334454]"
            }`}
          >
            {/* Avatar with Status Dot */}
            <div className="relative shrink-0">
              <div className="w-[32px] h-[32px] rounded-full bg-gradient-to-tr from-[#9C6B12] to-[#E0A838] text-white flex items-center justify-center font-bold text-[0.85rem] shadow-xs">
                {initialChar}
              </div>
              <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-[#24734A] border-2 border-[#15202C]" />
            </div>

            {/* Admin Name and Email */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 leading-tight">
                <span className="text-[0.82rem] font-semibold text-white truncate">
                  {currentUsername}
                </span>
                {/* <span className="text-[0.6rem] bg-[#9C6B12]/25 text-[#E0A838] border border-[#9C6B12]/40 rounded-full px-1.5 py-0.2 font-bold leading-none">
                  ADMIN
                </span> */}
              </div>
              <span className="text-[0.7rem] text-[#8C9BAE] truncate block mt-0.5 leading-tight">
                {currentEmail}
              </span>
            </div>

            {/* Chevron Arrow */}
            <svg
              viewBox="0 0 24 24"
              className={`w-4 h-4 text-[#8C9BAE] shrink-0 transition-transform duration-200 ${
                isOpen ? "rotate-180 text-white" : ""
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 15l-6-6-6 6" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Main Sidebar Component with Collapsible State
 */
export default function Sidebar({
  reviewCount: reviewCountProp,
  processingCount: processingCountProp,
  isCollapsed = false,
  onToggleCollapse = () => {},
  isDark = false,
  onToggleTheme = () => {},
  mobileOpen = false,
  onCloseMobile = () => {},
}) {
  const stats = useSelector((state) => state.dashboard?.stats);
  const reviewItems = useSelector((state) => state.jobs?.reviewItems);
  const reviewPaginationTotal = useSelector(
    (state) => state.jobs?.reviewPagination?.total
  );
  const reviewLoaded = useSelector((state) => state.jobs?.reviewLoaded);
  const reviewCount =
    reviewCountProp !== undefined
      ? reviewCountProp
      : reviewLoaded
      ? Number(reviewPaginationTotal ?? reviewItems?.length ?? 0)
      : Number(stats?.review ?? 0);
  const processingCount =
    processingCountProp !== undefined
      ? processingCountProp
      : Number(stats?.processing ?? 0) +
        Number(stats?.queue?.running ?? 0) +
        Number(stats?.queue?.queued ?? 0);
  const aiReaderLabel = stats?.provider || "OpenAI";
  const workspaceLinks = [
    {
      to: "/dashboard",
      label: "Dashboard",
      end: true,
      icon: (
        <>
          <rect x="3" y="3" width="7" height="9" />
          <rect x="14" y="3" width="7" height="5" />
          <rect x="14" y="12" width="7" height="9" />
          <rect x="3" y="16" width="7" height="5" />
        </>
      ),
    },
    {
      to: "/inbox",
      label: "Screenshots",
      badgeCount: processingCount,
      badgeVariant: "info",
      icon: (
        <>
          <path d="M4 13h4l2 3h4l2-3h4" />
          <path d="M5 5h14l1 8v6H4v-6z" />
        </>
      ),
    },
    {
      to: "/jobs",
      label: "Job sheet",
      icon: (
        <>
          <rect x="3" y="4" width="18" height="16" rx="1" />
          <path d="M3 10h18M9 4v16" />
        </>
      ),
    },
    {
      to: "/vaults",
      label: "Vaults",
      icon: (
        <>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="12" cy="12" r="3.5" />
          <path d="M12 8.5V7M15.5 12H17" />
        </>
      ),
    },
    {
      to: "/review",
      label: "Review queue",
      badgeCount: reviewCount,
      badgeVariant: "default",
      icon: (
        <>
          <path d="M12 3l9 16H3z" />
          <path d="M12 10v4M12 17h.01" />
        </>
      ),
    },
  ];

  const adminLinks = [
    {
      to: "/rules",
      label: "Vault rules",
      icon: (
        <>
          <path d="M4 6h10M4 12h16M4 18h7" />
          <circle cx="17" cy="6" r="2" />
          <circle cx="14" cy="18" r="2" />
        </>
      ),
    },
    {
      to: "/columns",
      label: "Sheet columns",
      icon: (
        <>
          <path d="M4 5h16v14H4zM4 9h16M10 9v10" />
        </>
      ),
    },
    {
      to: "/activity",
      label: "Activity log",
      icon: (
        <>
          <path d="M3 12h4l3-8 4 16 3-8h4" />
        </>
      ),
    },
  ];

  return (
    <aside
      className={`bg-[#15202C] text-[#C9D2DD] ${
        isCollapsed
          ? "p-[6px_8px] gap-1 overflow-y-auto"
          : "p-[14px_12px] gap-2.5 overflow-y-auto"
      } flex flex-col h-screen no-scrollbar select-none transition-all duration-300 ease-in-out fixed inset-y-0 left-0 z-50 w-[264px] max-w-[85vw] shadow-[4px_0_24px_rgba(0,0,0,0.45)] min-[901px]:sticky min-[901px]:top-0 min-[901px]:inset-auto min-[901px]:z-auto min-[901px]:w-auto min-[901px]:max-w-none min-[901px]:shadow-none min-[901px]:translate-x-0 min-[901px]:pointer-events-auto ${
        mobileOpen
          ? "translate-x-0"
          : "-translate-x-full pointer-events-none"
      }`}
      aria-label="Application Sidebar"
    >
      <SidebarBrand
        isCollapsed={isCollapsed}
        onToggleCollapse={onToggleCollapse}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        onCloseMobile={onCloseMobile}
      />

      <SidebarNavGroup label="Workspace" isCollapsed={isCollapsed}>
        {workspaceLinks.map((item) => (
          <SidebarNavItem
            key={item.to}
            to={item.to}
            label={item.label}
            icon={item.icon}
            end={item.end}
            badgeCount={item.badgeCount}
            badgeVariant={item.badgeVariant}
            isCollapsed={isCollapsed}
            onNavigate={onCloseMobile}
          />
        ))}
      </SidebarNavGroup>

      <SidebarNavGroup label="Admin" isCollapsed={isCollapsed}>
        {adminLinks.map((item) => (
          <SidebarNavItem
            key={item.to}
            to={item.to}
            label={item.label}
            icon={item.icon}
            badgeCount={item.badgeCount}
            badgeVariant={item.badgeVariant}
            isCollapsed={isCollapsed}
            onNavigate={onCloseMobile}
          />
        ))}
      </SidebarNavGroup>

      <SidebarFooter
        aiReader={aiReaderLabel}
        processingCount={processingCount}
        isCollapsed={isCollapsed}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
      />
    </aside>
  );
}

