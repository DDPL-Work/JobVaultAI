import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  FiUpload,
  FiDownload,
  FiX,
  FiMaximize2,
  FiMinimize2,
  FiAlertTriangle,
  FiRefreshCw,
} from "react-icons/fi";
import { LuSparkles, LuWandSparkles } from "react-icons/lu";
import { SOURCE_COLORS, getJobVaults } from "./jobsData";
import SafeImage from "../common/SafeImage";
import ConfidenceMeter from "../common/ConfidenceMeter";
import ScreenshotLightbox from "../screenshots/ScreenshotLightbox";
import AiSocialPosterCard from "./AiSocialPosterCard";
import {
  downloadAiPosterPng,
  renderAiPosterWithLogoDataUrl,
} from "./staticPosterRenderer";
import SocialPostGeneratingLoader from "./SocialPostGeneratingLoader";
import { generateJobContent } from "../../apis/thunks/jobsThunks";

const SOCIAL_LOGO_STORAGE_KEY = "jv_social_custom_logo";

const EMPTY_SOCIAL_POSTS = {
  linkedin: "",
  instagram: "",
  hashtags: {
    linkedin: [],
    instagram: [],
  },
};

function normalizeHashtags(hashtags) {
  const ensureHash = (t) => {
    const clean = String(t || "").trim();
    if (!clean) return "";
    return clean.startsWith("#") ? clean : `#${clean}`;
  };

  if (Array.isArray(hashtags)) {
    const list = hashtags.map(ensureHash).filter(Boolean);
    return { linkedin: list, instagram: list };
  }
  if (hashtags && typeof hashtags === "object") {
    return {
      linkedin: Array.isArray(hashtags.linkedin)
        ? hashtags.linkedin.map(ensureHash).filter(Boolean)
        : [],
      instagram: Array.isArray(hashtags.instagram)
        ? hashtags.instagram.map(ensureHash).filter(Boolean)
        : [],
    };
  }
  return { linkedin: [], instagram: [] };
}

