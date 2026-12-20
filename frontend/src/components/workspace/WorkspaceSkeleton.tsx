import { SkeletonBlock } from '../shared/SkeletonBlock.tsx';

export function WorkspaceSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#000000] px-4 sm:px-8 py-6">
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
            <div className="flex items-center gap-2.5">
              <SkeletonBlock className="h-11 flex-1 rounded-xl" />
              <SkeletonBlock className="h-11 w-28 rounded-xl" />
            </div>
            <div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="space-y-3">
                  <SkeletonBlock className="aspect-video w-full rounded-xl" />
                  <div className="flex items-start gap-3">
                    <SkeletonBlock className="h-9 w-9 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-2 pt-0.5">
                      <SkeletonBlock className="h-4 w-5/6" />
                      <SkeletonBlock className="h-3.5 w-3/5" />
                      <SkeletonBlock className="h-3 w-2/5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
