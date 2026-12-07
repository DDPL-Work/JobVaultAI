import { FiRefreshCw, FiUpload, FiZoomIn } from "react-icons/fi";
import { LuSparkles, LuWandSparkles } from "react-icons/lu";
import { API_BASE_URL } from "../../apis/apiClient";
import SafeImage from "../common/SafeImage";

/**
 * Resolve relative `/media/...` backend poster paths against API_BASE_URL.
 */
export function resolvePosterImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return `${API_BASE_URL}/${trimmed}`;
}

function loadCorsImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Composites an optional top-right brand logo over the AI-generated poster PNG
 * and returns a Data URL (for preview lightbox or download), falling back to null if tainted/unavailable.
 */
export async function renderAiPosterWithLogoDataUrl(posterUrl, logoUrl) {
  const resolvedPoster = resolvePosterImageUrl(posterUrl);
  if (!resolvedPoster) return "";
  if (!logoUrl) return resolvedPoster;

  try {
    const [posterImg, logoImg] = await Promise.all([
      loadCorsImage(resolvedPoster),
      loadCorsImage(logoUrl),
    ]);
    const w = posterImg.naturalWidth || posterImg.width || 1024;
    const h = posterImg.naturalHeight || posterImg.height || 1536;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return resolvedPoster;

    ctx.drawImage(posterImg, 0, 0, w, h);

    // Draw clean top-right corner logo badge matching uploaded brand overlay
    const maxLogoW = Math.round(w * 0.17);
    const maxLogoH = Math.round(h * 0.085);
    const pad = Math.round(w * 0.036);
    const scale = Math.min(maxLogoW / logoImg.width, maxLogoH / logoImg.height);
    const dw = Math.round(logoImg.width * scale);
    const dh = Math.round(logoImg.height * scale);
    const boxPad = Math.round(w * 0.014);
    const bx = w - pad - dw - boxPad * 2;
    const by = pad;

    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.shadowColor = "rgba(15, 23, 42, 0.18)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.roundRect(bx, by, dw + boxPad * 2, dh + boxPad * 2, Math.round(w * 0.012));
    ctx.fill();
    ctx.restore();

    ctx.drawImage(logoImg, bx + boxPad, by + boxPad, dw, dh);
    return canvas.toDataURL("image/png");
  } catch {
    return resolvedPoster;
  }
}

/**
 * Downloads the AI-generated poster PNG (compositing top-right custom logo when possible).
 */
export async function downloadAiPosterPng({ posterUrl, logoUrl, fileSlug }) {
  const resolved = resolvePosterImageUrl(posterUrl);
  if (!resolved) return false;

  const cleanSlug =
    String(fileSlug || "job-poster")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "job-poster";
  const filename = `${cleanSlug}-ai-poster.png`;

  try {
    if (logoUrl) {
      const compositedUrl = await renderAiPosterWithLogoDataUrl(resolved, logoUrl);
      if (compositedUrl.startsWith("data:")) {
        const link = document.createElement("a");
        link.href = compositedUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return true;
      }
    }

    const res = await fetch(resolved);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
    return true;
  } catch {
    // Fallback direct download link
    const link = document.createElement("a");
    link.href = resolved;
    link.download = filename;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  }
}

/**
 * Displays backend-generated AI hiring poster (`chatgpt-image-latest`) with
 * optional top-right brand logo overlay, inline edit loading state, and retry fallback.
 */
