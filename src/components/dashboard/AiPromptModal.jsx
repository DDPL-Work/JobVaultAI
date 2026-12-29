import { useEffect, useState, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  FiX,
  FiLock,
  FiRotateCcw,
  FiFileText,
  FiAlertTriangle,
  FiMaximize2,
  FiMinimize2,
} from "react-icons/fi";
import { LuSparkles } from "react-icons/lu";
import ErrorFallback from "../common/ErrorFallback";
import {
  fetchSettings,
  saveAiPrompt,
  revertLatestAiPrompt,
  resetAiPrompt,
} from "../../apis/thunks/settingsThunks";

export default function AiPromptModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const {
    ai,
    prompt,
    basePrompt,
    defaultPrompt,
    isCustomPrompt,
    isBaseLocked,
    promptHistoryCount,
    promptChangeLogs,
    loading,
    loaded,
    savingAi,
    error,
  } = useSelector((state) => state.settings);

  const [draftExtra, setDraftExtra] = useState(null);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const savedExtra = ai?.extraInstructions ?? ai?.customPrompt ?? "";
  const extraText = draftExtra !== null ? draftExtra : savedExtra;

  useEffect(() => {
    if (!isOpen) return;
    dispatch(fetchSettings());
  }, [isOpen, dispatch]);

  const handleClose = useCallback(() => {
    if (savingAi || isClosing) return;
    setConfirmSaveOpen(false);
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      setDraftExtra(null);
      setIsFullscreen(false);
      onClose?.();
    }, 220);
  }, [savingAi, isClosing, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e) => {
      if (e.key === "Escape" && !savingAi) {
        if (confirmSaveOpen) {
          setConfirmSaveOpen(false);
          return;
        }
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, savingAi, confirmSaveOpen, handleClose]);

  const lockedBasePrompt = basePrompt || defaultPrompt || "";

  const combinedPreview = useMemo(() => {
    if (draftExtra === null && prompt) return prompt;
    const trimmed = extraText.trim();
    if (!lockedBasePrompt) return trimmed;
    if (!trimmed) return lockedBasePrompt;
    return `${lockedBasePrompt}\n\nAdditional Instructions:\n${trimmed}`;
  }, [draftExtra, prompt, lockedBasePrompt, extraText]);

  const handleRequestSave = () => {
    if (savingAi || (loading && !loaded)) return;
    setConfirmSaveOpen(true);
  };

  const handleConfirmSavePrompt = async () => {
    try {
      await dispatch(
        saveAiPrompt({ extraInstructions: extraText })
      ).unwrap();
      setDraftExtra(null);
      setConfirmSaveOpen(false);
      toast.success("AI prompt saved");
    } catch (err) {
      toast.error(
        (typeof err === "string" ? err : err?.message) ||
          "Failed to save AI prompt"
      );
    }
  };

  const handleRevertLatest = async () => {
    if (promptHistoryCount <= 0 || savingAi) return;
    try {
      await dispatch(revertLatestAiPrompt()).unwrap();
      setDraftExtra(null);
      toast.info("Removed latest prompt change");
    } catch (err) {
      toast.error(
        (typeof err === "string" ? err : err?.message) ||
          "Failed to remove latest prompt change"
      );
    }
  };

  const handleResetToDefault = async () => {
    if (savingAi) return;
    try {
      await dispatch(resetAiPrompt()).unwrap();
      setDraftExtra(null);
      toast.info("Prompt reset to factory default");
    } catch (err) {
      toast.error(
        (typeof err === "string" ? err : err?.message) ||
          "Failed to reset prompt"
      );
    }
  };

  if (!isOpen) return null;

  const logs = Array.isArray(promptChangeLogs) ? promptChangeLogs : [];
  const hasAnyCustomText = Boolean(
    isCustomPrompt || savedExtra.trim() || extraText.trim()
  );

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#0A0F14]/55 transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isFullscreen ? "p-0" : "p-3 sm:p-5"
      } ${
        isClosing
          ? "jv-modal-scrim-out pointer-events-none"
          : "jv-modal-scrim-in pointer-events-auto"
      }`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-prompt-modal-title"
    >
      <div
        className={`w-full bg-white border border-[#DCE1E8] border-t-[3px] border-t-[#9C6B12] flex flex-col overflow-hidden transition-[max-width,height,border-radius,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity,max-width,height] ${
          isFullscreen
            ? "max-w-[100vw] h-[100dvh] max-h-[100dvh] rounded-none shadow-none"
            : "max-w-[920px] xl:max-w-[980px] max-h-[90vh] rounded-[10px] shadow-[0_20px_50px_rgba(15,23,42,0.28)]"
        } ${isClosing ? "jv-modal-out" : "jv-modal-in"}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#DCE1E8] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 flex-wrap min-w-0">
            <LuSparkles className="w-4 h-4 text-[#9C6B12] shrink-0" />
            <h2
              id="ai-prompt-modal-title"
              className="font-['Bricolage_Grotesque',sans-serif] text-[1.08rem] sm:text-[1.15rem] font-bold text-[#15202C] m-0"
            >
              AI Screenshot Reading Prompt
            </h2>
            {loaded && (
              <span
                className={`inline-flex items-center gap-1.5 text-[0.72rem] font-semibold rounded-full px-2.5 py-0.5 select-none ${
                  isCustomPrompt
                    ? "bg-[#FBEBCF] text-[#9A5B00]"
                    : "bg-[#DCF0E3] text-[#24734A]"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                {isCustomPrompt ? "Customized Prompt" : "Default Built-in Prompt"}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              aria-label={
                isFullscreen
                  ? "Restore modal size"
                  : "Expand modal to full screen"
              }
              title={isFullscreen ? "Restore modal" : "Full screen"}
              className="w-8 h-8 rounded-[6px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#5A6777] hover:text-[#15202C] flex items-center justify-center transition-all duration-200 active:scale-90 cursor-pointer shrink-0"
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
              disabled={savingAi}
              aria-label="Close modal"
              title="Close"
              className="w-8 h-8 rounded-[6px] border border-[#DCE1E8] bg-white hover:bg-[#F6F7F9] text-[#5A6777] hover:text-[#15202C] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto no-scrollbar flex flex-col gap-4">
          {/* Info Banner */}
          <div className="bg-[#EEF5FC] border border-[#C6DCF1] rounded-[8px] p-3 flex flex-col sm:flex-row items-start gap-2.5 text-[0.78rem] leading-relaxed">
            <b className="text-[#1E568B] font-bold shrink-0 sm:w-[110px]">
              How Prompt Customization Works
            </b>
            <span className="text-[#1E4B78]">
              Core extraction rules below are locked (read-only). Add or modify custom rules in{" "}
              <b>Additional Instructions</b>, track every addition &amp; deletion in{" "}
              <b>Prompt Change Logs</b>, or click <b>Remove Latest Change</b> to undo step-by-step.
            </span>
          </div>

          {loading && !loaded ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-[#5A6777] text-[0.84rem]">
              <div className="w-6 h-6 rounded-full border-2 border-[#DCE1E8] border-t-[#9C6B12] animate-spin" />
              <span>Loading prompt settings...</span>
            </div>
          ) : error && !loaded ? (
            <ErrorFallback
              title="Could not load AI prompt"
              message={error}
              onRetry={() => dispatch(fetchSettings())}
              retrying={loading}
            />
          ) : (
            <>
              {error && loaded && (
                <ErrorFallback
                  compact
                  title="Could not sync AI prompt"
                  message={error}
                  onRetry={() => dispatch(fetchSettings())}
                  retrying={loading}
                />
              )}

              {/* Locked Main AI Prompt */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[0.82rem] font-semibold text-[#15202C]">
                    Main AI Prompt (Base Instructions &amp; Rules)
                  </span>
                  <div className="flex items-center gap-2 text-[0.72rem]">
                    {isBaseLocked !== false && (
                      <span className="inline-flex items-center gap-1 bg-[#F6F7F9] border border-[#DCE1E8] text-[#5A6777] font-semibold px-2 py-0.5 rounded-full">
                        <FiLock className="w-3 h-3 text-[#9C6B12]" />
                        <span>Read-Only (Locked)</span>
                      </span>
                    )}
                    <span className="font-['IBM_Plex_Mono',monospace] text-[#5A6777]">
                      {lockedBasePrompt.length} chars
                    </span>
                  </div>
                </div>

                <pre className="font-['IBM_Plex_Mono',monospace] text-[0.74rem] leading-relaxed whitespace-pre-wrap bg-[#F6F7F9] border border-[#DCE1E8] rounded-[6px] p-3 text-[#4F5B69] max-h-[175px] overflow-auto m-0 select-text">
                  {lockedBasePrompt || "No base prompt returned by server."}
                </pre>

                <span className="inline-flex items-center gap-1.5 text-[0.72rem] text-[#5A6777]">
                  <FiLock className="w-3 h-3 text-[#9C6B12] shrink-0" />
                  <span>
                    Core rules and JSON schema are protected and read-only from frontend so extraction never breaks.
                  </span>
                </span>
              </div>

              {/* Editable Additional Instructions */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label
                    htmlFor="ai-additional-instructions"
                    className="text-[0.82rem] font-semibold text-[#15202C]"
                  >
                    Additional Instructions (Editable — Appended Automatically)
                  </label>
                  <span className="text-[0.72rem] text-[#5A6777]">
                    Add or remove custom rules here
                  </span>
                </div>

                <textarea
                  id="ai-additional-instructions"
                  rows={3}
                  value={extraText}
                  onChange={(e) => setDraftExtra(e.target.value)}
                  disabled={savingAi}
                  placeholder="Example: Salaries written as '5L' mean 5 LPA. Treat 'WFH' as Remote. Extract walk-in dates in Other Details."
                  className="w-full border border-[#DCE1E8] rounded-[6px] p-2.5 text-[0.82rem] text-[#15202C] bg-white focus:outline-none focus:border-[#9C6B12] focus:ring-1 focus:ring-[#9C6B12] transition-colors resize-y leading-relaxed placeholder:text-[#8C9BAE] disabled:opacity-60"
                />

                <span className="text-[0.72rem] text-[#5A6777]">
                  Appended to the end of the locked main prompt automatically. Every add/delete change is logged below.
                </span>
              </div>

              {/* Expandable Combined Preview */}
              <details className="bg-[#F6F7F9] border border-[#DCE1E8] rounded-[6px]">
                <summary className="px-3 py-2 cursor-pointer text-[0.78rem] font-semibold text-[#15202C] select-none">
                  Preview full combined prompt sent to AI
                </summary>
                <pre className="px-3 pb-3 pt-1 font-['IBM_Plex_Mono',monospace] text-[0.72rem] leading-relaxed whitespace-pre-wrap text-[#4F5B69] max-h-[220px] overflow-auto border-t border-[#DCE1E8] m-0">
                  {combinedPreview || "—"}
                </pre>
              </details>

              {/* Prompt Change Logs */}
              <div className="bg-[#F6F7F9] border border-[#DCE1E8] rounded-[8px] p-3 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-[#15202C]">
                    <FiFileText className="w-3.5 h-3.5 text-[#9C6B12]" />
                    <span>Prompt Change Logs (Added &amp; Removed History)</span>
                  </span>
                  <span className="text-[0.72rem] text-[#5A6777] font-medium">
                    {logs.length} {logs.length === 1 ? "entry" : "entries"}
                  </span>
                </div>

                {logs.length > 0 ? (
                  <div className="flex flex-col gap-2 max-h-[190px] overflow-y-auto pr-0.5">
                    {logs.map((entry, idx) => {
                      const addedLines = Array.isArray(entry?.added)
                        ? entry.added
                        : [];
                      const removedLines = Array.isArray(entry?.removed)
                        ? entry.removed
                        : [];
                      return (
                        <div
                          key={`${entry?.at || "log"}-${idx}`}
                          className="bg-white border border-[#DCE1E8] rounded-[6px] p-2.5 flex flex-col gap-1.5 text-[0.76rem]"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#9A5B00] bg-[#FBEBCF] px-2 py-0.5 rounded-full text-[0.68rem]">
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {entry?.action || "Updated"}
                            </span>
                            {entry?.at && (
                              <span className="text-[0.7rem] text-[#5A6777] font-['IBM_Plex_Mono',monospace]">
                                {entry.at}
                              </span>
                            )}
                          </div>

                          {addedLines.length > 0 && (
                            <div className="bg-[#ECFDF5] border border-[#BCE2CA] text-[#1D5E3A] rounded-[5px] px-2.5 py-1.5 font-['IBM_Plex_Mono',monospace] text-[0.71rem] flex flex-col gap-0.5">
                              {addedLines.map((line, i) => (
                                <div key={i} className="break-words">
                                  + Added: {line}
                                </div>
                              ))}
                            </div>
                          )}

                          {removedLines.length > 0 && (
                            <div className="bg-[#FDF4F4] border border-[#F5C2C0] text-[#8E221A] rounded-[5px] px-2.5 py-1.5 font-['IBM_Plex_Mono',monospace] text-[0.71rem] flex flex-col gap-0.5">
                              {removedLines.map((line, i) => (
                                <div key={i} className="break-words">
                                  - Removed: {line}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white border border-dashed border-[#DCE1E8] rounded-[6px] py-3 px-3 text-center text-[0.76rem] text-[#5A6777]">
                    No prompt changes recorded yet.
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-[#DCE1E8] bg-white flex items-center justify-between gap-2.5 flex-wrap shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              disabled={savingAi || promptHistoryCount <= 0}
              onClick={handleRevertLatest}
              className="border border-[#DCE1E8] bg-white hover:border-[#5A6777] text-[#15202C] rounded-[6px] px-3 py-1.5 text-[0.8rem] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <FiRotateCcw className="w-3.5 h-3.5" />
              <span>Remove Latest Change ({promptHistoryCount})</span>
            </button>

            <button
              type="button"
              disabled={savingAi || !hasAnyCustomText}
              onClick={handleResetToDefault}
              className="border border-[#DCE1E8] bg-white hover:border-[#5A6777] text-[#15202C] rounded-[6px] px-3 py-1.5 text-[0.8rem] font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              Reset to Factory Default
            </button>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              disabled={savingAi}
              onClick={handleClose}
              className="border border-[#DCE1E8] bg-white hover:border-[#5A6777] text-[#15202C] rounded-[6px] px-3.5 py-1.5 text-[0.8rem] font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              Close
            </button>
            <button
              type="button"
              disabled={savingAi || (loading && !loaded)}
              onClick={handleRequestSave}
              className="border border-[#9C6B12] bg-[#9C6B12] hover:brightness-105 text-white rounded-[6px] px-3.5 py-1.5 text-[0.8rem] font-semibold transition-all cursor-pointer shadow-xs disabled:opacity-50"
            >
              {savingAi ? "Saving..." : "Save Prompt"}
            </button>
          </div>
        </div>
      </div>

      {/* Small Warning Confirmation Modal */}
      {confirmSaveOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#0A0F14]/55 backdrop-blur-[1px]"
          onClick={() => {
            if (!savingAi) setConfirmSaveOpen(false);
          }}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-prompt-save-title"
        >
          <div
            className="w-full max-w-[430px] bg-white border border-[#DCE1E8] border-t-[3px] border-t-[#9C6B12] rounded-[6px] shadow-[0_16px_40px_rgba(15,23,42,0.3)] p-4 sm:p-5 flex flex-col gap-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-[6px] bg-[#FDF4F4] border border-[#F5C2C0] text-[#A8281F] flex items-center justify-center shrink-0 mt-0.5">
                <FiAlertTriangle className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <h3
                  id="confirm-prompt-save-title"
                  className="font-['Bricolage_Grotesque',sans-serif] text-[1rem] font-bold text-[#15202C] m-0 leading-snug"
                >
                  Confirm AI Prompt Update
                </h3>
                <p className="text-[0.8rem] text-[#5A6777] leading-relaxed m-0">
                  You are adding or updating{" "}
                  <b className="text-[#15202C]">Additional Instructions</b> on top of the locked{" "}
                  <b className="text-[#15202C]">Main AI Prompt (Base Instructions &amp; Rules)</b>.
                  This will affect how AI reads and extracts data from screenshots. Are you sure you want to save this change?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#DCE1E8]">
              <button
                type="button"
                disabled={savingAi}
                onClick={() => setConfirmSaveOpen(false)}
                className="border border-[#DCE1E8] bg-white hover:border-[#5A6777] text-[#15202C] rounded-[6px] px-3 py-1.5 text-[0.8rem] font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingAi}
                onClick={handleConfirmSavePrompt}
                className="border border-[#9C6B12] bg-[#9C6B12] hover:brightness-105 text-white rounded-[6px] px-3.5 py-1.5 text-[0.8rem] font-semibold transition-all cursor-pointer shadow-xs disabled:opacity-50"
              >
                {savingAi ? "Saving..." : "Are you sure? Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
