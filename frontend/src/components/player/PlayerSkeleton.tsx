import { SkeletonBlock } from '../shared/SkeletonBlock.tsx';

export function PlayerSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-8 py-6 space-y-6">
      <SkeletonBlock className="h-5 w-52" />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          <SkeletonBlock className="aspect-video w-full rounded-2xl" />
          <SkeletonBlock className="h-8 w-3/4" />
          <SkeletonBlock className="h-4 w-1/2" />
          <div className="flex gap-3">
            <SkeletonBlock className="h-10 w-32 rounded-xl" />
            <SkeletonBlock className="h-10 w-44 rounded-xl" />
          </div>
        </div>
        <div className="lg:col-span-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <SkeletonBlock key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
