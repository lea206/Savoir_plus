export function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      className={`skeleton-shimmer rounded-lg bg-neutral-200/80 dark:bg-neutral-800/80 ${className}`}
      aria-hidden="true"
    />
  );
}
