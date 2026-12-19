import { Loader2, AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';

export function LoadingSpinner({
  label = 'Loading...',
  className = 'py-16',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-[#71717A] ${className}`}>
      <Loader2 className="h-6 w-6 animate-spin text-[#18181B]" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
    >
      <div className="flex items-center gap-2.5">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full border border-red-300 bg-white px-3.5 py-1 text-xs font-semibold text-red-800 transition hover:bg-red-100"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-[#E4E2DC] bg-white"
        >
          <div className="aspect-square animate-pulse bg-[#EAE8E3]" />
          <div className="space-y-2.5 p-4">
            <div className="h-3 w-1/3 animate-pulse rounded bg-[#EAE8E3]" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-[#EAE8E3]" />
            <div className="h-4 w-1/4 animate-pulse rounded bg-[#EAE8E3]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D6D3CB] bg-white px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F4F3F0] text-zinc-500">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-bold text-[#18181B]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[#71717A]">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

