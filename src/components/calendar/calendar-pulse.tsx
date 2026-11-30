import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

import { calendarHref } from "@/lib/calendar";
import {
  addDays,
  addMonths,
  formatMonthYear,
  parseDateString,
  startOfMonth,
  toDateString,
} from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import type { CalendarView } from "@/types/calendar";

type CalendarPulseProps = {
  view: CalendarView;
  date: string;
};

const VIEW_OPTIONS: CalendarView[] = ["month", "week", "day"];

function stepDate(view: CalendarView, date: string, direction: -1 | 1) {
  const anchor = parseDateString(date);
  if (view === "month") {
    return toDateString(addMonths(startOfMonth(anchor), direction));
  }
  if (view === "week") {
    return toDateString(addDays(anchor, direction * 7));
  }
  return toDateString(addDays(anchor, direction));
}

/** Quiet toolbar: Today · arrows · title · view · Create */
export function CalendarPulse({ view, date }: CalendarPulseProps) {
  const anchor = parseDateString(date);
  const today = toDateString(new Date());
  const prev = stepDate(view, date, -1);
  const next = stepDate(view, date, 1);

  return (
    <header className="cal-toolbar flex flex-wrap items-center gap-x-1 gap-y-2 sm:gap-x-2">
      <Link
        href={calendarHref(view, today)}
        className="inline-flex h-8 items-center rounded-md px-2.5 text-sm text-foreground/80 transition-colors hover:bg-muted/70 hover:text-foreground"
      >
        Today
      </Link>

      <div className="flex items-center">
        <Link
          href={calendarHref(view, prev)}
          aria-label="Previous"
          className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
        >
          <ChevronLeft className="size-4" strokeWidth={1.75} />
        </Link>
        <Link
          href={calendarHref(view, next)}
          aria-label="Next"
          className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
        >
          <ChevronRight className="size-4" strokeWidth={1.75} />
        </Link>
      </div>

      <h2 className="min-w-0 flex-1 text-lg font-medium tracking-tight text-foreground sm:text-xl">
        {formatMonthYear(anchor)}
      </h2>

      <div
        className="inline-flex h-8 items-center gap-0.5"
        role="group"
        aria-label="Calendar view"
      >
        {VIEW_OPTIONS.map((item) => (
          <Link
            key={item}
            href={calendarHref(item, date)}
            className={cn(
              "rounded-md px-2.5 py-1 text-sm capitalize transition-colors",
              view === item
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item}
          </Link>
        ))}
      </div>

      <Link
        href={calendarHref(view, date, { compose: true })}
        className="inline-flex h-8 items-center gap-1 rounded-md bg-foreground px-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
      >
        <Plus className="size-3.5" strokeWidth={2.25} />
        Create
      </Link>
    </header>
  );
}
