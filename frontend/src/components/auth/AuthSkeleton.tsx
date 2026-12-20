import { SkeletonBlock } from '../shared/SkeletonBlock.tsx';

export function AuthSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#000000] flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid lg:grid-cols-2 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] overflow-hidden">
        <SkeletonBlock className="hidden lg:block min-h-[540px] rounded-none" />
        <div className="p-8 sm:p-10 space-y-6">
          <SkeletonBlock className="h-7 w-24" />
          <SkeletonBlock className="h-9 w-56" />
          <div className="space-y-4 pt-2">
            <SkeletonBlock className="h-11 w-full rounded-xl" />
            <SkeletonBlock className="h-11 w-full rounded-xl" />
            <SkeletonBlock className="h-11 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