export default function JobDetailDrawer({
  job,
  onClose,
  onZoomImage,
  onStatusChange,
  onOpenJobId,
  onJobUpdate,
}) {
  const dispatch = useDispatch();
  const { vaults: liveVaults } = useSelector((state) => state.vaults || {});

  const [mountedJob, setMountedJob] = useState(job);
  const [isClosing, setIsClosing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formFields, setFormFields] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // AI Social Media Generator states
  const [socialModalOpen, setSocialModalOpen] = useState(false);
  const [socialModalClosing, setSocialModalClosing] = useState(false);
  const [socialModalFullscreen, setSocialModalFullscreen] = useState(false);
  const [hasLoadedLiveSocial, setHasLoadedLiveSocial] = useState(false);
  const [socialPlatform, setSocialPlatform] = useState("linkedin"); // "linkedin" | "instagram"
  const [socialPosts, setSocialPosts] = useState(EMPTY_SOCIAL_POSTS);
  const [socialError, setSocialError] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [customPosterNote, setCustomPosterNote] = useState("");
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [copiedPlatform, setCopiedPlatform] = useState(null);
  const [templatePreviewUrl, setTemplatePreviewUrl] = useState("");
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [templateLogo, setTemplateLogo] = useState(() => {
    try {
      return localStorage.getItem(SOCIAL_LOGO_STORAGE_KEY) || "";
    } catch {
      return "";
    }
  });
  const logoInputRef = useRef(null);

  const vaultOptions = useMemo(() => {
    const activeNames = Array.isArray(liveVaults)
      ? liveVaults.filter((v) => v.is_active !== false).map((v) => v.name)
      : [];
    const base = [...activeNames];
    const currentVault = formFields.vault ?? mountedJob?.vault;
    if (currentVault && !base.includes(currentVault)) {
      return [...base, currentVault];
    }
    return Array.from(new Set(base));
  }, [liveVaults, formFields.vault, mountedJob?.vault]);

  // Smooth exit handler
  const handleClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setMountedJob(null);
      onClose?.();
    }, 260);
  }, [isClosing, onClose]);

  const handleCloseSocialModal = useCallback(() => {
    if (!socialModalOpen || socialModalClosing) return;
    setTemplatePreviewUrl("");
    setSocialModalClosing(true);
    setTimeout(() => {
      setSocialModalOpen(false);
      setSocialModalClosing(false);
      setSocialModalFullscreen(false);
    }, 130);
  }, [socialModalOpen, socialModalClosing]);

  // Synchronize incoming job prop with internal mounting, closing, and social states
  useEffect(() => {
    if (job) {
      setMountedJob(job);
      setIsClosing(false);
      setIsEditing(false);
      setFormFields({ ...job });
      setSocialModalOpen(false);
      setTemplatePreviewUrl("");
      setSocialModalClosing(false);
      setSocialModalFullscreen(false);
      setHasLoadedLiveSocial(false);
      setSocialPosts(EMPTY_SOCIAL_POSTS);
      setSocialError("");
      setCustomPrompt("");
      setCustomPosterNote("");
      setCopiedPlatform(null);
    } else if (mountedJob && !isClosing) {
      setIsClosing(true);
      const timer = setTimeout(() => {
        setMountedJob(null);
        setIsClosing(false);
      }, 260);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job]);

  // Handle escape key (closes Template Preview -> Social Post modal -> drawer)
  useEffect(() => {
    if (!mountedJob) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (templatePreviewUrl) {
          setTemplatePreviewUrl("");
          return;
        }
        if (socialModalOpen) {
          handleCloseSocialModal();
          return;
        }
        handleClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    mountedJob,
    templatePreviewUrl,
    socialModalOpen,
    handleCloseSocialModal,
    handleClose,
  ]);

  const handleStatus = async (newStatus) => {
    if (!mountedJob || isSubmitting) return;
    const prevStatus = mountedJob.status;
    setMountedJob((prev) => (prev ? { ...prev, status: newStatus } : prev));
    setIsSubmitting(true);
    try {
      await onStatusChange?.(mountedJob.id, newStatus);
    } catch {
      setMountedJob((prev) => (prev ? { ...prev, status: prevStatus } : prev));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!mountedJob || isSubmitting) return;
    const updated = {
      ...mountedJob,
      ...formFields,
    };
    setIsSubmitting(true);
    try {
      const savedResult = await onJobUpdate?.(updated);
      const nextJob = savedResult && savedResult.id ? savedResult : updated;
      setMountedJob(nextJob);
      setIsEditing(false);
      // Reset cached AI social copy so modal fetches fresh content for updated job fields
      setHasLoadedLiveSocial(false);
      setSocialPosts(EMPTY_SOCIAL_POSTS);
      setSocialError("");
    } catch {
      // keep editing open on API error
    } finally {
      setIsSubmitting(false);
    }
  };

  // Upload / Replace / Remove Brand Logo for Social Post Template
  const handleTriggerLogoUpload = () => {
    logoInputRef.current?.click();
  };

  const handleLogoFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG, JPG, WEBP, SVG)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.warning("Logo image must be under 5 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      setTemplateLogo(dataUrl);
      try {
        localStorage.setItem(SOCIAL_LOGO_STORAGE_KEY, dataUrl);
      } catch {
        // ignore storage quota errors
      }
      toast.success("Logo added to post template");
    };
    reader.onerror = () => {
      toast.error("Could not read the selected logo file");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setTemplateLogo("");
    try {
      localStorage.removeItem(SOCIAL_LOGO_STORAGE_KEY);
    } catch {
      // ignore
    }
    toast.info("Template logo removed");
  };

  const handleDownloadTemplate = async () => {
    const targetJob = mountedJob || job;
    if (!targetJob) return;
    setIsDownloadingTemplate(true);
    try {
      const currentPostText =
        socialPlatform === "linkedin"
          ? socialPosts.linkedin
          : socialPosts.instagram;
      const ok = await downloadAiPosterPng({
        job: targetJob,
        platform: socialPlatform,
        postText: currentPostText,
        customSummary: customPosterNote,
        logoUrl: templateLogo,
        fileSlug: targetJob?.code || targetJob?.title,
      });
      if (ok) {
        toast.success("Poster PNG downloaded!");
      }
    } catch {
      toast.error("Could not download poster image");
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handleOpenTemplatePreview = async () => {
    const targetJob = mountedJob || job;
    if (!targetJob) return;
    try {
      const currentPostText =
        socialPlatform === "linkedin"
          ? socialPosts.linkedin
          : socialPosts.instagram;
      const url = await renderAiPosterWithLogoDataUrl({
        job: targetJob,
        platform: socialPlatform,
        postText: currentPostText,
        customSummary: customPosterNote,
        logoUrl: templateLogo,
      });
      setTemplatePreviewUrl(url);
    } catch {
      toast.error("Could not open poster preview");
    }
  };

  // 1-Click Copy Social Post with clipboard & toast
  const handleCopySocialPost = (platform) => {
    const textToCopy =
      platform === "linkedin" ? socialPosts.linkedin : socialPosts.instagram;
    if (!textToCopy) return;

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        setCopiedPlatform(platform);
        toast.success(
          platform === "linkedin"
            ? "LinkedIn post copied to clipboard!"
            : "Instagram & Facebook caption copied to clipboard!"
        );
        setTimeout(() => setCopiedPlatform(null), 2500);
      });
    } else {
      toast.info("Post ready to copy");
    }
  };

  // Regenerate Social Media Content strictly via POST /api/jobs/<pk>/generate-content/
  // No local fallback copy is generated when the AI backend returns an error.
  const handleRegenerateSocial = async ({ silentToast = false } = {}) => {
    const targetJob = mountedJob || job;
    if (!targetJob) return;
    setIsRegenerating(true);
    setSocialError("");

    try {
      const { data } = await dispatch(
        generateJobContent({
          jobId: targetJob.id,
          platform: "all",
          seed: Date.now(),
        })
      ).unwrap();

      const content = data?.content || {};
      const linkedinText = content.linkedin || content.post || "";
      const instagramText = content.instagram || content.caption || "";

      if (linkedinText || instagramText) {
        setSocialPosts({
          linkedin: linkedinText,
          instagram: instagramText,
          hashtags: normalizeHashtags(content.hashtags),
        });
        setSocialError("");
        setHasLoadedLiveSocial(true);
        if (!silentToast) {
          toast.success("Social posts regenerated!");
        }
        setIsRegenerating(false);
        return;
      }

      const inlineServerError =
        data?.error?.message ||
        (typeof data?.error === "string" ? data.error : "") ||
        data?.detail ||
        data?.message ||
        "AI backend returned empty social content.";
      throw new Error(inlineServerError);
    } catch (err) {
      const backendError =
        (typeof err === "string" && err.trim()) ||
        err?.message ||
        "Failed to generate social content from AI backend.";
      setSocialPosts(EMPTY_SOCIAL_POSTS);
      setSocialError(backendError);
      setHasLoadedLiveSocial(false);
      setIsRegenerating(false);
      toast.error(backendError);
    }
  };

  // Apply custom poster callout / summary text to the static poster without altering post copy
  const handleEditPosterWithPrompt = () => {
    const trimmedPrompt = customPrompt.trim();
    if (isRegenerating) return;
    if (!trimmedPrompt) {
      toast.warning("Please enter custom text to update the poster summary");
      return;
    }
    setCustomPosterNote(trimmedPrompt);
    toast.success("Poster content updated!");
  };

  const handleResetPosterNote = () => {
    setCustomPosterNote("");
    setCustomPrompt("");
    toast.info("Poster reverted to generated content");
  };

  const handleOpenSocialModal = () => {
    setSocialModalOpen(true);
    if (!hasLoadedLiveSocial && !isRegenerating) {
      handleRegenerateSocial({ silentToast: true });
    }
  };

  if (!mountedJob && !job) return null;

  const activeJob = mountedJob || job;

  const getStatusPill = (status) => {
    switch (status) {
      case "synced":
        return {
          label: "In sheet",
          bg: "bg-[#DCF0E3]",
          text: "text-[#24734A]",
          dot: "bg-[#24734A]",
        };
      case "review":
        return {
          label: "Needs review",
          bg: "bg-[#FBEBCF]",
          text: "text-[#9A5B00]",
          dot: "bg-[#9A5B00]",
        };
      case "duplicate":
        return {
          label: "Duplicate",
          bg: "bg-[#EDF1F5]",
          text: "text-[#4F5B69]",
          dot: "bg-[#5A6777]",
        };
      case "rejected":
        return {
          label: "Rejected",
          bg: "bg-[#F8DEDB]",
          text: "text-[#A8281F]",
          dot: "bg-[#A8281F]",
        };
      default:
        return {
          label: status,
          bg: "bg-[#F6F7F9]",
          text: "text-[#5A6777]",
          dot: "bg-[#5A6777]",
        };
    }
  };

  const pill = getStatusPill(activeJob.status);
  const sourceColor =
    SOURCE_COLORS[activeJob.source_app] ||
    SOURCE_COLORS[activeJob.source] ||
    SOURCE_COLORS.Other;

  // 11 fields strictly matching the reference order in dashboard.html
  const fieldDefs = [
    { key: "title", label: "Job title" },
    { key: "sector", label: "Sector" },
    { key: "company", label: "Company" },
    { key: "location", label: "Location" },
    { key: "country", label: "Country" },
    { key: "experience", label: "Experience" },
    { key: "salary", label: "Salary / CTC" },
    { key: "qualification", label: "Qualification" },
    { key: "other_details", label: "Other details" },
    { key: "work_mode", label: "Work mode" },
    { key: "apply_contact", label: "Apply / contact" },
  ];

  const formatReceived = (dateStr) => {
    if (!dateStr) return "16 Nov, 06:15 am";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 select-none overflow-hidden ${
        isClosing ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Self-contained Keyframe Animations to guarantee zero delay & butter smoothness */}
      <style>{`
        @keyframes jvDrawerSlideIn {
          0% { transform: translate3d(100%, 0, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        @keyframes jvDrawerSlideOut {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(100%, 0, 0); }
        }
        @keyframes jvScrimFadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes jvScrimFadeOut {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes jvModalPopIn {
          0% {
            opacity: 0;
            transform: translate3d(0, 6px, 0) scale(0.97);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }
        @keyframes jvModalPopOut {
          0% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate3d(0, 4px, 0) scale(0.97);
          }
        }
        .jv-modal-in {
          animation: jvModalPopIn 150ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform, opacity;
        }
        .jv-modal-out {
          animation: jvModalPopOut 130ms cubic-bezier(0.4, 0, 1, 1) forwards;
          will-change: transform, opacity;
        }
        .jv-modal-scrim-in {
          animation: jvScrimFadeIn 150ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .jv-modal-scrim-out {
          animation: jvScrimFadeOut 130ms ease-out forwards;
        }
        .jv-scrim-in {
          animation: jvScrimFadeIn 300ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .jv-scrim-out {
          animation: jvScrimFadeOut 250ms ease-in forwards;
        }
        .jv-panel-in {
          animation: jvDrawerSlideIn 320ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform;
        }
        .jv-panel-out {
          animation: jvDrawerSlideOut 260ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
          will-change: transform;
        }
      `}</style>

      {/* Backdrop Scrim with GPU animated fade */}
      <div
        className={`fixed inset-0 bg-[#0A0F14]/50 backdrop-blur-[2px] ${
          isClosing ? "jv-scrim-out" : "jv-scrim-in"
        }`}
        onClick={handleClose}
      />

      {/* Slide-over Drawer with GPU animated slide */}
      <aside
        className={`fixed top-0 right-0 bottom-0 w-full max-w-[820px] bg-white z-50 flex flex-col shadow-[-4px_0_24px_rgba(21,32,44,0.18)] border-l border-[#DCE1E8] ${
          isClosing ? "jv-panel-out" : "jv-panel-in"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={activeJob.code}
      >
        {/* Drawer Header */}
        <div className="flex justify-between items-start gap-3 p-4 px-6 border-b border-[#DCE1E8] shrink-0 bg-white">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-['IBM_Plex_Mono',monospace] text-[0.8rem] text-[#5A6777]">
                {activeJob.code}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-[0.72rem] font-semibold rounded-[20px] px-2.5 py-0.5 ${pill.bg} ${pill.text}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${pill.dot}`} />
                {pill.label}
              </span>
              {/* AI Confidence Meter */}
              <ConfidenceMeter
                confidence={activeJob.confidence}
                animKey={activeJob.id}
                textClassName="text-[#5A6777]"
                titlePrefix="AI confidence"
              />
            </div>
            <h2 className="font-['Bricolage_Grotesque',sans-serif] text-[1.3rem] font-bold text-[#15202C] mt-1.5 leading-snug">
              {activeJob.title || "Untitled"}
            </h2>
            <span className="text-[#5A6777] text-[0.86rem]">
              {activeJob.company || "Company unclear"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#15202C] text-[0.82rem] font-semibold px-3 py-1.5 rounded-[6px] transition-colors cursor-pointer select-none"
          >
            Close
          </button>
        </div>

        {/* Drawer Body: 2-Column Split */}
        <div className="overflow-y-auto p-6 grid grid-cols-[270px_minmax(0,1fr)] max-[750px]:grid-cols-1 gap-6 items-start flex-1">
          {/* Left Column: Screenshot Artwork, Filename, & Collapsible OCR text */}
          <div className="flex flex-col gap-3">
            {activeJob.image ? (
              <SafeImage
                src={activeJob.image}
                alt="Original screenshot"
                onClick={() => onZoomImage?.(activeJob.image)}
                className="w-full max-h-[380px] object-contain rounded-[6px] border border-[#DCE1E8] bg-[#F6F7F9] cursor-zoom-in hover:opacity-95 transition-opacity select-none"
                fallbackClassName="w-full h-[220px] rounded-[6px] border border-[#DCE1E8]"
                fallbackLabel="Screenshot preview unavailable"
              />
            ) : (
              <div className="h-[220px] rounded-[6px] border border-[#DCE1E8] bg-[#F6F7F9] grid place-items-center text-[#5A6777] text-sm">
                Screenshot removed
              </div>
            )}

            <div className="text-[#5A6777] font-['IBM_Plex_Mono',monospace] text-[0.74rem] break-all select-text">
              {activeJob.original_name ||
                activeJob.filename ||
                "IMG-20261106-WA0191.jpg"}
            </div>

            {activeJob.raw_text && (
              <details className="text-[0.78rem] text-[#5A6777] group">
                <summary className="cursor-pointer font-semibold hover:text-[#15202C] py-1 select-none">
                  Text the AI read from the image
                </summary>
                <pre className="font-['IBM_Plex_Mono',monospace] text-[0.74rem] whitespace-pre-wrap bg-[#FFFFFF] border border-[#DCE1E8] rounded-[6px] p-2.5 text-[#5A6777] max-h-[220px] overflow-auto mt-1.5 m-0 select-text">
                  {activeJob.raw_text}
                </pre>
              </details>
            )}
          </div>

          {/* Right Column: Meta badges, Duplicate banner, 11 Field definitions, & AI Social Media Generator */}
          <div className="flex flex-col gap-4 min-w-0">
            {/* Meta Tags Row */}
            <div className="flex items-center gap-2 flex-wrap text-[0.76rem]">
              {getJobVaults(activeJob).map((v) => {
                const isRemote = v.toLowerCase().includes("remote");
                const isGlobal = v.toLowerCase().includes("global");
                return (
                  <span
                    key={v}
                    className={`font-semibold border rounded-[4px] px-[7px] py-[1.5px] inline-flex items-center gap-1 ${
                      isRemote
                        ? "border-[#B5D4F4] bg-[#EAF2FB] text-[#1E568B]"
                        : isGlobal
                        ? "border-[#E1D4F4] bg-[#F5F0FB] text-[#5A2C91]"
                        : "border-[#DCE1E8] bg-[#F6F7F9] text-[#15202C]"
                    }`}
                  >
                    {isRemote && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1E568B] inline-block shrink-0" />
                    )}
                    {v}
                  </span>
                );
              })}
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#15202C]">
                <i
                  className="w-2 h-2 rounded-[2px]"
                  style={{ backgroundColor: sourceColor }}
                />
                {activeJob.source_app || activeJob.source || "Other"}
              </span>
              <span className="text-[#5A6777]">
                Received {formatReceived(activeJob.created_at)}
              </span>
            </div>

            {/* Duplicate Notice Banner */}
            {activeJob.status === "duplicate" && (
              <div className="bg-[#DCEAF5] border border-transparent rounded-[6px] p-[10px_14px] text-[0.84rem] text-[#235F8C] flex items-center gap-2">
                <b className="font-bold text-[#235F8C] shrink-0">Duplicate</b>
                <span>
                  {activeJob.duplicate_of_code ? (
                    <>
                      Same job as{" "}
                      {activeJob.duplicate_of ? (
                        <button
                          type="button"
                          onClick={() => onOpenJobId?.(activeJob.duplicate_of)}
                          className="underline font-bold text-[#235F8C] hover:text-[#15202C] cursor-pointer"
                        >
                          {activeJob.duplicate_of_code}
                        </button>
                      ) : (
                        <b className="font-bold text-[#235F8C]">
                          {activeJob.duplicate_of_code}
                        </b>
                      )}
                      . It was not added twice.
                    </>
                  ) : (
                    "Matched an existing job. It was not added twice."
                  )}
                </span>
              </div>
            )}

            {/* 11 Fields Form */}
            <form onSubmit={handleSave} className="flex flex-col gap-3.5 pt-1">
              {fieldDefs.map(({ key, label }) => {
                const val = formFields[key] ?? activeJob[key] ?? "";
                const isFieldEmpty = !val || val === "—";

                return (
                  <div key={key} className="flex flex-col gap-0.5">
                    <label className="text-[0.74rem] font-semibold text-[#5A6777]">
                      {label}
                    </label>

                    {isEditing ? (
                      <div>
                        {key === "work_mode" ? (
                          <select
                            value={val}
                            onChange={(e) =>
                              setFormFields((prev) => ({
                                ...prev,
                                [key]: e.target.value,
                              }))
                            }
                            className="w-full h-[36px] px-3 border border-[#DCE1E8] rounded-[6px] text-[0.86rem] text-[#15202C] bg-white focus:outline-2 focus:outline-[#9C6B12]"
                          >
                            <option value="">Not stated</option>
                            <option value="Onsite">Onsite</option>
                            <option value="Hybrid">Hybrid</option>
                            <option value="Remote">Remote</option>
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={val}
                            onChange={(e) =>
                              setFormFields((prev) => ({
                                ...prev,
                                [key]: e.target.value,
                              }))
                            }
                            placeholder={isFieldEmpty ? "Not readable in image" : ""}
                            className="w-full h-[36px] px-3 border border-[#DCE1E8] rounded-[6px] text-[0.86rem] text-[#15202C] bg-white focus:outline-2 focus:outline-[#9C6B12]"
                          />
                        )}
                      </div>
                    ) : (
                      <div className="font-semibold text-[0.88rem] text-[#15202C] break-words">
                        {val || "—"}
                      </div>
                    )}
                  </div>
                );
              })}

              {isEditing && (
                <div className="flex flex-col gap-0.5 pt-1">
                  <label className="text-[0.74rem] font-semibold text-[#5A6777]">
                    Vault
                  </label>
                  <select
                    value={formFields.vault ?? activeJob.vault}
                    onChange={(e) =>
                      setFormFields((prev) => ({
                        ...prev,
                        vault: e.target.value,
                      }))
                    }
                    className="w-full h-[36px] px-3 border border-[#DCE1E8] rounded-[6px] text-[0.86rem] text-[#15202C] bg-white focus:outline-2 focus:outline-[#9C6B12]"
                  >
                    {vaultOptions.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Drawer Footer Action Bar */}
        <div className="p-3.5 px-4 sm:px-6 border-t border-[#DCE1E8] grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2 sm:gap-3 bg-white shrink-0">
          <div className="contents sm:flex sm:items-center sm:gap-2">
            {activeJob.status !== "rejected" && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleStatus("rejected")}
                className="w-full sm:w-auto inline-flex items-center justify-center border border-[#DCE1E8] bg-white text-[#A8281F] hover:bg-[#F8DEDB]/50 text-[0.82rem] font-semibold px-3.5 py-2 sm:py-1.5 rounded-[6px] transition-colors cursor-pointer select-none disabled:opacity-50"
              >
                Reject
              </button>
            )}
            {(activeJob.status === "rejected" ||
              activeJob.status === "duplicate") && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleStatus("review")}
                className="w-full sm:w-auto inline-flex items-center justify-center border border-[#DCE1E8] bg-white text-[#15202C] hover:bg-[#F6F7F9] text-[0.82rem] font-semibold px-3.5 py-2 sm:py-1.5 rounded-[6px] transition-colors cursor-pointer select-none disabled:opacity-50 whitespace-nowrap"
              >
                Move to review
              </button>
            )}
          </div>

          <div className="contents sm:flex sm:items-center sm:gap-2">




            {/* Social Post Modal Trigger Button */}
            {/* <button
              type="button"-
              disabled={isSubmitting}
              onClick={handleOpenSocialModal}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 border border-[#E5C98E] bg-[#FAF4E8] hover:bg-[#F5EAD3] text-[#9C6B12] text-[0.82rem] font-semibold px-3.5 py-2 sm:py-1.5 rounded-[6px] transition-colors cursor-pointer select-none disabled:opacity-50 whitespace-nowrap"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0">
                <path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2zm7 12l.9 2.6L22.5 17.5l-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9L19 14z" />
              </svg>
              <span>Social Post</span>
            </button> */}




            {!isEditing ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setIsEditing(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#15202C] text-[0.82rem] font-semibold px-3.5 py-2 sm:py-1.5 rounded-[6px] transition-colors cursor-pointer select-none disabled:opacity-50"
              >
                Edit
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSave}
                className="w-full sm:w-auto inline-flex items-center justify-center bg-[#9C6B12] text-white hover:brightness-105 text-[0.82rem] font-semibold px-4 py-2 sm:py-1.5 rounded-[6px] transition-all cursor-pointer select-none shadow-sm disabled:opacity-50 whitespace-nowrap"
              >
                {isSubmitting ? "Saving..." : "Save changes"}
              </button>
            )}

            {activeJob.status === "review" && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleStatus("synced")}
                className="col-span-2 sm:col-span-1 w-full sm:w-auto inline-flex items-center justify-center bg-[#24734A] text-white hover:brightness-105 text-[0.82rem] font-semibold px-4 py-2 sm:py-1.5 rounded-[6px] transition-all cursor-pointer select-none shadow-sm disabled:opacity-50 whitespace-nowrap"
              >
                Approve &amp; add to sheet
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Rounded AI Social Post Generator Modal */}
      {socialModalOpen && (
        <div
          style={{ padding: socialModalFullscreen ? "0px" : "16px" }}
          className={`fixed inset-0 z-[60] bg-[#0A0F14]/55 backdrop-blur-[2px] flex items-center justify-center transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            socialModalClosing
              ? "jv-modal-scrim-out pointer-events-none"
              : "jv-modal-scrim-in pointer-events-auto"
          }`}
          onClick={handleCloseSocialModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="AI Social Post Generator"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: socialModalFullscreen ? "100vw" : "1040px",
              height: socialModalFullscreen ? "100vh" : "min(820px, 92vh)",
              borderRadius: socialModalFullscreen ? "0px" : "8px",
              borderColor: socialModalFullscreen ? "transparent" : "#DCE1E8",
              borderTopWidth: "3px",
              borderTopColor: "#9C6B12",
            }}
            className={`w-full bg-white border overflow-hidden flex flex-col transition-[max-width,height,border-radius,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[max-width,height,border-radius] ${
              socialModalFullscreen
                ? "shadow-none"
                : "shadow-[0_24px_60px_rgba(15,23,42,0.28)]"
            } ${socialModalClosing ? "jv-modal-out" : "jv-modal-in"}`}
          >
            {/* Modal Header */}
            <div className="p-3.5 px-4 sm:p-4 sm:px-5 border-b border-[#DCE1E8] flex items-start justify-between gap-2.5 sm:gap-3 shrink-0 bg-white">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-[6px] bg-[#FAF4E8] border border-[#E5D2A8] text-[#9C6B12] flex items-center justify-center shrink-0 mt-0.5">
                  <LuSparkles className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-['Bricolage_Grotesque',sans-serif] text-[1.08rem] font-bold text-[#15202C] m-0 leading-tight">
                    AI Social Post Generator
                  </h3>
                  <span
                    className={`text-[0.76rem] block mt-0.5 ${
                      socialError ? "text-[#A8281F] font-medium" : "text-[#5A6777]"
                    }`}
                  >
                    {socialError
                      ? "AI generation failed — review backend error below"
                      : "Auto-generated from screenshot & job data for LinkedIn, Instagram & Facebook"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setSocialModalFullscreen((prev) => !prev)}
                  aria-label={
                    socialModalFullscreen
                      ? "Restore modal size"
                      : "Expand modal to full screen"
                  }
                  title={socialModalFullscreen ? "Restore modal" : "Full screen"}
                  className="w-8 h-8 rounded-[6px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#5A6777] hover:text-[#15202C] flex items-center justify-center transition-all duration-200 active:scale-90 cursor-pointer shrink-0"
                >
                  {socialModalFullscreen ? (
                    <FiMinimize2 className="w-4 h-4" />
                  ) : (
                    <FiMaximize2 className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCloseSocialModal}
                  aria-label="Close Social Post modal"
                  title="Close"
                  className="w-8 h-8 rounded-[6px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#5A6777] hover:text-[#15202C] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Platform Tabs + Upload Logo + Regenerate Row */}
            <div className="px-4 sm:px-5 py-2.5 sm:py-3 bg-white border-b border-[#DCE1E8] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 shrink-0">
              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setSocialPlatform("linkedin")}
                  className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[6px] text-[0.76rem] sm:text-[0.78rem] font-semibold transition-all cursor-pointer select-none whitespace-nowrap ${
                    socialPlatform === "linkedin"
                      ? "bg-[#E8F3FF] text-[#0A66C2] border border-[#B8D8F8] shadow-2xs"
                      : "text-[#5A6777] hover:text-[#15202C] hover:bg-[#F6F7F9] border border-transparent"
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#0A66C2] shrink-0">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 1 0 0-3.28 1.64 1.64 0 0 0 0 3.28m1.4 9.74v-8.37H5.06v8.37h2.8z" />
                  </svg>
                  <span>LinkedIn Post</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSocialPlatform("instagram")}
                  className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[6px] text-[0.76rem] sm:text-[0.78rem] font-semibold transition-all cursor-pointer select-none whitespace-nowrap ${
                    socialPlatform === "instagram"
                      ? "bg-[#FDF2F4] text-[#D6336C] border border-[#F9CCD5] shadow-2xs"
                      : "text-[#5A6777] hover:text-[#15202C] hover:bg-[#F6F7F9] border border-transparent"
                  }`}
                >
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#D6336C]">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#1877F2]">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </span>
                  <span className="truncate">Instagram &amp; Facebook</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoFileChange}
                  className="hidden"
                />

                {templateLogo ? (
                  <div className="w-full sm:w-auto inline-flex items-center justify-center gap-1 rounded-[6px] border border-[#E5C98E] bg-[#FAF4E8] px-2.5 py-1.5 shadow-2xs">
                    <button
                      type="button"
                      onClick={handleTriggerLogoUpload}
                      className="inline-flex items-center gap-1.5 text-[0.76rem] font-semibold text-[#9C6B12] hover:text-[#7D540B] cursor-pointer select-none"
                      title="Change template logo"
                    >
                      <img
                        src={templateLogo}
                        alt="Template logo"
                        className="w-4 h-4 rounded-[3px] object-contain bg-white border border-[#DCE1E8]"
                      />
                      <span>Change Logo</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="w-4 h-4 rounded-[3px] text-[#9C6B12] hover:text-[#A8281F] hover:bg-[#F8DEDB]/50 flex items-center justify-center transition-colors cursor-pointer"
                      title="Remove logo"
                      aria-label="Remove uploaded logo"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleTriggerLogoUpload}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[0.76rem] font-semibold rounded-[6px] border border-[#E5C98E] bg-[#FAF4E8] hover:bg-[#F5EAD3] text-[#9C6B12] transition-all cursor-pointer select-none shadow-2xs whitespace-nowrap"
                    title="Upload company or brand logo for post template"
                  >
                    <FiUpload className="w-3.5 h-3.5 shrink-0" />
                    <span>Upload Logo</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleRegenerateSocial()}
                  disabled={isRegenerating}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[0.76rem] font-semibold rounded-[6px] border border-[#DCE1E8] bg-white hover:border-[#5A6777] text-[#15202C] transition-all cursor-pointer disabled:opacity-50 select-none shadow-2xs whitespace-nowrap"
                  title="Regenerate post content"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className={`w-3.5 h-3.5 stroke-current fill-none stroke-[2] ${
                      isRegenerating ? "animate-spin text-[#9C6B12]" : ""
                    }`}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  <span>{isRegenerating ? "Generating..." : "Regenerate"}</span>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div
              className={`overflow-y-auto flex-1 flex flex-col gap-3 ${
                isRegenerating ? "p-0" : "px-4 sm:px-5 pt-4 sm:pt-5 pb-0"
              }`}
            >
              {isRegenerating ? (
                <SocialPostGeneratingLoader />
              ) : (
                <div
                  className={`grid grid-cols-1 gap-4 items-stretch flex-1 pb-6 transition-[grid-template-columns] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    socialModalFullscreen
                      ? "md:grid-cols-[380px_minmax(0,1fr)]"
                      : "md:grid-cols-[320px_minmax(0,1fr)]"
                  }`}
                >
                  {/* Left: Static Brand Poster Template + Custom Poster Summary Editor */}
                  <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex items-center justify-between text-[0.74rem] text-[#5A6777]">
                      <span className="font-semibold text-[#15202C] flex items-center gap-1.5">
                        <span>Poster Preview</span>
                        <span className="font-mono text-[0.64rem] font-medium text-[#5A6777] bg-[#F6F7F9] border border-[#DCE1E8] rounded px-1.5 py-0.2">
                          {socialPlatform === "linkedin"
                            ? "1200×1200"
                            : "1080×1350"}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={handleOpenTemplatePreview}
                        className="text-[0.68rem] font-semibold text-[#9C6B12] hover:underline cursor-pointer"
                      >
                        Click poster to full preview
                      </button>
                    </div>

                    <AiSocialPosterCard
                      job={activeJob}
                      platform={socialPlatform}
                      postText={
                        socialPlatform === "linkedin"
                          ? socialPosts.linkedin
                          : socialPosts.instagram
                      }
                      customSummary={customPosterNote}
                      logoUrl={templateLogo}
                      onPreviewClick={handleOpenTemplatePreview}
                    />

                    {/* Custom Poster Prompt Box (updates static poster description text only) */}
                    <div className="mt-0.5 rounded-[6px] border border-[#DCE1E8] bg-[#FAFBFD] p-2.5 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="custom-poster-prompt"
                          className="text-[0.72rem] font-semibold text-[#15202C] flex items-center gap-1.5"
                        >
                          <LuWandSparkles className="w-3.5 h-3.5 text-[#9C6B12]" />
                          <span>Custom Poster Prompt</span>
                        </label>
                        <span className="text-[0.65rem] text-[#5A6777]">
                          Edits poster only
                        </span>
                      </div>
                      <textarea
                        id="custom-poster-prompt"
                        rows={2}
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleEditPosterWithPrompt();
                          }
                        }}
                        disabled={isRegenerating}
                        placeholder="e.g. Custom highlight or summary text for the poster..."
                        className="w-full min-h-[56px] bg-white border border-[#DCE1E8] rounded-[5px] px-2.5 py-2 text-[0.76rem] text-[#15202C] leading-relaxed placeholder-[#8C9BAE] resize-y focus:outline-none focus:border-[#9C6B12] focus:ring-1 focus:ring-[#9C6B12] disabled:opacity-50"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[0.64rem] text-[#8C9BAE]">
                          Drag corner to resize · Enter to apply
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {customPosterNote && (
                            <button
                              type="button"
                              onClick={handleResetPosterNote}
                              className="px-2 py-1.5 rounded-[5px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#5A6777] text-[0.72rem] font-semibold transition-colors cursor-pointer select-none"
                              title="Revert poster summary back to generated content"
                            >
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={!customPrompt.trim() || isRegenerating}
                            onClick={handleEditPosterWithPrompt}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[5px] bg-[#9C6B12] hover:brightness-105 text-white text-[0.74rem] font-semibold transition-all cursor-pointer select-none disabled:opacity-50 shadow-2xs"
                            title="Apply custom summary text to poster without changing post copy"
                          >
                            <LuWandSparkles className="w-3 h-3" />
                            <span>Edit Poster</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Editable Social Copy + Hashtags (Matches Template Height) */}
                  <div className="flex flex-col gap-2 min-w-0 h-full">
                    <div className="flex items-center justify-between text-[0.74rem] text-[#5A6777] shrink-0">
                      <span className="font-semibold text-[#15202C]">
                        {socialPlatform === "linkedin"
                          ? "LinkedIn Post Content"
                          : "Instagram & Facebook Caption Content"}
                      </span>
                      <span className="font-mono text-[0.7rem]">
                        {socialPlatform === "linkedin"
                          ? `${socialPosts.linkedin?.length || 0} characters`
                          : `${socialPosts.instagram?.length || 0} characters`}
                      </span>
                    </div>

                    {socialError ? (
                      <div className="flex-1 min-h-[260px] rounded-[8px] border border-[#F1C8C4] bg-gradient-to-b from-[#FFFBFB] to-[#FFF5F4] p-6 flex flex-col items-center justify-center text-center shadow-2xs">
                        {/* Theme-matched AI Quota / Backend Error Illustration */}
                        <div className="relative mb-4 flex items-center justify-center">
                          <svg
                            viewBox="0 0 120 96"
                            className="w-24 h-20 drop-shadow-xs"
                            aria-hidden="true"
                          >
                            <circle cx="60" cy="48" r="40" fill="#FBEAEA" />
                            <circle
                              cx="60"
                              cy="48"
                              r="39"
                              fill="none"
                              stroke="#F1C8C4"
                              strokeDasharray="4 4"
                              strokeWidth="1.5"
                            />
                            <rect
                              x="33"
                              y="28"
                              width="54"
                              height="40"
                              rx="8"
                              fill="#FFFFFF"
                              stroke="#02203C"
                              strokeWidth="2.4"
                            />
                            <line
                              x1="43"
                              y1="40"
                              x2="65"
                              y2="40"
                              stroke="#DCE1E8"
                              strokeWidth="3"
                              strokeLinecap="round"
                            />
                            <line
                              x1="43"
                              y1="49"
                              x2="58"
                              y2="49"
                              stroke="#DCE1E8"
                              strokeWidth="3"
                              strokeLinecap="round"
                            />
                            <line
                              x1="43"
                              y1="58"
                              x2="71"
                              y2="58"
                              stroke="#E8EEF5"
                              strokeWidth="3"
                              strokeLinecap="round"
                            />
                            <circle
                              cx="82"
                              cy="60"
                              r="14"
                              fill="#C93B32"
                              stroke="#FFFFFF"
                              strokeWidth="2.5"
                            />
                            <path
                              d="M82 53v8m0 4h.01"
                              stroke="#FFFFFF"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>

                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8DEDB] border border-[#F1C8C4] px-2.5 py-0.5 text-[0.68rem] font-semibold text-[#9B221B] mb-2">
                          <FiAlertTriangle className="w-3 h-3 shrink-0" />
                          <span>
                            {/quota|token|limit|billing|429|credit|exhaust/i.test(socialError)
                              ? "AI Token / Quota Error"
                              : "Backend AI Error"}
                          </span>
                        </span>

                        <h4 className="text-[0.92rem] font-semibold text-[#15202C]">
                          Could not generate{" "}
                          {socialPlatform === "linkedin"
                            ? "LinkedIn"
                            : "Instagram & Facebook"}{" "}
                          content
                        </h4>

                        <p className="mt-2 max-w-md rounded-[6px] border border-[#F3D1CE] bg-white px-3.5 py-2.5 text-[0.78rem] font-medium text-[#9B221B] leading-relaxed break-words shadow-2xs">
                          {socialError}
                        </p>

                        <button
                          type="button"
                          onClick={() => handleRegenerateSocial()}
                          disabled={isRegenerating}
                          className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] bg-[#02203C] hover:bg-[#0B2E52] text-white text-[0.78rem] font-semibold transition-colors cursor-pointer disabled:opacity-50 shadow-2xs"
                        >
                          <FiRefreshCw className="w-3.5 h-3.5" />
                          <span>Try Again</span>
                        </button>
                      </div>
                    ) : (
                      <>
                        <textarea
                          value={
                            socialPlatform === "linkedin"
                              ? socialPosts.linkedin
                              : socialPosts.instagram
                          }
                          onChange={(e) => {
                            const text = e.target.value;
                            setSocialPosts((prev) => ({
                              ...prev,
                              [socialPlatform]: text,
                            }));
                          }}
                          placeholder="Social post content..."
                          className="w-full flex-1 min-h-[260px] bg-[#FAFBFD] border border-[#DCE1E8] rounded-[6px] p-3.5 text-[0.82rem] text-[#15202C] leading-relaxed resize-y focus:outline-none focus:border-[#9C6B12] focus:ring-1 focus:ring-[#9C6B12] font-normal transition-all"
                        />

                        {/* Hashtags Bar */}
                        <div className="flex items-center gap-1.5 flex-wrap pt-0.5 shrink-0">
                          <span className="text-[0.7rem] text-[#5A6777] font-semibold mr-1">
                            Hashtags:
                          </span>
                          {(socialPlatform === "linkedin"
                            ? socialPosts.hashtags?.linkedin
                            : socialPosts.hashtags?.instagram
                          )?.map((tag, idx) => (
                            <span
                              key={idx}
                              className="font-mono text-[0.68rem] bg-[#F6F7F9] border border-[#DCE1E8] rounded-[4px] px-2 py-0.5 text-[#5A6777]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-4 sm:px-5 py-3 sm:py-3.5 border-t border-[#DCE1E8] bg-white grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={handleCloseSocialModal}
                className="w-full sm:w-auto inline-flex items-center justify-center border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#15202C] text-[0.82rem] font-semibold px-3.5 py-2 sm:py-1.5 rounded-[6px] transition-colors cursor-pointer select-none"
              >
                Close
              </button>

              <div className="contents sm:flex sm:items-center sm:gap-2">
                <button
                  type="button"
                  disabled={isRegenerating || isDownloadingTemplate}
                  onClick={handleDownloadTemplate}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-[6px] border border-[#DCE1E8] bg-white hover:border-[#5A6777] text-[#15202C] font-semibold text-[0.82rem] transition-colors cursor-pointer select-none disabled:opacity-50 whitespace-nowrap"
                >
                  <FiDownload className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isDownloadingTemplate ? "Downloading..." : "Download Poster"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={
                    isRegenerating ||
                    !(socialPlatform === "linkedin"
                      ? socialPosts.linkedin
                      : socialPosts.instagram)
                  }
                  onClick={() => handleCopySocialPost(socialPlatform)}
                  className={`col-span-2 sm:col-span-1 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 sm:py-1.5 rounded-[6px] font-semibold text-[0.82rem] transition-all cursor-pointer shadow-sm select-none disabled:opacity-50 whitespace-nowrap ${
                    copiedPlatform === socialPlatform
                      ? "bg-[#24734A] text-white"
                      : socialPlatform === "linkedin"
                      ? "bg-[#0A66C2] hover:bg-[#084e96] text-white"
                      : "bg-gradient-to-r from-[#D6336C] to-[#E1306C] hover:opacity-95 text-white"
                  }`}
                >
                  {copiedPlatform === socialPlatform ? (
                    <>
                      <svg
                        viewBox="0 0 24 24"
                        className="w-3.5 h-3.5 stroke-current fill-none stroke-[2.5]"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span>Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <svg
                        viewBox="0 0 24 24"
                        className="w-3.5 h-3.5 stroke-current fill-none stroke-[2]"
                      >
                        <rect x="9" y="9" width="13" height="13" rx="2" />
                        <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                      </svg>
                      <span>
                        {socialPlatform === "linkedin"
                          ? "Copy for LinkedIn"
                          : "Copy for Instagram & Facebook"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-Viewport Fit Lightbox Preview (Matches Screenshot / PDF Viewer Style) */}
      <ScreenshotLightbox
        imageSrc={socialModalOpen ? templatePreviewUrl : null}
        onClose={() => setTemplatePreviewUrl("")}
        onDownload={handleDownloadTemplate}
        downloading={isDownloadingTemplate}
        downloadLabel="Download"
        imageRoundedClass="rounded-none"
        zIndexClass="z-[80]"
        toolbarZClass="z-[82]"
      />
    </div>
  );
}
