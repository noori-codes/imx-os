import { DashboardAtmosphere } from "@/components/dashboard/dashboard-atmosphere";
import { cn } from "@/lib/utils";

function Bone({ className }: { className?: string }) {
  return <div className={cn("imx-skeleton-bone", className)} aria-hidden="true" />;
}

function PanelHeader() {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-5">
      <div className="space-y-2">
        <Bone className="h-4 w-24" />
        <Bone className="h-3 w-28 opacity-55" />
      </div>
      <Bone className="h-3 w-14" />
    </div>
  );
}

function DashboardSkeletonBody() {
  return (
    <>
      <section className="dash-desk-top">
        <header className="dash-masthead">
          <div className="dash-masthead-top">
            <div className="min-w-0 flex-1 space-y-2">
              <Bone className="h-3 w-36" />
              <Bone className="h-10 w-80 max-w-full" />
              <Bone className="h-3.5 w-56 max-w-full opacity-55" />
            </div>
            <div className="flex gap-2">
              <Bone className="h-10 w-28 rounded-xl" />
              <Bone className="h-10 w-22 rounded-xl" />
            </div>
          </div>
        </header>

        <div className="dash-kpis">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="dash-kpi">
              <Bone className="h-2.5 w-12" />
              <Bone className="h-5 w-14" />
              <Bone className="h-2.5 w-16 opacity-55" />
            </div>
          ))}
        </div>
      </section>

      <section className="dash-desk-mid">
        <div className="dash-week">
          <div className="dash-week-head">
            <div className="space-y-2">
              <Bone className="h-2.5 w-14" />
              <Bone className="h-4 w-28" />
              <Bone className="h-3 w-40 opacity-55" />
            </div>
            <Bone className="h-3 w-16" />
          </div>
          <Bone className="dash-week-rechart rounded-xl" />
        </div>
        <div className="dash-desk-mid-side">
          <div className="dash-plan space-y-3 px-4 py-4 sm:px-5">
            <Bone className="h-2.5 w-20" />
            <Bone className="h-4 w-36" />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Bone key={i} className="h-8 w-24 rounded-full" />
              ))}
            </div>
            <Bone className="h-9 w-28 rounded-xl" />
          </div>
        </div>
      </section>

      <section className="dash-desk-board">
        <div className="dash-desk-today">
          <section className="dash-panel dash-today flex h-full min-h-72 flex-col">
            <PanelHeader />
            <div className="space-y-2.5 px-4 py-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Bone key={i} className="h-11 w-full rounded-xl" />
              ))}
            </div>
          </section>
        </div>
        <div className="dash-desk-side">
          <section className="dash-panel dash-habits flex min-h-40 flex-col">
            <PanelHeader />
            <div className="flex flex-wrap gap-3 px-5 pb-5 pt-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <Bone key={i} className="size-10 rounded-full" />
              ))}
            </div>
          </section>
          <section className="dash-panel dash-spot-panel min-h-28">
            <div className="flex h-full flex-col justify-between gap-4 px-5 py-4">
              <div className="space-y-2">
                <Bone className="h-2.5 w-16" />
                <Bone className="h-4 w-40" />
                <Bone className="h-3 w-24 opacity-55" />
              </div>
              <Bone className="h-8 w-20 rounded-lg" />
            </div>
          </section>
        </div>
      </section>
    </>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="dashboard-skeleton" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading dashboard</span>
      <DashboardAtmosphere>
        <DashboardSkeletonBody />
      </DashboardAtmosphere>
    </div>
  );
}