export default function AiSocialPosterCard({
  posterTemplate,
  logoUrl = "",
  isEditingPoster = false,
  posterError = "",
  onPreviewClick,
  onUploadLogoClick,
  onRetryPoster,
}) {
  const resolvedUrl = resolvePosterImageUrl(posterTemplate?.imageUrl);
  const designName = posterTemplate?.designName || "";

  if (!resolvedUrl) {
    return (
      <div className="relative w-full aspect-[2/3] rounded-[6px] border border-dashed border-[#DCE1E8] bg-[#FAFBFD] flex flex-col items-center justify-center p-5 text-center gap-3 select-none">
        {isEditingPoster ? (
          <>
            <span className="w-8 h-8 rounded-full border-2 border-[#E5C98E] border-t-[#9C6B12] animate-spin" />
            <div className="flex flex-col gap-0.5">
              <b className="text-[0.84rem] text-[#15202C]">
                Generating AI Hiring Poster...
              </b>
              <span className="text-[0.74rem] text-[#5A6777]">
                Crafting a custom visual via AI image generation
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="w-11 h-11 rounded-[10px] bg-[#FAF4E8] border border-[#E5D2A8] text-[#9C6B12] flex items-center justify-center">
              <LuWandSparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-col gap-1 max-w-[240px]">
              <b className="text-[0.84rem] text-[#15202C]">
                AI Poster Not Available
              </b>
              <span className="text-[0.73rem] text-[#5A6777] leading-relaxed">
                {posterError ||
                  "Click Generate Poster to create an AI hiring poster from this job listing."}
              </span>
            </div>
            {onRetryPoster && (
              <button
                type="button"
                onClick={onRetryPoster}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#9C6B12] hover:brightness-105 text-white text-[0.76rem] font-semibold cursor-pointer shadow-xs transition-all"
              >
                <FiRefreshCw className="w-3.5 h-3.5" />
                <span>Generate AI Poster</span>
              </button>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => !isEditingPoster && onPreviewClick?.()}
      onKeyDown={(e) => {
        if (!isEditingPoster && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onPreviewClick?.();
        }
      }}
      className="group relative w-full aspect-[2/3] overflow-hidden rounded-[6px] border border-[#DCE1E8] bg-[#F6F7F9] shadow-[0_8px_24px_rgba(15,23,42,0.08)] select-none outline-none focus:outline-none cursor-pointer"
    >
      <SafeImage
        src={resolvedUrl}
        alt={posterTemplate?.headline || "AI Generated Hiring Poster"}
        className="w-full h-full object-cover object-center"
      />

      {/* Top-left AI Design Pill */}
      {designName && (
        <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-[#15202C]/75 backdrop-blur-xs text-white text-[0.63rem] font-semibold tracking-wide pointer-events-none">
          <LuSparkles className="w-3 h-3 text-[#FBBF24]" />
          <span className="truncate max-w-[160px]">{designName}</span>
        </span>
      )}

      {/* Optional Top-Right Brand Logo Overlay or Upload Trigger */}
      {logoUrl ? (
        <div className="absolute top-2.5 right-2.5 z-20 max-w-[74px] max-h-[42px] p-1 rounded-[5px] bg-white/95 border border-[#DCE1E8] shadow-sm pointer-events-none flex items-center justify-center">
          <img
            src={logoUrl}
            alt="Company logo"
            className="max-w-full max-h-[32px] object-contain"
          />
        </div>
      ) : (
        onUploadLogoClick && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUploadLogoClick?.();
            }}
            title="Overlay your brand logo on this AI poster"
            className="absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2 py-1 rounded-[5px] border border-dashed border-[#E5C98E] bg-white/95 hover:bg-white text-[0.64rem] font-semibold text-[#9C6B12] shadow-sm cursor-pointer transition-colors"
          >
            <FiUpload className="w-3 h-3" />
            <span>Logo</span>
          </button>
        )
      )}

      {/* Subtle Bottom Hover Action Cue */}
      {!isEditingPoster && (
        <div className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 px-2 py-1 rounded-[5px] bg-[#15202C]/80 text-white text-[0.66rem] font-semibold">
          <FiZoomIn className="w-3 h-3" />
          <span>Full preview</span>
        </div>
      )}

      {/* Inline AI Poster Editing Overlay (`poster_only=true`) */}
      {isEditingPoster && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 z-30 bg-[#15202C]/60 backdrop-blur-[3px] flex flex-col items-center justify-center gap-2.5 p-5 text-center text-white"
        >
          <span className="w-8 h-8 rounded-full border-2 border-white/30 border-t-[#FBBF24] animate-spin" />
          <b className="text-[0.86rem] font-semibold">
            Editing AI Poster...
          </b>
          <span className="text-[0.72rem] text-white/80 max-w-[220px]">
            Applying your custom prompt without altering the post text
          </span>
        </div>
      )}
    </div>
  );
}
