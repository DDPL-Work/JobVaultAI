import ScreenshotItem from "./ScreenshotItem";
import { ScreenshotsListSkeleton } from "../common/LoadingSkeletons";
import ErrorFallback from "../common/ErrorFallback";
import EmptyState from "../common/EmptyState";
import PaginationControls from "../common/PaginationControls";
import { PAGE_SIZE_OPTIONS } from "../../utils/pagination";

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
  onRetry,
  onRefresh,
  onOpenJob,
  onShowError,
}) {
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
        ) : items.length > 0 ? (
          items.map((item) => (
            <ScreenshotItem
              key={item.id}
              item={item}
              onZoom={onZoom}
              onDelete={onDelete}
              onRetry={onRetry}
              onOpenJob={onOpenJob}
              onShowError={onShowError}
            />
          ))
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

      {/* Server-Side Pagination Controls */}
      {pagination && (
        <PaginationControls
          totalItems={pagination.total}
          currentPage={pagination.page ?? currentPage}
          pageSize={pageSize}
          totalPages={pagination.totalPages ?? pagination.total_pages}
          hasNext={pagination.hasNext ?? pagination.has_next}
          hasPrev={pagination.hasPrev ?? pagination.has_prev}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          itemLabel="screenshots"
          loading={loading}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </div>
  );
}

