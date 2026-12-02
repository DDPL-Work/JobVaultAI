import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import {
  FiAtSign,
  FiCheck,
  FiChevronLeft,
  FiCopy,
  FiEye,
  FiEyeOff,
  FiKey,
  FiLock,
  FiLogOut,
  FiMail,
  FiMoon,
  FiSave,
  FiShield,
  FiSun,
  FiUser,
  FiX,
} from "react-icons/fi";
import {
  changeUserPassword,
  fetchCurrentUser,
  updateUserProfile,
} from "../../apis/thunks/authThunks";

function deriveNameParts(user) {
  const first = (user?.first_name || "").trim();
  const last = (user?.last_name || "").trim();
  if (first || last) return { firstName: first, lastName: last };
  const full = (user?.name || "").trim();
  if (!full) return { firstName: "", lastName: "" };
  const parts = full.split(/\s+/);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
}

/**
 * Right-side slide-over Profile & Account Settings drawer.
 * Slides smoothly from the right edge on click, integrating `PUT /api/auth/me/`
 * and `POST /api/auth/change-password/` inside JobVault AI's signature UI.
 */
export default function ProfileModal({
  isOpen,
  onClose,
  currentUser,
  currentUsername,
  currentEmail,
  currentRole,
  initialChar,
  health,
  aiReader,
  isDark,
  onToggleTheme,
  onSignOut,
}) {
  const dispatch = useDispatch();
  const [closing, setClosing] = useState(false);
  const [activeTab, setActiveTab] = useState("profile"); // "profile" | "password"

  // Edit Profile states (`PUT /api/auth/me/`)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Change Password states (`POST /api/auth/change-password/`)
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showOldPw, setShowOldPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Sync form state & fetch fresh profile from `/api/auth/me/` whenever drawer opens
  useEffect(() => {
    if (!isOpen) return;
    setClosing(false);
    setProfileError("");
    setPasswordError("");
    const parts = deriveNameParts(currentUser);
    setFirstName(parts.firstName);
    setLastName(parts.lastName);
    setUsername(currentUser?.username || currentUsername || "");
    setEmail(currentUser?.email || "");

    dispatch(fetchCurrentUser())
      .unwrap()
      .then((freshUser) => {
        if (freshUser && typeof freshUser === "object") {
          const freshParts = deriveNameParts(freshUser);
          setFirstName((prev) => freshParts.firstName || prev);
          setLastName((prev) => freshParts.lastName || prev);
          if (freshUser.username) setUsername(freshUser.username);
          if (freshUser.email) setEmail(freshUser.email);
        }
      })
      .catch(() => {
        // Keep cached values silently if offline
      });
  }, [isOpen, dispatch]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleRequestClose = useCallback(() => {
    if (closing || savingProfile || savingPassword) return;
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose?.();
    }, 260);
  }, [closing, savingProfile, savingPassword, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        handleRequestClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleRequestClose]);

  if ((!isOpen && !closing) || typeof document === "undefined") return null;

  const displayName =
    `${currentUser?.first_name || ""} ${currentUser?.last_name || ""}`.trim() ||
    currentUsername;

  const handleCopyEmail = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(currentEmail).then(() => {
        toast.success("Admin email copied to clipboard!");
      });
    } else {
      toast.info(currentEmail);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (savingProfile) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const msg = "Please enter a valid email address.";
      setProfileError(msg);
      toast.warning(msg);
      return;
    }

    setProfileError("");
    setSavingProfile(true);
    try {
      const res = await dispatch(
        updateUserProfile({
          username: username.trim() || currentUser?.username || currentUsername,
          first_name: firstName,
          last_name: lastName,
          email: cleanEmail,
        })
      ).unwrap();
      toast.success(res?.message || "Profile updated successfully!");
    } catch (err) {
      const msg =
        (typeof err === "string" ? err : err?.message) ||
        "Could not update profile.";
      setProfileError(msg);
      toast.error(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (savingPassword) return;

    if (!oldPassword) {
      const msg = "Please enter your current password.";
      setPasswordError(msg);
      toast.warning(msg);
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      const msg = "New password must be at least 8 characters long.";
      setPasswordError(msg);
      toast.warning(msg);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      const msg = "New password and confirmation do not match.";
      setPasswordError(msg);
      toast.warning(msg);
      return;
    }
    if (oldPassword === newPassword) {
      const msg = "New password must be different from current password.";
      setPasswordError(msg);
      toast.warning(msg);
      return;
    }

    setPasswordError("");
    setSavingPassword(true);
    try {
      const res = await dispatch(
        changeUserPassword({
          old_password: oldPassword,
          new_password: newPassword,
          confirm_new_password: confirmNewPassword,
        })
      ).unwrap();
      setOldPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setShowOldPw(false);
      setShowNewPw(false);
      setShowConfirmPw(false);
      toast.success(res?.message || "Password updated successfully!");
    } catch (err) {
      const msg =
        (typeof err === "string" ? err : err?.message) ||
        "Could not change password.";
      setPasswordError(msg);
      toast.error(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[9999] overflow-hidden select-none ${
        closing ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Dimmed Scrim */}
      <div
        onClick={handleRequestClose}
        className={`fixed inset-0 bg-[#0A0F14]/50 backdrop-blur-[2px] ${
          closing ? "drawer-backdrop-out" : "drawer-backdrop-in"
        }`}
      />

      {/* Right-Side Slide-Over Profile Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className={`fixed top-0 right-0 bottom-0 z-10 w-full max-w-[540px] sm:max-w-[560px] bg-white border-l border-[#DCE1E8] rounded-l-[0px] shadow-[-18px_0_48px_rgba(10,15,20,0.24)] flex flex-col overflow-hidden text-[#15202C] ${
          closing ? "drawer-panel-out" : "drawer-panel-in"
        }`}
      >
        {/* Drawer Top Bar (`< Edit Profile` + `X`) */}
        <div className="px-5 py-3.5 border-b border-[#DCE1E8] bg-white flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleRequestClose}
            className="inline-flex items-center gap-1.5 text-[#15202C] hover:text-[#9C6B12] transition-colors cursor-pointer"
          >
            <FiChevronLeft className="w-4 h-4 text-[#5A6777]" />
            <h2
              id="profile-drawer-title"
              className="font-['Bricolage_Grotesque',sans-serif] text-[1.05rem] font-bold m-0 leading-tight"
            >
              Edit Profile
            </h2>
          </button>

          <button
            type="button"
            onClick={handleRequestClose}
            aria-label="Close profile sidebar"
            title="Close"
            className="w-8 h-8 rounded-[5px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#5A6777] hover:text-[#15202C] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        {/* Olive-Gold Gradient Cover Banner + Overlapping Avatar */}
        <div className="shrink-0 bg-white">
          <div className="relative h-[84px] w-full bg-gradient-to-r from-[#5C430D] via-[#8F6512] to-[#D4972A] overflow-hidden">
            {/* Subtle glowing geometric accents matching reference cover banner */}
            <div className="absolute -right-4 -top-6 w-28 h-28 rounded-full bg-[#FDE68A]/20 blur-[2px]" />
            <div className="absolute right-12 top-3 w-16 h-24 rounded-t-full bg-gradient-to-b from-[#FDE68A]/30 to-transparent" />
            <div className="absolute right-28 top-6 w-14 h-20 rounded-t-full bg-gradient-to-b from-[#FDE68A]/18 to-transparent" />
          </div>

          <div className="px-5 pb-3.5 flex items-end justify-between gap-3 flex-wrap">
            <div className="flex items-end gap-3.5 min-w-0">
              <div className="-mt-9 relative z-10 w-[68px] h-[68px] rounded-[8px] border-[3.5px] border-white bg-gradient-to-tr from-[#9C6B12] to-[#E0A838] text-white flex items-center justify-center font-bold text-[1.55rem] shadow-md shrink-0">
                {initialChar}
              </div>

              <div className="pt-2 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <b className="font-['Bricolage_Grotesque',sans-serif] text-[1rem] font-bold text-[#15202C] leading-tight truncate">
                    {displayName}
                  </b>
                  <span className="text-[0.62rem] font-bold bg-[#FAF4E8] text-[#9C6B12] border border-[#E5D2A8] rounded-[3px] px-1.5 py-0.5 uppercase tracking-wide shrink-0">
                    {currentRole}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  title="Click to copy email"
                  className="mt-0.5 inline-flex items-center gap-1.5 text-[0.75rem] text-[#5A6777] hover:text-[#15202C] transition-colors cursor-pointer max-w-full"
                >
                  <span className="truncate">{currentEmail}</span>
                  <FiCopy className="w-3 h-3 shrink-0 opacity-75" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleTheme}
                title="Toggle Light / Dark Mode"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-[#DCE1E8] bg-[#FAFBFD] hover:bg-[#F1F3F6] text-[0.73rem] font-semibold text-[#15202C] transition-colors cursor-pointer shrink-0"
              >
                {isDark ? (
                  <>
                    <FiMoon className="w-3.5 h-3.5 text-[#9C6B12]" />
                    <span>Dark</span>
                  </>
                ) : (
                  <>
                    <FiSun className="w-3.5 h-3.5 text-[#9C6B12]" />
                    <span>Light</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onSignOut}
                title="Sign out"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#FDF2F2] hover:bg-[#FEE2E2] text-[#DC2626] font-semibold text-[0.73rem] transition-colors border border-[#FCA5A5]/70 hover:border-[#DC2626] cursor-pointer shrink-0"
              >
                <FiLogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 bg-white border-y border-[#DCE1E8] flex items-center gap-2 shrink-0">
          {[
            { id: "profile", label: "Profile & Account", Icon: FiUser },
            { id: "password", label: "Change Password", Icon: FiLock },
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-2.5 text-[0.8rem] font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap select-none ${
                  active
                    ? "border-[#9C6B12] text-[#9C6B12]"
                    : "border-transparent text-[#5A6777] hover:text-[#15202C]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Drawer Scrollable Body */}
        <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4">
          {/* TAB 1: Profile Update (`PUT /api/auth/me/`) */}
          {activeTab === "profile" && (
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="profile-first-name"
                      className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#5A6777] mb-1"
                    >
                      <FiUser className="w-3 h-3 text-[#9C6B12] shrink-0" />
                      <span>First Name</span>
                    </label>
                    <input
                      id="profile-first-name"
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Enter first name"
                      className="w-full h-[38px] border border-[#DCE1E8] bg-white rounded-[5px] px-3 text-[0.84rem] text-[#15202C] focus:outline-none focus:border-[#9C6B12] focus:ring-1 focus:ring-[#9C6B12]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-last-name"
                      className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#5A6777] mb-1"
                    >
                      <FiUser className="w-3 h-3 text-[#9C6B12] shrink-0" />
                      <span>Last Name</span>
                    </label>
                    <input
                      id="profile-last-name"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Enter last name"
                      className="w-full h-[38px] border border-[#DCE1E8] bg-white rounded-[5px] px-3 text-[0.84rem] text-[#15202C] focus:outline-none focus:border-[#9C6B12] focus:ring-1 focus:ring-[#9C6B12]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="profile-email"
                      className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#5A6777] mb-1"
                    >
                      <FiMail className="w-3 h-3 text-[#9C6B12] shrink-0" />
                      <span>
                        Email Address <span className="text-[#A8281F]">*</span>
                      </span>
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@company.com"
                      className="w-full h-[38px] border border-[#DCE1E8] bg-white rounded-[5px] px-3 text-[0.84rem] text-[#15202C] focus:outline-none focus:border-[#9C6B12] focus:ring-1 focus:ring-[#9C6B12]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-username"
                      className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#5A6777] mb-1"
                    >
                      <FiAtSign className="w-3 h-3 text-[#9C6B12] shrink-0" />
                      <span>
                        Username <span className="text-[#A8281F]">*</span>
                      </span>
                    </label>
                    <input
                      id="profile-username"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Username"
                      className="w-full h-[38px] border border-[#DCE1E8] bg-white rounded-[5px] px-3 text-[0.84rem] text-[#15202C] focus:outline-none focus:border-[#9C6B12] focus:ring-1 focus:ring-[#9C6B12]"
                    />
                  </div>
                </div>

                {profileError && (
                  <div className="text-[0.78rem] text-[#A8281F] bg-[#F8DEDB]/55 border border-[#F5B7B1] rounded-[5px] px-3 py-2">
                    {profileError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-0.5">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-[5px] bg-[#9C6B12] hover:brightness-105 text-white text-[0.82rem] font-semibold transition-all cursor-pointer shadow-xs disabled:opacity-70"
                  >
                    {savingProfile ? (
                      <span
                        aria-hidden="true"
                        className="w-3.5 h-3.5 rounded-full border-2 border-white/35 border-t-white animate-spin shrink-0"
                      />
                    ) : (
                      <FiSave className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{savingProfile ? "Saving..." : "Save Profile"}</span>
                  </button>
                </div>
              </form>
          )}

          {/* TAB 2: Change Password (`POST /api/auth/change-password/`) */}
          {activeTab === "password" && (
            <form onSubmit={handleChangePassword} className="flex flex-col gap-3.5">
              <div className="rounded-[5px] border border-[#E5D2A8] bg-[#FAF4E8]/70 px-3.5 py-2.5 text-[0.78rem] text-[#5A6777]">
                Update your account password securely. New password must be at least{" "}
                <strong className="text-[#15202C]">8 characters</strong> long.
              </div>

              <div>
                <label
                  htmlFor="old-password"
                  className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#5A6777] mb-1"
                >
                  <FiKey className="w-3 h-3 text-[#9C6B12] shrink-0" />
                  <span>
                    Current Password <span className="text-[#A8281F]">*</span>
                  </span>
                </label>
                <div className="relative">
                  <input
                    id="old-password"
                    type={showOldPw ? "text" : "password"}
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full h-[38px] border border-[#DCE1E8] bg-white rounded-[5px] px-3 pr-9 text-[0.84rem] text-[#15202C] focus:outline-none focus:border-[#9C6B12] focus:ring-1 focus:ring-[#9C6B12]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPw((p) => !p)}
                    aria-label={
                      showOldPw ? "Hide current password" : "Show current password"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C9BAE] hover:text-[#15202C] cursor-pointer p-1"
                  >
                    {showOldPw ? (
                      <FiEyeOff className="w-4 h-4" />
                    ) : (
                      <FiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#5A6777] mb-1"
                >
                  <FiLock className="w-3 h-3 text-[#9C6B12] shrink-0" />
                  <span>
                    New Password <span className="text-[#A8281F]">*</span>
                  </span>
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showNewPw ? "text" : "password"}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full h-[38px] border border-[#DCE1E8] bg-white rounded-[5px] px-3 pr-9 text-[0.84rem] text-[#15202C] focus:outline-none focus:border-[#9C6B12] focus:ring-1 focus:ring-[#9C6B12]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((p) => !p)}
                    aria-label={
                      showNewPw ? "Hide new password" : "Show new password"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C9BAE] hover:text-[#15202C] cursor-pointer p-1"
                  >
                    {showNewPw ? (
                      <FiEyeOff className="w-4 h-4" />
                    ) : (
                      <FiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#5A6777] mb-1"
                >
                  <FiShield className="w-3 h-3 text-[#9C6B12] shrink-0" />
                  <span>
                    Confirm New Password <span className="text-[#A8281F]">*</span>
                  </span>
                </label>
                <div className="relative">
                  <input
                    id="confirm-new-password"
                    type={showConfirmPw ? "text" : "password"}
                    required
                    minLength={8}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full h-[38px] border border-[#DCE1E8] bg-white rounded-[5px] px-3 pr-9 text-[0.84rem] text-[#15202C] focus:outline-none focus:border-[#9C6B12] focus:ring-1 focus:ring-[#9C6B12]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((p) => !p)}
                    aria-label={
                      showConfirmPw
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C9BAE] hover:text-[#15202C] cursor-pointer p-1"
                  >
                    {showConfirmPw ? (
                      <FiEyeOff className="w-4 h-4" />
                    ) : (
                      <FiEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {newPassword &&
                confirmNewPassword &&
                newPassword === confirmNewPassword && (
                  <div className="inline-flex items-center gap-1.5 text-[0.76rem] text-[#24734A] font-medium">
                    <FiCheck className="w-3.5 h-3.5" />
                    <span>Passwords match</span>
                  </div>
                )}

              {passwordError && (
                <div className="text-[0.78rem] text-[#A8281F] bg-[#F8DEDB]/55 border border-[#F5B7B1] rounded-[5px] px-3 py-2">
                  {passwordError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-[5px] bg-[#9C6B12] hover:brightness-105 text-white text-[0.82rem] font-semibold transition-all cursor-pointer shadow-xs disabled:opacity-70"
                >
                  {savingPassword ? (
                    <span
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-full border-2 border-white/35 border-t-white animate-spin shrink-0"
                    />
                  ) : (
                    <FiLock className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{savingPassword ? "Updating..." : "Update Password"}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-5 py-3 border-t border-[#DCE1E8] bg-[#FAFBFD] flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={handleRequestClose}
            className="px-3.5 py-1.5 rounded-[5px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#15202C] text-[0.8rem] font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </aside>
    </div>,
    document.body
  );
}
