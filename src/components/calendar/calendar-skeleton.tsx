import type { CSSProperties } from "react";

import { CalendarStage } from "@/components/calendar/calendar-stage";
import { AppPageFrame } from "@/components/shared/app-page-frame";
import { cn } from "@/lib/utils";
import type { CalendarView } from "@/types/calendar";

function Bone({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn("imx-skeleton-bone", className)}
      style={style}
      aria-hidden="true"
    />
  );
}

function MonthSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border/60">
      <div className="grid grid-cols-7 border-b border-border/50">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="flex justify-center py-2">
            <Bone className="h-2.5 w-8" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {Array.from({ length: 35 }).map((_, i) => (
          <div
            key={i}
            className="flex min-h-[5.5rem] flex-col border-r border-b border-border/40 p-1.5 last:border-r-0 sm:min-h-[6.75rem]"
          >
            <Bone className="mx-auto size-7 rounded-full sm:ml-auto sm:mr-0" />
            {i % 3 === 0 ? <Bone className="mt-2 h-3.5 w-full rounded" /> : null}
            {i % 5 === 0 ? <Bone className="mt-1 h-3.5 w-4/5 rounded" /> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function TimeGridSkeleton({ columns }: { columns: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/60">
      <div
        className="grid border-b border-border/50"
        style={{
          gridTemplateColumns: `3.5rem repeat(${columns}, minmax(0, 1fr))`,
        }}
      >
        <div />
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1 py-2">
            <Bone className="h-2.5 w-8" />
            <Bone className="size-8 rounded-full" />
          </div>
        ))}
      </div>
      <div
        className="grid border-b border-border/50"
        style={{
          gridTemplateColumns: `3.5rem repeat(${columns}, minmax(0, 1fr))`,
        }}
      >
        <div className="py-2" />
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="min-h-10 p-1">
            {i % 2 === 0 ? <Bone className="h-4 w-full rounded" /> : null}
          </div>
        ))}
      </div>
      <div className="max-h-[min(68vh,42rem)] overflow-hidden">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `3.5rem repeat(${columns}, minmax(0, 1fr))`,
            height: 24 * 48,
          }}
        >
          <div className="border-r border-border/40" />
          {Array.from({ length: columns }).map((_, col) => (
            <div key={col} className="relative border-r border-border/40 last:border-r-0">
              {Array.from({ length: 24 }).map((_, hour) => (
                <div
                  key={hour}
                  className="border-b border-border/30"
                  style={{ height: 48 }}
                />
              ))}
              {col === 0 ? (
                <Bone
                  className="absolute left-1 right-1 rounded-md"
                  style={{ top: 9 * 48, height: 72 }}
                />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CalendarSkeletonBody({ view }: { view: CalendarView }) {
  return (
    <>
      <div className="cal-toolbar flex flex-wrap items-center gap-2 sm:gap-3">
        <Bone className="h-9 w-16 rounded-full" />
        <Bone className="size-9 rounded-full" />
        <Bone className="size-9 rounded-full" />
        <Bone className="h-7 w-40 flex-1 sm:w-48" />
        <Bone className="h-9 w-36 rounded-lg" />
        <Bone className="h-9 w-24 rounded-full" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(17.5rem,20rem)]">
        {view === "month" ? (
          <MonthSkeleton />
        ) : (
          <TimeGridSkeleton columns={view === "day" ? 1 : 7} />
        )}

        <aside className="min-h-[22rem] overflow-hidden rounded-xl border border-border/60 xl:min-h-[min(70vh,40rem)]">
          <div className="space-y-2 border-b border-border/50 px-4 py-3.5">
            <Bone className="h-3 w-16" />
            <Bone className="h-5 w-36" />
          </div>
          <div className="space-y-3 px-4 py-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Bone key={i} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}

export function CalendarSkeleton({
  view = "month",
}: {
  view?: CalendarView;
}) {
  return (
    <div
      className="imx-skeleton calendar-skeleton"
      role="status"
      aria-live="polite"
      aria-label="Loading calendar"
    >
      <AppPageFrame className="cal-page md:!gap-4 lg:!gap-5">
        <CalendarStage>
          <CalendarSkeletonBody view={view} />
        </CalendarStage>
      </AppPageFrame>
    </div>
  );
}
