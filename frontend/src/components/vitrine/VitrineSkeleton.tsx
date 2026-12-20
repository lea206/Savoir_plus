import { SkeletonBlock } from '../shared/SkeletonBlock.tsx';

export function VitrineSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#000000] px-4 sm:px-8 py-6">
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="flex items-center justify-between py-2">
          <SkeletonBlock className="h-7 w-28" />
          <div className="hidden md:flex gap-6">
            <SkeletonBlock className="h-5 w-20" />
            <SkeletonBlock className="h-5 w-20" />
            <SkeletonBlock className="h-5 w-20" />
          </div>
          <SkeletonBlock className="h-10 w-32 rounded-xl" />
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-center pt-4">
          <div className="lg:col-span-6 space-y-5">
            <SkeletonBlock className="h-4 w-36" />
            <SkeletonBlock className="h-12 w-full max-w-lg" />
            <SkeletonBlock className="h-12 w-4/5 max-w-md" />
            <SkeletonBlock className="h-5 w-3/4 max-w-md" />
            <div className="flex gap-3 pt-2">
              <SkeletonBlock className="h-11 w-44 rounded-xl" />
              <SkeletonBlock className="h-11 w-36 rounded-xl" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <SkeletonBlock className="aspect-[16/10] w-full rounded-2xl" />
          </div>
        </div>

        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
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
  );
}
