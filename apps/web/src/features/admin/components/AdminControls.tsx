import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";

export function AdminSearch({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative min-w-0 flex-1 sm:max-w-sm">
      <Search className="absolute top-2.5 left-3 size-4 text-copy-500" />
      <Input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        className="pl-9"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function PagedList<T>({
  rows,
  children,
  empty,
}: {
  rows: T[];
  children: (items: T[], offset: number) => ReactNode;
  empty: string;
}) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  if (!rows.length)
    return (
      <p
        role="status"
        className="rounded-xl border border-dashed p-10 text-center text-sm text-copy-500"
      >
        {empty}
      </p>
    );
  const pages = Math.ceil(rows.length / size),
    current = Math.min(page, pages),
    start = (current - 1) * size;
  return (
    <>
      {children(rows.slice(start, start + size), start)}
      <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs text-copy-600">
        <span aria-live="polite">
          {start + 1}–{Math.min(start + size, rows.length)} of {rows.length}
        </span>
        <div className="flex items-center gap-2">
          <select
            aria-label="Rows per page"
            value={size}
            onChange={(e) => {
              setSize(Number(e.target.value));
              setPage(1);
            }}
            className="h-8 rounded-md border bg-surface px-1"
          >
            {[10, 25, 50].map((n) => (
              <option key={n} value={n}>
                {n} rows
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            size="sm"
            aria-label="Previous page"
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
          >
            <ChevronLeft />
          </Button>
          {current} / {pages}
          <Button
            variant="outline"
            size="sm"
            aria-label="Next page"
            disabled={current === pages}
            onClick={() => setPage(current + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </footer>
    </>
  );
}

export function ConfirmAction({
  title,
  description,
  action,
  close,
  confirm,
}: {
  title: string;
  description: string;
  action: string;
  close: () => void;
  confirm: () => void;
}) {
  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <AlertDialogContent className="max-w-[min(28rem,92vw)] rounded-xl">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={confirm}>{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
