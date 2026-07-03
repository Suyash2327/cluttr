export function Skel({ className = "" }: { className?: string }) {
  return <div className={`animate-shimmer rounded-lg ${className}`} />;
}

export function HabitCardSkeleton() {
  return (
    <div className="clay flex flex-col gap-4 p-5">
      <div className="flex items-center gap-3">
        <Skel className="h-12 w-12 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skel className="h-4 w-2/3" />
          <Skel className="h-3 w-1/2" />
        </div>
      </div>
      <Skel className="h-6 w-32 rounded-full" />
      <div className="flex justify-center py-1">
        <Skel className="h-32 w-32 rounded-full" />
      </div>
      <Skel className="h-11 w-full rounded-xl" />
    </div>
  );
}
