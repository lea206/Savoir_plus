import { SkeletonBlock } from '../shared/SkeletonBlock.tsx';

export function WorkspaceSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0E14] px-4 sm:px-8 py-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex items-center justify-between gap-4">
          <SkeletonBlock className="h-8 w-28" />
          <SkeletonBlock className="h-10 w-64 rounded-xl hidden sm:block" />
          <SkeletonBlock className="h-10 w-36 rounded-xl" />
        </div>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-3 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <SkeletonBlock key={i} className="h-11 w-full rounded-xl" />
            ))}
          </div>
          <div className="lg:col-span-9 space-y-6">
            <SkeletonBlock className="h-52 w-full rounded-2xl" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-4 space-y-3"
                >
                  <SkeletonBlock className="aspect-video w-full rounded-xl" />
                  <SkeletonBlock className="h-4 w-24" />
                  <SkeletonBlock className="h-5 w-4/5" />
                  <SkeletonBlock className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
