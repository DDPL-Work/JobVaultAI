import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  FiX,
  FiShield,
  FiEye,
  FiMove,
  FiCheckCircle,
  FiMinusCircle,
} from "react-icons/fi";

const TOGGLE_INFO = {
  required: {
    title: "Required Toggle",
    badge: "Review Check",
    Icon: FiShield,
    summary:
      "Controls whether a field must be found by the AI before a job can enter the main Job Sheet.",
    onTitle: "When ON",
    onDesc:
      "Field is mandatory. If missing or unreadable in a screenshot, the job goes to the Review queue. Include stays ON & locked automatically.",
    offTitle: "When OFF",
    offDesc:
      "Field is optional. Jobs will not be held in the Review queue if this value is missing.",
    tip: "Tip: Automatic fields (Job ID, Sector, Qualification, Other Details) are managed by the system and do not need this toggle.",
  },
  order: {
    title: "Order Controls",
    badge: "Column Sequence",
    Icon: FiMove,
    summary:
      "Controls the left-to-right order of columns (A, B, C...) inside your exported Excel file and Google Sheet.",
    onTitle: "Move Up (↑)",
    onDesc:
      "Shifts the column one position left in the sheet (for example, moving Salary from D to C).",
    offTitle: "Move Down (↓)",
    offDesc:
      "Shifts the column one position right in the sheet. Click Save columns after arranging your order.",
    tip: "Tip: Column letters (A, B, C...) update live as you reorder — only included columns receive a letter.",
  },
  include: {
    title: "Include Toggle",
    badge: "Excel & Sheet",
    Icon: FiEye,
    summary:
      "Controls whether this column appears in your exported Excel workbook and Google Sheet.",
    onTitle: "When ON",
    onDesc:
      "Column is visible in the exported sheet in the order shown here (A, B, C...).",
    offTitle: "When OFF",
    offDesc:
      "Column is hidden from the export file, while the data remains safely saved in the database.",
    tip: "Tip: A column marked Required stays included automatically so mandatory fields are never hidden.",
  },
};

export default function ColumnToggleInfoModal({ infoType, onClose }) {
  const [isClosing, setIsClosing] = useState(false);

  const info = infoType ? TOGGLE_INFO[infoType] : null;

  const handleClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose?.();
    }, 220);
  }, [isClosing, onClose]);

  useEffect(() => {
    if (!infoType) return;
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
  }, [infoType, handleClose]);

  if (!info) return null;

  const { Icon } = info;

  return createPortal(
    <div
      className={`fixed inset-0 z-[1200] bg-[#15202C]/45 flex items-center justify-center p-4 ${
        isClosing
          ? "jv-modal-scrim-out pointer-events-none"
          : "jv-modal-scrim-in pointer-events-auto"
      }`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="column-toggle-info-title"
    >
      <div
        className={`w-full max-w-[440px] bg-white border border-[#DCE1E8] border-t-[3px] border-t-[#9C6B12] rounded-[8px] overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.28)] ${
          isClosing ? "jv-modal-out" : "jv-modal-in"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#DCE1E8] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-[6px] bg-[#FAF4E8] border border-[#E5D2A8] text-[#9C6B12] flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex items-center gap-2 flex-wrap">
              <h2
                id="column-toggle-info-title"
                className="font-['Bricolage_Grotesque',sans-serif] text-[1.02rem] font-bold text-[#15202C] m-0"
              >
                {info.title}
              </h2>
              <span className="text-[0.66rem] font-semibold bg-[#FAF4E8] text-[#9C6B12] border border-[#E5D2A8] px-2 py-0.5 rounded-full">
                {info.badge}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="w-7 h-7 rounded-[6px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#5A6777] hover:text-[#15202C] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 flex flex-col gap-3">
          <p className="text-[0.84rem] text-[#5A6777] leading-relaxed m-0">
            {info.summary}
          </p>

          <div className="flex flex-col gap-2">
            <div className="flex items-start gap-2.5 p-2.5 rounded-[6px] bg-[#FAF4E8]/70 border border-[#E5D2A8]">
              <FiCheckCircle className="w-4 h-4 text-[#9C6B12] shrink-0 mt-0.5" />
              <div className="text-[0.8rem] leading-snug">
                <b className="text-[#15202C] block mb-0.5">{info.onTitle}</b>
                <span className="text-[#5A6777]">{info.onDesc}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2.5 rounded-[6px] bg-[#F6F7F9] border border-[#DCE1E8]">
              <FiMinusCircle className="w-4 h-4 text-[#5A6777] shrink-0 mt-0.5" />
              <div className="text-[0.8rem] leading-snug">
                <b className="text-[#15202C] block mb-0.5">{info.offTitle}</b>
                <span className="text-[#5A6777]">{info.offDesc}</span>
              </div>
            </div>
          </div>

          <p className="text-[0.75rem] text-[#5A6777] leading-snug m-0 pt-0.5">
            {info.tip}
          </p>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[#DCE1E8] bg-[#F6F7F9]/60 flex items-center justify-end">
          <button
            type="button"
            onClick={handleClose}
            className="border border-[#9C6B12] bg-[#9C6B12] hover:brightness-105 text-white rounded-[6px] px-4 py-1.5 text-[0.82rem] font-semibold transition-all cursor-pointer shadow-xs"
          >
            Got it
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
