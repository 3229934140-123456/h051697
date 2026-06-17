import * as React from "react";
import { cn } from "@/utils/formatters";

export interface TableProps
  extends React.HTMLAttributes<HTMLTableElement> {}

const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, ...props }, ref) => (
    <div className="w-full overflow-auto rounded-2xl border border-slate-200/80">
      <table
        ref={ref}
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  )
);
Table.displayName = "Table";

export interface TableHeaderProps
  extends React.HTMLAttributes<HTMLTableSectionElement> {}

const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ className, ...props }, ref) => (
    <thead
      ref={ref}
      className={cn(
        "[&_tr]:border-b bg-slate-50/80",
        className
      )}
      {...props}
    />
  )
);
TableHeader.displayName = "TableHeader";

export interface TableRowProps
  extends React.HTMLAttributes<HTMLTableRowElement> {}

const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        "border-b border-slate-100 transition-colors hover:bg-teal-50/40 data-[state=selected]:bg-slate-50",
        className
      )}
      {...props}
    />
  )
);
TableRow.displayName = "TableRow";

export interface TableCellProps
  extends React.TdHTMLAttributes<HTMLTableCellElement> {
  isHeader?: boolean;
}

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, isHeader = false, ...props }, ref) => {
    const Comp: React.ElementType = isHeader ? "th" : "td";
    return (
      <Comp
        ref={ref}
        className={cn(
          "px-4 py-3 align-middle",
          isHeader
            ? "h-11 text-xs font-semibold text-slate-600 uppercase tracking-wider text-left"
            : "text-slate-700",
          className
        )}
        {...props}
      />
    );
  }
);
TableCell.displayName = "TableCell";

export { Table, TableHeader, TableRow, TableCell };
