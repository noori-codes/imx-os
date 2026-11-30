"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type DashboardAtmosphereProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Full-bleed desk — atmosphere wash spans the whole page height.
 */
export function DashboardAtmosphere({
  children,
  className,
}: DashboardAtmosphereProps) {
  return (
    <div
      className={cn(
        "dash-page-frame flex w-full min-w-0 max-w-none flex-1 flex-col",
        "gap-[var(--page-gap)] px-4 pt-3 pb-[calc(1.25rem+var(--mobile-tab-h))] sm:px-5",
        "md:gap-8 md:px-6 md:pt-4 md:pb-8",
        "lg:px-8 lg:pt-5 lg:pb-10",
        className,
      )}
    >
      <div className="dash-page-atmosphere flex-1">
        <div className="dash-page-wash" aria-hidden="true" />
        <div className="dash-page-content gap-[var(--page-gap)] md:gap-8">
          {children}
        </div>
      </div>
    </div>
  );
}
