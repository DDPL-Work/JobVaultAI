import { useEffect, useState } from "react";
import { FiZoomIn } from "react-icons/fi";
import { renderAiPosterWithLogoDataUrl } from "./staticPosterRenderer";

/**
 * Static Gravitas Edge Consulting poster preview card supporting both LinkedIn
 * and Instagram/Facebook templates with live dynamic content from generated copy.
 */
export default function AiSocialPosterCard({
  job,
  platform = "linkedin",
  postText = "",
  customSummary = "",
  logoUrl = "",
  onPreviewClick,
}) {
  const [previewUrl, setPreviewUrl] = useState("");
  const isInstagram = String(platform).toLowerCase() === "instagram";

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      renderAiPosterWithLogoDataUrl({
        job,
        platform,
        postText,
        customSummary,
        logoUrl,
      })
        .then((url) => {
          if (!cancelled) setPreviewUrl(url);
        })
        .catch(() => {
          if (!cancelled) setPreviewUrl("");
        });
    }, 50);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [job, platform, postText, customSummary, logoUrl]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onPreviewClick?.()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPreviewClick?.();
        }
      }}
      className={`group relative w-full ${
        isInstagram ? "aspect-[4/5]" : "aspect-square"
      } overflow-hidden rounded-none border border-[#E6DAC1] bg-[#FDFBF6] shadow-[0_8px_24px_rgba(2,32,60,0.12)] select-none outline-none focus:outline-none cursor-pointer`}
    >
      {previewUrl ? (
        <img
          src={previewUrl}
          alt={
            isInstagram
              ? "Gravitas Edge Consulting Instagram & Facebook Job Poster"
              : "Gravitas Edge Consulting LinkedIn Job Poster"
          }
          className="w-full h-full object-contain block"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-[0.78rem] font-medium text-[#5A6777]">
          Rendering poster preview...
        </div>
      )}

      {/* Subtle Bottom-Right Hover Action Cue */}
      <div className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 px-2 py-1 rounded-[5px] bg-[#0B1E36]/85 text-white text-[0.66rem] font-semibold shadow-sm">
        <FiZoomIn className="w-3 h-3" />
        <span>Full preview</span>
      </div>
    </div>
  );
}
