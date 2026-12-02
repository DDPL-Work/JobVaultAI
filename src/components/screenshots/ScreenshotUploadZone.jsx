import { useState, useRef, useEffect } from "react";
import { FiCheck, FiFileText, FiLayers } from "react-icons/fi";
import { LuScanLine, LuSparkles } from "react-icons/lu";

export default function ScreenshotUploadZone({ onFilesSelected, uploadState }) {
  const [isDragging, setIsDragging] = useState(false);
  const [combineMode, setCombineMode] = useState(false);
  const fileInputRef = useRef(null);

  const isScanning = Boolean(uploadState?.visible);
  const clampedPct = Math.max(
    0,
    Math.min(100, Math.round(uploadState?.progress || 0))
  );
  const isDone =
    uploadState?.status === "done" || (isScanning && clampedPct >= 100);
  const fileCount = uploadState?.fileCount || 1;
  const isCombineUpload = Boolean(uploadState?.isCombine && fileCount > 1);
  const hasPdf = Boolean(uploadState?.hasPdf);
  const fileName = uploadState?.fileName || "";
  const activeStep = isDone ? 3 : clampedPct >= 55 ? 2 : 1;

  const statusHeadline = isDone
    ? `Uploaded ${fileCount} ${fileCount > 1 ? "files" : "file"}`
    : isCombineUpload
    ? `Combining & scanning ${fileCount} parts...`
    : hasPdf
    ? "Scanning & uploading PDF..."
    : fileCount > 1
    ? `Scanning ${fileCount} screenshots...`
    : "Scanning screenshot...";

  // Support pasting image or PDF from clipboard (Ctrl+V)
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const files = [];
      for (let i = 0; i < items.length; i++) {
        if (
          items[i].type.indexOf("image") !== -1 ||
          items[i].type === "application/pdf"
        ) {
          const file = items[i].getAsFile();
          if (file) files.push(file);
        }
      }

      if (files.length > 0 && onFilesSelected) {
        onFilesSelected(files, combineMode);
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [onFilesSelected, combineMode]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected?.(Array.from(e.dataTransfer.files), combineMode);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected?.(Array.from(e.target.files), combineMode);
      e.target.value = ""; // Reset to allow re-uploading same file
    }
  };

  return (
    <div className="w-full min-w-0 bg-white border border-[#DCE1E8] rounded-[8px] p-3 sm:p-4 shadow-[0_1px_2px_rgba(21,32,44,0.06)]">
      <label
        htmlFor="screenshot-file-input"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative overflow-hidden w-full border-2 border-dashed rounded-[8px] py-5 px-3 sm:py-[28px] sm:px-4 text-center flex flex-col gap-2 items-center cursor-pointer transition-colors duration-200 select-none ${
          isScanning
            ? isDone
              ? "border-[#22C55E] bg-[#F2FBF5]"
              : "border-[#9C6B12] bg-[#FAF4E8]"
            : isDragging
            ? "border-[#9C6B12] bg-[#F5EAD3]"
            : combineMode
            ? "border-[#9C6B12] bg-[#FAF4E8] hover:bg-[#F5EAD3]"
            : "border-[#C59B47] bg-[#FAF4E8] hover:border-[#9C6B12] hover:bg-[#F5EAD3]"
        }`}
      >
        {/* Unique Inline Left-to-Right AI Optical Scan Overlay */}
        {isScanning && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-300 ${
              uploadState?.closing ? "opacity-0" : "opacity-100"
            }`}
          >
            {/* Subtle left-to-right progress fill wash */}
            <div
              className={`absolute inset-y-0 left-0 transition-[width,background-color] duration-150 ease-out ${
                isDone ? "bg-[#DCF0E3]/45" : "bg-[#F5EAD3]/55"
              }`}
              style={{ width: `${clampedPct}%` }}
            />

            {/* Animated Corner Scanner Brackets */}
            <span
              className={`jv-dropzone-corner-pulse absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-2 border-l-2 rounded-tl-[2px] ${
                isDone ? "border-[#22C55E]" : "border-[#9C6B12]"
              }`}
            />
            <span
              className={`jv-dropzone-corner-pulse absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-2 border-r-2 rounded-tr-[2px] ${
                isDone ? "border-[#22C55E]" : "border-[#9C6B12]"
              }`}
            />
            <span
              className={`jv-dropzone-corner-pulse absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b-2 border-l-2 rounded-bl-[2px] ${
                isDone ? "border-[#22C55E]" : "border-[#9C6B12]"
              }`}
            />
            <span
              className={`jv-dropzone-corner-pulse absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b-2 border-r-2 rounded-br-[2px] ${
                isDone ? "border-[#22C55E]" : "border-[#9C6B12]"
              }`}
            />

            {/* Bidirectional Left <-> Right Optical Laser & Symmetrical OCR Aura */}
            {!isDone && (
              <div className="jv-dropzone-scan-beam absolute inset-y-0 w-[180px] sm:w-[240px]">
                {/* Symmetrical gradient glow curtain for both L->R and R->L passes */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#E0A838]/32 to-transparent" />

                {/* Fine OCR Dot-Matrix highlighted cleanly around the centered laser */}
                <div
                  className="absolute inset-0 opacity-45"
                  style={{
                    backgroundImage:
                      "radial-gradient(#9C6B12 1px, transparent 1px)",
                    backgroundSize: "14px 14px",
                    WebkitMaskImage:
                      "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.95) 50%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.95) 50%, transparent 100%)",
                  }}
                />

                {/* Centered Vertical Glowing Laser Beam */}
                <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-b from-[#FDE68A]/35 via-[#9C6B12] to-[#FDE68A]/35 shadow-[0_0_18px_3px_rgba(224,168,56,0.75)]">
                  <span className="absolute top-[22%] left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#FDE68A] shadow-[0_0_10px_#E0A838]" />
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#FFFFFF] ring-2 ring-[#E0A838] shadow-[0_0_12px_#9C6B12]" />
                  <span className="absolute bottom-[22%] left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#FDE68A] shadow-[0_0_10px_#E0A838]" />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Dropzone Foreground Content */}
        <div className="relative z-10 flex flex-col gap-2 items-center">
          <div className="relative flex items-center justify-center">
            {isScanning ? (
              <div
                className={`w-[42px] h-[42px] rounded-full flex items-center justify-center border shadow-xs transition-colors ${
                  isDone
                    ? "bg-[#DCF0E3] border-[#86EFAC] text-[#24734A]"
                    : "bg-white/90 border-[#E5C98E] text-[#9C6B12]"
                }`}
              >
                {isDone ? (
                  <FiCheck className="w-5 h-5 stroke-[2.5]" />
                ) : (
                  <LuScanLine className="w-5 h-5 animate-pulse" />
                )}
              </div>
            ) : (
              <>
                <svg
                  viewBox="0 0 24 24"
                  className="w-[34px] h-[34px] stroke-[#9C6B12] fill-none stroke-[1.6]"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
                {combineMode && (
                  <span className="absolute -top-1 -right-2 w-3.5 h-3.5 bg-[#9C6B12] text-white rounded-full flex items-center justify-center text-[0.6rem] font-bold shadow-xs">
                    +
                  </span>
                )}
              </>
            )}
          </div>

          <b className="text-[#15202C] text-[0.95rem] font-semibold">
            {isScanning
              ? statusHeadline
              : combineMode
              ? "Drop 1–4 screenshot parts here (Multi-part combine is ON)"
              : "Drop job screenshots or multi-page PDFs here, or click to choose"}
          </b>

          <span className="text-[#5A6777] text-[0.78rem] flex items-center gap-1.5 flex-wrap justify-center">
            {isScanning ? (
              <>
                {!isDone && (
                  <LuSparkles className="w-3.5 h-3.5 text-[#9C6B12] animate-pulse shrink-0" />
                )}
                <span>
                  {fileName
                    ? `${fileName} · Optical AI scan running (${clampedPct}%)`
                    : `Optical AI scan running (${clampedPct}%)`}
                </span>
              </>
            ) : combineMode ? (
              "Combine 1–4 elongated/scrolled screenshot parts into 1 single job listing"
            ) : (
              "PNG, JPG, WEBP, PDF · Supports drag & drop · Ctrl+V supported"
            )}
          </span>

          {/* Format Badges */}
          <div className="flex items-center gap-1.5 mt-1 flex-wrap justify-center">
            <span className="text-[0.62rem] bg-[#DCF0E3] text-[#24734A] border border-[#B9E5C9] font-bold px-2 py-0.5 rounded-[3px]">
              PNG, JPG, WEBP, HEIC
            </span>
            <span className="text-[0.62rem] bg-[#FDF2F2] text-[#DC2626] border border-[#FCA5A5] font-bold px-2 py-0.5 rounded-[3px] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
              PDF Ingestion (.pdf)
            </span>
          </div>
        </div>

        <input
          ref={fileInputRef}
          id="screenshot-file-input"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/heic,image/heif,image/bmp,application/pdf,.pdf"
          multiple
          className="hidden"
          onChange={handleChange}
        />
      </label>

      {/* Multi-Part Screenshot Combination Checkbox Row */}
      <div className="flex items-center justify-between gap-3 pt-3 mt-3 border-t border-[#DCE1E8] flex-wrap">
        <label
          htmlFor="combine-checkbox"
          className="flex items-center gap-2.5 cursor-pointer select-none group"
        >
          <input
            id="combine-checkbox"
            type="checkbox"
            checked={combineMode}
            onChange={(e) => setCombineMode(e.target.checked)}
            className="w-4 h-4 rounded border-[#DCE1E8] text-[#9C6B12] focus:ring-[#9C6B12] focus:ring-offset-0 cursor-pointer accent-[#9C6B12]"
          />
          <div className="flex flex-col">
            <span className="text-[0.84rem] font-semibold text-[#15202C] group-hover:text-[#9C6B12] transition-colors flex items-center gap-2 flex-wrap">
              <span>Combine into 1 single job</span>
              {combineMode ? (
                <span className="text-[0.64rem] font-bold bg-[#FAF4E8] text-[#9C6B12] border border-[#E5D2A8] rounded-[4px] px-1.5 py-0.2">
                  ACTIVE · 1–4 parts merged
                </span>
              ) : (
                <span className="text-[0.64rem] font-medium bg-[#F6F7F9] text-[#5A6777] border border-[#DCE1E8] rounded-[4px] px-1.5 py-0.2">
                  Multi-part mode
                </span>
              )}
            </span>
            <span className="text-[0.74rem] text-[#5A6777]">
              Merge 1–4 screenshot parts of a single elongated/scrolled job posting into one consolidated listing
            </span>
          </div>
        </label>
      </div>

      {/* Inline Percentage & Progress Row Directly Below "Combine into 1 single job" */}
      {isScanning && (
        <div
          role="status"
          aria-live="polite"
          className={`jv-upload-popup-in mt-3 pt-3 border-t border-[#DCE1E8] flex flex-col gap-2 transition-opacity duration-250 ${
            uploadState?.closing ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isDone ? "bg-[#22C55E]" : "bg-[#9C6B12] animate-pulse"
                }`}
              />
              <span className="text-[0.8rem] font-semibold text-[#15202C] truncate">
                {statusHeadline}
              </span>
              {isCombineUpload && (
                <FiLayers
                  className="w-3.5 h-3.5 text-[#9C6B12] shrink-0"
                  title="Multi-part combine"
                />
              )}
              {hasPdf && !isCombineUpload && (
                <FiFileText
                  className="w-3.5 h-3.5 text-[#DC2626] shrink-0"
                  title="PDF mode"
                />
              )}
              {fileName && (
                <span className="hidden sm:inline-block max-w-[260px] truncate text-[0.72rem] font-mono bg-[#F6F7F9] border border-[#DCE1E8] text-[#5A6777] rounded-[4px] px-1.5 py-0.5">
                  {fileName}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {/* Compact Inline Stage Pills */}
              <div className="hidden md:flex items-center gap-2 text-[0.7rem] font-medium">
                {[
                  { id: 1, label: "Uploading" },
                  { id: 2, label: "Scanning" },
                  { id: 3, label: "Done" },
                ].map((stage, idx, arr) => {
                  const reached = activeStep >= stage.id;
                  const current = activeStep === stage.id && !isDone;
                  return (
                    <div key={stage.id} className="flex items-center gap-1.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isDone
                            ? "bg-[#22C55E]"
                            : current
                            ? "bg-[#9C6B12] animate-pulse"
                            : reached
                            ? "bg-[#DF9F2D]"
                            : "bg-[#CBD5E1]"
                        }`}
                      />
                      <span
                        className={
                          isDone
                            ? "text-[#24734A] font-semibold"
                            : reached
                            ? "text-[#15202C]"
                            : "text-[#8C9BAE]"
                        }
                      >
                        {stage.label}
                      </span>
                      {idx < arr.length - 1 && (
                        <span className="text-[#CBD5E1]">/</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <span
                className={`font-['IBM_Plex_Mono',monospace] text-[0.84rem] font-bold tabular-nums px-2 py-0.5 rounded-[4px] border ${
                  isDone
                    ? "bg-[#DCF0E3] border-[#B9E5C9] text-[#24734A]"
                    : "bg-[#FAF4E8] border-[#E5D2A8] text-[#9C6B12]"
                }`}
              >
                {clampedPct}%
              </span>
            </div>
          </div>

          {/* Animated Left-to-Right Shimmer Progress Bar */}
          <div className="w-full h-[6px] rounded-full bg-[#EFE8DA] overflow-hidden relative">
            <div
              className={`h-full rounded-full transition-[width] duration-150 ease-out relative overflow-hidden ${
                isDone
                  ? "bg-gradient-to-r from-[#16A34A] to-[#4ADE80]"
                  : "bg-gradient-to-r from-[#9C6B12] via-[#DF9F2D] to-[#F59E0B]"
              }`}
              style={{ width: `${clampedPct}%` }}
            >
              {!isDone && <div className="jv-upload-shimmer absolute inset-0" />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
