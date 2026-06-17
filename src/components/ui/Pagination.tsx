import * as React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/utils/formatters";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
  showEdges?: boolean;
  siblingCount?: number;
}

function generatePages(
  currentPage: number,
  totalPages: number,
  siblingCount: number
): (number | "ellipsis")[] {
  const totalNumbers = siblingCount * 2 + 5;

  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
  const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

  const shouldShowLeftEllipsis = leftSiblingIndex > 2;
  const shouldShowRightEllipsis = rightSiblingIndex < totalPages - 1;

  const firstPageIndex = 1;
  const lastPageIndex = totalPages;

  if (!shouldShowLeftEllipsis && shouldShowRightEllipsis) {
    const leftItemCount = 3 + 2 * siblingCount;
    const leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
    return [...leftRange, "ellipsis", totalPages];
  }

  if (shouldShowLeftEllipsis && !shouldShowRightEllipsis) {
    const rightItemCount = 3 + 2 * siblingCount;
    const rightRange = Array.from(
      { length: rightItemCount },
      (_, i) => totalPages - rightItemCount + 1 + i
    );
    return [firstPageIndex, "ellipsis", ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSiblingIndex - leftSiblingIndex + 1 },
    (_, i) => leftSiblingIndex + i
  );

  return [firstPageIndex, "ellipsis", ...middleRange, "ellipsis", lastPageIndex];
}

const PaginationButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    isActive?: boolean;
    isDisabled?: boolean;
  }
>(({ className, isActive, isDisabled, children, ...props }, ref) => (
  <button
    ref={ref}
    disabled={isDisabled}
    aria-current={isActive ? "page" : undefined}
    className={cn(
      "inline-flex items-center justify-center min-w-[40px] h-10 px-3 rounded-xl text-sm font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2",
      isActive
        ? "bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-sm"
        : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300",
      isDisabled && "opacity-40 cursor-not-allowed hover:bg-white hover:border-slate-200",
      className
    )}
    {...props}
  >
    {children}
  </button>
));
PaginationButton.displayName = "PaginationButton";

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  className,
  showEdges = true,
  siblingCount = 1,
}) => {
  const pages = React.useMemo(
    () => generatePages(currentPage, totalPages, siblingCount),
    [currentPage, totalPages, siblingCount]
  );

  if (totalPages <= 0) return null;

  return (
    <nav
      className={cn("inline-flex items-center gap-1.5", className)}
      role="navigation"
      aria-label="分页导航"
    >
      {showEdges && (
        <PaginationButton
          onClick={() => onPageChange(1)}
          isDisabled={currentPage === 1}
          aria-label="第一页"
        >
          <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
        </PaginationButton>
      )}
      <PaginationButton
        onClick={() => onPageChange(currentPage - 1)}
        isDisabled={currentPage === 1}
        aria-label="上一页"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </PaginationButton>

      {pages.map((page, index) =>
        page === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            className="inline-flex items-center justify-center min-w-[40px] h-10 text-slate-400 select-none"
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <PaginationButton
            key={page}
            isActive={page === currentPage}
            onClick={() => onPageChange(page)}
          >
            {page}
          </PaginationButton>
        )
      )}

      <PaginationButton
        onClick={() => onPageChange(currentPage + 1)}
        isDisabled={currentPage === totalPages}
        aria-label="下一页"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </PaginationButton>
      {showEdges && (
        <PaginationButton
          onClick={() => onPageChange(totalPages)}
          isDisabled={currentPage === totalPages}
          aria-label="最后一页"
        >
          <ChevronsRight className="h-4 w-4" aria-hidden="true" />
        </PaginationButton>
      )}
    </nav>
  );
};

Pagination.displayName = "Pagination";

export { Pagination };
