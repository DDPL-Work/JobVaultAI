import { useState, useMemo, useCallback } from "react";
import { FiEye, FiFileText } from "react-icons/fi";
import ScreenshotItem from "./ScreenshotItem";
import PdfGroupViewerModal from "./PdfGroupViewerModal";
import {
  groupScreenshotsList,
  openPdfGroupInNewTab,
} from "./pdfGroupUtils";
import { ScreenshotsListSkeleton } from "../common/LoadingSkeletons";
import ErrorFallback from "../common/ErrorFallback";
import EmptyState from "../common/EmptyState";
import PaginationControls from "../common/PaginationControls";
import SafeImage from "../common/SafeImage";
import TruncatedText from "../common/TruncatedText";
import { PAGE_SIZE_OPTIONS } from "../../utils/pagination";

function PdfGroupRow({ group, onView, onDeleteGroup }) {
  const pages = group.pages || [];
  const total = pages.length;
  const firstPage = pages[0];

  const doneCount = pages.filter(
    (p) => p.stage === "saved" || p.stage === "failed"
  ).length;
  const failedCount = pages.filter(
    (p) =>
      p.stage === "failed" ||
      (typeof p.error === "string" && p.error.trim().length > 0)
  ).length;
  const inSheetCount = pages.filter(
    (p) =>
      Array.isArray(p.jobs) && p.jobs.some((j) => j.status === "synced")
  ).length;
  const reviewCount = pages.filter(
    (p) =>
      Array.isArray(p.jobs) && p.jobs.some((j) => j.status === "review")
  ).length;

  const isAllDone = doneCount === total;
  const progressRatio = total > 0 ? doneCount / total : 0;
  const filledSegments = Math.round(progressRatio * 5);

  return (
    <div className="grid grid-cols-[52px_minmax(0,1.25fr)_minmax(150px,0.9fr)_auto_auto] max-[900px]:grid-cols-[52px_minmax(0,1fr)_auto] gap-3 sm:gap-3.5 items-center max-[900px]:items-start px-3 sm:px-4 py-3 sm:py-2.5 border-b border-[#DCE1E8] last:border-b-0 hover:bg-[#F9FAFC]/80 transition-colors">
      {/* 1. First Page Thumbnail with PDF Tag (Opens PDF reader in new tab) */}
      <button
        type="button"
        onClick={() => openPdfGroupInNewTab(group)}
        title={`Open ${group.displayName} in new tab (${total} pages)`}
        className="relative w-[52px] h-[68px] rounded-[4px] border border-[#DCE1E8] bg-[#F6F7F9] overflow-hidden cursor-pointer shrink-0 flex items-center justify-center group"
      >
        <SafeImage
          src={firstPage?.image}
          alt={group.displayName}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
          fallbackClassName="w-full h-full"
        />
        <span className="absolute bottom-0 inset-x-0 bg-[#DC2626] text-white text-[0.55rem] font-bold tracking-wide text-center py-0.5 leading-none">
          PDF · {total}
        </span>
      </button>

      {/* 2. PDF Group Details */}
      <div className="min-w-0 flex flex-col justify-center">
        <div className="font-['IBM_Plex_Mono',monospace] text-[0.78rem] font-semibold text-[#15202C] truncate flex items-center gap-1.5">
          <FiFileText className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
          <button
            type="button"
            onClick={() => openPdfGroupInNewTab(group)}
            title={`Open ${group.displayName} in new tab (${total} pages)`}
            className="truncate text-left hover:text-[#9C6B12] hover:underline transition-colors cursor-pointer bg-transparent border-0 p-0 font-inherit"
          >
            {group.displayName}
          </button>
          <span className="text-[0.62rem] font-bold bg-[#FDF2F2] text-[#DC2626] border border-[#FCA5A5] rounded-[3px] px-1.5 py-0.2 shrink-0">
            {total} {total === 1 ? "Page" : "Pages"}
          </span>
        </div>
        <TruncatedText
          as="div"
          text={`${firstPage?.dateFormatted || ""} · ${
            firstPage?.origin || "Uploaded"
          } · Grouped PDF view`}
          className="text-[0.75rem] text-[#5A6777] mt-0.5 truncate"
        />
        {/* Compact Status Summary Pills */}
        {(inSheetCount > 0 || reviewCount > 0 || failedCount > 0) && (
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            {inSheetCount > 0 && (
              <span className="text-[0.65rem] font-semibold bg-[#DCF0E3] text-[#24734A] rounded-full px-2 py-0.2">
                {inSheetCount} In sheet
              </span>
            )}
            {reviewCount > 0 && (
              <span className="text-[0.65rem] font-semibold bg-[#FBEBCF] text-[#9A5B00] rounded-full px-2 py-0.2">
                {reviewCount} Review
              </span>
            )}
            {failedCount > 0 && (
              <span className="text-[0.65rem] font-semibold bg-[#F8DEDB] text-[#A8281F] rounded-full px-2 py-0.2">
                {failedCount} Failed
              </span>
            )}
          </div>
        )}
      </div>

      {/* 3. Overall Progress Bar */}
      <div className="max-[900px]:col-span-full max-[640px]:pl-0 min-[641px]:max-[900px]:pl-[66px] flex flex-col justify-center">
        <div className="grid grid-cols-5 gap-1 w-full max-w-[190px] max-[640px]:max-w-none">
          {[0, 1, 2, 3, 4].map((i) => {
            let stateClass = "bg-[#F6F7F9] border-[#DCE1E8]";
            if (failedCount > 0 && isAllDone && failedCount === total) {
              stateClass = "bg-[#A8281F] border-[#A8281F]";
            } else if (i < filledSegments) {
              stateClass = isAllDone
                ? "bg-[#24734A] border-[#24734A]"
                : "bg-[#9C6B12] border-[#9C6B12]";
            } else if (!isAllDone && i === filledSegments) {
              stateClass = "bg-[#9C6B12]/70 border-[#9C6B12] animate-pulse";
            }
            return (
              <i
                key={i}
                className={`h-[6px] rounded-[3px] border block transition-colors ${stateClass}`}
              />
            );
          })}
        </div>
        <span className="text-[0.74rem] text-[#5A6777] mt-1">
          {isAllDone
            ? `Done · ${total}/${total} pages processed`
            : `Processing · ${doneCount}/${total} pages`}
        </span>
      </div>

      {/* 4. View Action Button */}
      <div className="flex items-center justify-end min-[901px]:min-w-[205px] max-[900px]:col-span-full max-[640px]:pl-0 min-[641px]:max-[900px]:pl-[66px] max-[900px]:justify-start">
        <button
          type="button"
          onClick={() => onView(group)}
          className="inline-flex items-center gap-1.5 border border-[#9C6B12] bg-[#FAF4E8] hover:bg-[#9C6B12] text-[#9C6B12] hover:text-white rounded-[6px] px-3 py-1.5 text-[0.78rem] font-semibold transition-all cursor-pointer whitespace-nowrap shadow-xs"
        >
          <FiEye className="w-3.5 h-3.5 shrink-0" />
          <span>View</span>
        </button>
      </div>

      {/* 5. Delete Action Button (Exact match with ScreenshotItem) */}
      <div className="flex justify-end max-[900px]:col-start-3 max-[900px]:row-start-1 max-[900px]:self-start">
        <button
          type="button"
          onClick={() => onDeleteGroup?.(group)}
          className="w-[28px] h-[28px] border border-[#DCE1E8] rounded-[6px] bg-white hover:border-[#A8281F] hover:bg-[#F8DEDB]/30 text-[#A8281F] grid place-items-center transition-colors text-[0.8rem] cursor-pointer"
          title={`Remove ${group.displayName} (${total} ${total === 1 ? "page" : "pages"})`}
          aria-label={`Remove ${group.displayName}`}
        >
          ✕
        </button>
      </div>
    </div>
  );
}

