import { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { FiX, FiRefreshCw, FiAlertCircle } from "react-icons/fi";
import errorScreenshotsImg from "../../assets/error-screenshots.png";

export default function AiServiceErrorModal({
  isOpen,
  title = "OpenAI service unavailable",
  subtitle = "Service expired · Screenshots cannot be analyzed right now.",
  fileName = "",
  affectedCount = 0,
  rawError = "",
  onRetry,
  onClose,
}) {
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose?.();
    }, 220);
  }, [isClosing, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#0A0F14]/55 ${
        isClosing
          ? "jv-modal-scrim-out pointer-events-none"
          : "jv-modal-scrim-in pointer-events-auto"
      }`}
      onClick={handleClose}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="ai-service-error-title"
    >
      <div
        className={`w-full max-w-[460px] bg-white border border-[#DCE1E8] border-t-[3px] border-t-[#A8281F] rounded-[8px] shadow-[0_24px_60px_rgba(15,23,42,0.3)] overflow-hidden will-change-[transform,opacity] ${
          isClosing ? "jv-modal-out" : "jv-modal-in"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Button Row */}
        <div className="px-4 pt-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.06em] rounded-full px-2.5 py-0.5 bg-[#FDF4F4] border border-[#F5C2C0] text-[#A8281F] select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A8281F] animate-pulse" />
            Service Alert
          </span>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close popup"
            className="w-7 h-7 rounded-[6px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#5A6777] hover:text-[#15202C] flex items-center justify-center transition-colors cursor-pointer"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        {/* Center Illustration & Message */}
        <div className="px-5 pt-2 pb-4 flex flex-col items-center text-center gap-2.5">
          <img
            src={errorScreenshotsImg}
            alt={title}
            className="w-[116px] sm:w-[128px] max-h-[112px] h-auto object-contain select-none"
            draggable={false}
          />

          <div className="flex flex-col gap-1">
            <h3
              id="ai-service-error-title"
              className="font-['Bricolage_Grotesque',sans-serif] text-[1.15rem] font-bold text-[#15202C] m-0 leading-snug"
            >
              {title}
            </h3>
            <p className="text-[0.82rem] text-[#5A6777] m-0 leading-relaxed">
              {subtitle}
            </p>
          </div>

          {/* Info Card */}
          <div className="w-full text-left bg-[#FDF4F4] border border-[#F5C2C0] rounded-[6px] px-3 py-2.5 flex flex-col gap-1.5 mt-1">
            {fileName ? (
              <div className="flex items-center justify-between gap-2 text-[0.75rem]">
                <span className="text-[#8E221A] font-semibold shrink-0">File</span>
                <span className="font-['IBM_Plex_Mono',monospace] text-[#15202C] truncate">
                  {fileName}
                </span>
              </div>
            ) : affectedCount > 0 ? (
              <div className="flex items-center justify-between gap-2 text-[0.75rem]">
                <span className="text-[#8E221A] font-semibold">Affected items</span>
                <span className="font-semibold text-[#15202C]">
                  {affectedCount} {affectedCount === 1 ? "screenshot" : "screenshots"}
                </span>
              </div>
            ) : null}

            <div className="flex items-start gap-2 text-[0.76rem] text-[#8E221A]">
              <FiAlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#A8281F]" />
              <span className="leading-snug">
                Please contact your administrator or update the OpenAI service key on the server, then retry.
              </span>
            </div>
          </div>

          {rawError && (
            <details className="w-full text-left">
              <summary className="cursor-pointer text-[0.72rem] font-semibold text-[#5A6777] hover:text-[#15202C] select-none">
                View technical details
              </summary>
              <pre className="mt-1.5 bg-[#F6F7F9] border border-[#DCE1E8] rounded-[6px] p-2.5 font-['IBM_Plex_Mono',monospace] text-[0.7rem] text-[#4F5B69] whitespace-pre-wrap break-words max-h-[110px] overflow-auto m-0">
                {rawError}
              </pre>
            </details>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 border-t border-[#DCE1E8] bg-[#FAFBFD] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="border border-[#DCE1E8] bg-white hover:border-[#5A6777] text-[#15202C] rounded-[6px] px-3.5 py-1.5 text-[0.8rem] font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
          {onRetry && (
            <button
              type="button"
              onClick={() => {
                onRetry();
                handleClose();
              }}
              className="border border-[#9C6B12] bg-[#9C6B12] hover:brightness-105 text-white rounded-[6px] px-3.5 py-1.5 text-[0.8rem] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <FiRefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
