import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import {
  FiX,
  FiMaximize2,
  FiMinimize2,
  FiFileText,
  FiRefreshCw,
  FiTrash2,
  FiZoomIn,
} from "react-icons/fi";
import SafeImage from "../common/SafeImage";

function getStatusPill(status, hasError) {
  if (hasError) {
    return {
      label: "Failed",
      bg: "bg-[#F8DEDB]",
      text: "text-[#A8281F]",
      dot: "bg-[#A8281F]",
    };
  }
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
    default:
      return {
        label: "Working",
        bg: "bg-[#DCEAF5]",
        text: "text-[#235F8C]",
        dot: "bg-[#235F8C]",
      };
  }
}

export default function PdfGroupViewerModal({
  group,
  onClose,
  onZoom,
  onOpenJob,
  onRetry,
  onDelete,
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const onCloseRef = useRef(onClose);
  const isOpen = Boolean(group);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const handleClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setIsFullscreen(false);
      onCloseRef.current?.();
    }, 220);
  }, [isClosing]);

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

  if (!group) return null;

  const pages = group.pages || [];
  const totalPages = pages.length;

  return createPortal(
    <div
      className={`fixed inset-0 z-[1200] bg-[#15202C]/55 flex items-center justify-center ${
        isFullscreen ? "p-0" : "p-3 sm:p-5"
      } ${
        isClosing
          ? "jv-modal-scrim-out pointer-events-none"
          : "jv-modal-scrim-in pointer-events-auto"
      }`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-group-viewer-title"
    >
      <div
        className={`w-full bg-white border border-[#DCE1E8] border-t-[3px] border-t-[#9C6B12] flex flex-col overflow-hidden transform-gpu transition-[max-width,height,border-radius] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isFullscreen
            ? "max-w-[100vw] h-[100dvh] max-h-[100dvh] rounded-none shadow-none"
            : "max-w-[820px] max-h-[90vh] rounded-[10px] shadow-[0_20px_50px_rgba(15,23,42,0.32)]"
        } ${isClosing ? "jv-modal-out" : "jv-modal-in"}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#DCE1E8] flex items-center justify-between gap-3 shrink-0 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-[6px] bg-[#FDF2F2] border border-[#FCA5A5] text-[#DC2626] flex items-center justify-center shrink-0">
              <FiFileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="pdf-group-viewer-title"
                  className="font-['Bricolage_Grotesque',sans-serif] text-[1.05rem] font-bold text-[#15202C] m-0 truncate max-w-[320px] sm:max-w-[440px]"
                  title={group.displayName}
                >
                  {group.displayName}
                </h2>
                <span className="text-[0.68rem] font-semibold bg-[#FAF4E8] text-[#9C6B12] border border-[#E5D2A8] rounded-full px-2 py-0.5 whitespace-nowrap">
                  {totalPages} {totalPages === 1 ? "page" : "pages"}
                </span>
              </div>
              <span className="text-[0.74rem] text-[#5A6777] block">
                Scroll vertically to view all extracted PDF pages
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              aria-label={
                isFullscreen ? "Restore modal size" : "Expand to full screen"
              }
              title={isFullscreen ? "Restore modal" : "Full screen"}
              className="w-8 h-8 rounded-[6px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#5A6777] hover:text-[#15202C] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <FiMinimize2 className="w-4 h-4" />
              ) : (
                <FiMaximize2 className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close PDF viewer"
              className="w-8 h-8 rounded-[6px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#5A6777] hover:text-[#15202C] flex items-center justify-center transition-colors cursor-pointer"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Continuous Vertical Scroll PDF Viewer Body */}
        <div className="flex-1 min-h-0 overflow-y-auto bg-[#F1F3F6] p-3 sm:p-5 space-y-4">
          {pages.map((page, idx) => {
            const pageNum = page._pdfPageNumber || idx + 1;
            const errorMsg =
              typeof page.error === "string" ? page.error.trim() : "";
            const hasError = page.stage === "failed" || Boolean(errorMsg);
            const firstJob =
              Array.isArray(page.jobs) && page.jobs.length > 0
                ? page.jobs[0]
                : null;
            const pill = getStatusPill(
              firstJob?.status || (page.stage === "saved" ? "synced" : "working"),
              hasError
            );

            return (
              <div
                key={page.id || `${group.groupKey}-${pageNum}`}
                className="w-full max-w-[720px] mx-auto shrink-0 bg-white border border-[#DCE1E8] rounded-[8px] overflow-hidden shadow-[0_2px_8px_rgba(21,32,44,0.06)]"
              >
                {/* Page Header Strip */}
                <div className="px-3.5 py-2.5 border-b border-[#DCE1E8] bg-[#FAFBFD] flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[0.7rem] font-bold font-['IBM_Plex_Mono',monospace] bg-[#15202C] text-white px-2 py-0.5 rounded-[4px] shrink-0">
                      Page {pageNum}
                    </span>
                    <span
                      className="text-[0.76rem] font-['IBM_Plex_Mono',monospace] text-[#5A6777] truncate max-w-[200px] sm:max-w-[280px]"
                      title={page.originalName || page.filename}
                    >
                      {page.originalName || page.filename}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-[0.7rem] font-semibold rounded-full px-2 py-0.5 whitespace-nowrap ${pill.bg} ${pill.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${pill.dot}`} />
                      {pill.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {firstJob?.id && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenJob?.(firstJob.id);
                        }}
                        className="text-[0.72rem] font-semibold font-['IBM_Plex_Mono',monospace] border border-[#DCE1E8] bg-white hover:border-[#9C6B12] hover:text-[#9C6B12] text-[#15202C] rounded-[5px] px-2 py-1 transition-colors cursor-pointer"
                        title="Open job details"
                      >
                        {firstJob.code || "View job"}
                      </button>
                    )}

                    {hasError && onRetry && (
                      <button
                        type="button"
                        onClick={() => onRetry(page.id)}
                        className="inline-flex items-center gap-1 text-[0.72rem] font-semibold border border-[#E5C98E] bg-[#FAF4E8] text-[#9C6B12] hover:bg-[#F5EAD3] rounded-[5px] px-2 py-1 transition-colors cursor-pointer"
                        title="Retry reading this page"
                      >
                        <FiRefreshCw className="w-3 h-3" />
                        <span>Retry</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onZoom?.(page.image || "")}
                      className="w-7 h-7 rounded-[5px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#5A6777] hover:text-[#15202C] flex items-center justify-center transition-colors cursor-pointer"
                      title="Zoom full image"
                      aria-label={`Zoom page ${pageNum}`}
                    >
                      <FiZoomIn className="w-3.5 h-3.5" />
                    </button>

                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(page.id)}
                        className="w-7 h-7 rounded-[5px] border border-[#DCE1E8] bg-white hover:bg-[#FDF2F2] hover:border-[#FCA5A5] text-[#5A6777] hover:text-[#A8281F] flex items-center justify-center transition-colors cursor-pointer"
                        title="Remove this page"
                        aria-label={`Delete page ${pageNum}`}
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Page Image */}
                <div
                  className="bg-white p-2 sm:p-3 flex items-center justify-center cursor-zoom-in"
                  onClick={() => onZoom?.(page.image || "")}
                >
                  <SafeImage
                    src={page.image}
                    alt={page.originalName || `Page ${pageNum}`}
                    className="w-full h-auto max-h-[75vh] object-contain rounded-[4px] border border-[#EDF1F5]"
                    fallbackClassName="w-full min-h-[180px]"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-[#DCE1E8] bg-white flex items-center justify-between gap-3 shrink-0">
          <span className="text-[0.76rem] text-[#5A6777]">
            Showing <b className="text-[#15202C]">{totalPages}</b> extracted PDF{" "}
            {totalPages === 1 ? "page" : "pages"}
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="border border-[#9C6B12] bg-[#9C6B12] hover:brightness-105 text-white rounded-[6px] px-4 py-1.5 text-[0.82rem] font-semibold transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