export default function ScreenshotList({
  items = [],
  loading = false,
  error = null,
  queueInfo = "Queue is empty",
  pagination,
  currentPage = 1,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  onZoom,
  onDelete,
  onDeleteGroup,
  onRetry,
  onRefresh,
  onOpenJob,
  onShowError,
}) {
  const [activeGroupKey, setActiveGroupKey] = useState(null);
  const handleCloseGroupModal = useCallback(() => setActiveGroupKey(null), []);

  const groupedEntries = useMemo(() => groupScreenshotsList(items), [items]);

  // Paginate cleanly by grouped rows so 10 rows = 10 items (1 PDF = 1 row)
  const totalGrouped = groupedEntries.length;
  const effectivePageSize = Math.max(1, Number(pageSize) || 10);
  const totalPages = Math.max(1, Math.ceil(totalGrouped / effectivePageSize));
  const safePage = Math.min(totalPages, Math.max(1, Number(currentPage) || 1));
  const startIdx = (safePage - 1) * effectivePageSize;
  const visibleEntries = useMemo(
    () => groupedEntries.slice(startIdx, startIdx + effectivePageSize),
    [groupedEntries, startIdx, effectivePageSize]
  );

  const effectivePagination = useMemo(
    () => ({
      total: totalGrouped,
      page: safePage,
      page_size: effectivePageSize,
      totalPages,
      total_pages: totalPages,
      hasNext: safePage < totalPages,
      hasPrev: safePage > 1,
    }),
    [totalGrouped, safePage, effectivePageSize, totalPages]
  );

  const activeGroup = useMemo(() => {
    if (!activeGroupKey) return null;
    return (
      groupedEntries.find(
        (e) => e.type === "pdf-group" && e.groupKey === activeGroupKey
      ) || null
    );
  }, [activeGroupKey, groupedEntries]);

  return (
    <div
      id="recent-screenshots-list"
      className="w-full min-w-0 bg-white border border-[#DCE1E8] rounded-[8px] overflow-hidden shadow-[0_1px_2px_rgba(21,32,44,0.06)]"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 py-3 sm:py-3.5 border-b border-[#DCE1E8] flex-wrap">
        <h2 className="font-['Bricolage_Grotesque',sans-serif] text-[1.08rem] font-bold text-[#15202C] m-0">
          Recent screenshots
        </h2>
        <span className="text-[0.78rem] text-[#5A6777] select-none font-normal">
          {queueInfo}
        </span>
      </div>

      {/* List Content */}
      <div>
        {loading && items.length === 0 ? (
          <ScreenshotsListSkeleton rows={4} />
        ) : error && items.length === 0 ? (
          <div className="p-4">
            <ErrorFallback
              variant="screenshots"
              title="Could not load screenshots"
              message={error}
              onRetry={onRefresh}
            />
          </div>
        ) : visibleEntries.length > 0 ? (
          visibleEntries.map((entry) =>
            entry.type === "pdf-group" ? (
              <PdfGroupRow
                key={entry.key}
                group={entry}
                onView={(g) => setActiveGroupKey(g.groupKey)}
                onDeleteGroup={onDeleteGroup}
              />
            ) : (
              <ScreenshotItem
                key={entry.key}
                item={entry.item}
                onZoom={onZoom}
                onDelete={onDelete}
                onRetry={onRetry}
                onOpenJob={onOpenJob}
                onShowError={onShowError}
              />
            )
          )
        ) : (
          <EmptyState
            variant="screenshots"
            title="No screenshots yet"
            subtitle="Drop your first screenshots above or refresh to check for new uploads."
            actionLabel="Refresh list"
            onAction={onRefresh}
            actionLoading={loading}
          />
        )}
      </div>

      {/* Grouped Row Pagination Controls (Exact 10 rows per page) */}
      {(totalGrouped > 0 || pagination) && (
        <PaginationControls
          totalItems={effectivePagination.total}
          currentPage={effectivePagination.page}
          pageSize={effectivePageSize}
          totalPages={effectivePagination.totalPages}
          hasNext={effectivePagination.hasNext}
          hasPrev={effectivePagination.hasPrev}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          itemLabel="items"
          loading={loading}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}

      {/* Scrollable PDF Group Viewer Modal */}
      <PdfGroupViewerModal
        group={activeGroup}
        onClose={handleCloseGroupModal}
        onZoom={onZoom}
        onOpenJob={onOpenJob}
        onRetry={onRetry}
        onDelete={onDelete}
      />
    </div>
  );
}

