"use client";

import Image from "next/image";
import Link from "next/link";

import { QuickCaptureTrigger } from "@/components/capture/quick-capture-trigger";
import { HeaderAccount } from "@/components/layout/header-account";
import { DeferredSearchDialog } from "@/components/search/deferred-search-dialog";
import { cn } from "@/lib/utils";

type HeaderProps = {
  title: string;
  description?: string;
  /**
   * Quiet top bar when the page hero already shows the display title.
   */
  chrome?: boolean;
};

/**
 * Standard app top bar (Linear / Notion / Todoist):
 * page title left · search + capture + account right.
 */
export function Header({ title, description, chrome = false }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 mx-2 mt-2 mb-4 flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-border/40 bg-background/75 px-4 py-2 shadow-sm backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 md:mx-5 md:mt-4 md:mb-6 md:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <Link
          href="/dashboard"
          prefetch
          className="relative size-7 shrink-0 overflow-hidden rounded-md border border-border/50 bg-foreground/5 outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          aria-label="IMX OS home"
        >
          <Image
            src="/imx-logo-64.png"
            alt=""
            fill
            priority
            sizes="28px"
            className="object-cover"
          />
        </Link>

        <div className="min-w-0">
          <h1
            className={cn(
              "truncate",
              chrome
                ? "text-xs font-medium text-muted-foreground"
                : "text-base font-semibold tracking-tight",
            )}
          >
            {title}
          </h1>
          {description ? (
            <p
              className={cn(
                "hidden truncate text-muted-foreground sm:block",
                chrome ? "mt-0.5 text-[11px]" : "text-sm",
              )}
            >
              {description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <div
          role="group"
          aria-label="Search and capture"
          className="flex items-center gap-1 rounded-xl border border-border/45 bg-card/45 p-1"
        >
          <DeferredSearchDialog />
          <QuickCaptureTrigger />
        </div>
        <span className="h-6 w-px bg-border/60" aria-hidden="true" />
        <HeaderAccount />
      </div>
    </header>
  );
}
