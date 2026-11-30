import Link from "next/link";

import {
  calendarHref,
  compareEventsByTime,
  formatEventTimeShort,
} from "@/lib/calendar";
import { cn } from "@/lib/utils";
import type {
  CalendarData,
  CalendarDayItems,
  CalendarView,
} from "@/types/calendar";
import type { CalendarDay } from "@/lib/date-utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_SHORT = ["S", "M", "T", "W", "T", "F", "S"];

type CalendarGridProps = {
  view: CalendarView;
  selectedDate: string;
  days: CalendarDay[];
  data: CalendarData;
};

type Chip = {
  id: string;
  label: string;
  kind: "event" | "task" | "journal";
  meta?: string | null;
  timeLabel?: string | null;
};

function chipsFor(items: CalendarDayItems | undefined): Chip[] {
  if (!items) return [];
  const events = [...items.events].sort(compareEventsByTime).map((event) => ({
    id: event.id,
    label: event.title,
    kind: "event" as const,
    meta: event.start_time,
    timeLabel: formatEventTimeShort(event),
  }));
  const tasks = [...items.tasks]
    .filter((task) => !task.completed)
    .map((task) => ({
      id: task.id,
      label: task.title,
      kind: "task" as const,
      meta: null as string | null,
      timeLabel: null as string | null,
    }));
  const journals = items.journals.map((note) => ({
    id: note.id,
    label: note.title,
    kind: "journal" as const,
    meta: null as string | null,
    timeLabel: null as string | null,
  }));
  return [...events, ...tasks, ...journals];
}

function EventChip({ chip }: { chip: Chip }) {
  return (
    <span
      className={cn(
        "cal-chip flex min-w-0 items-baseline gap-1 truncate px-1.5 py-0.5 text-left text-[10px] font-medium leading-tight",
        chip.kind === "event" && "cal-chip-event",
        chip.kind === "task" && "cal-chip-task",
        chip.kind === "journal" && "cal-chip-journal",
      )}
    >
      {chip.kind === "event" && chip.timeLabel ? (
        <span className="shrink-0 tabular-nums opacity-70">{chip.timeLabel}</span>
      ) : null}
      <span className="min-w-0 truncate">{chip.label}</span>
    </span>
  );
}

/** Month chip grid — hairline cells, quiet chips. */
export function CalendarGrid({
  view,
  selectedDate,
  days,
  data,
}: CalendarGridProps) {
  return (
    <div className="cal-grid overflow-hidden rounded-lg border">
      <div className="grid grid-cols-7 border-b border-[var(--cal-line-strong)]">
        {WEEKDAYS.map((day, i) => (
          <div
            key={day}
            className="px-1 py-1.5 text-center text-[11px] font-medium text-muted-foreground sm:px-2"
          >
            <span className="sm:hidden">{WEEKDAYS_SHORT[i]}</span>
            <span className="hidden sm:inline">{day}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 auto-rows-fr">
        {days.map((day) => {
          const items = data.days[day.date];
          const selected = day.date === selectedDate;
          const allChips = chipsFor(items);
          const chips = allChips.slice(0, 3);
          const extra = Math.max(allChips.length - 3, 0);

          return (
            <Link
              key={day.date}
              href={calendarHref(view, day.date)}
              className={cn(
                "cal-cell group relative flex flex-col border-r border-b border-[var(--cal-line)] p-1 transition-colors last:border-r-0 sm:p-1.5",
                "min-h-[5.25rem] sm:min-h-[6.5rem] md:min-h-[7.25rem]",
                !day.inCurrentMonth && "text-muted-foreground/55",
                selected && "cal-cell-selected z-1",
                !selected && "hover:bg-muted/20",
              )}
              data-today={day.isToday ? "true" : undefined}
              data-selected={selected ? "true" : undefined}
            >
              <div className="mb-1 flex justify-start">
                <span
                  className={cn(
                    "inline-flex size-6 items-center justify-center rounded-full text-xs tabular-nums sm:size-7",
                    day.isToday && "cal-day-today font-medium",
                    selected &&
                      !day.isToday &&
                      "bg-muted font-medium text-foreground",
                    !day.isToday &&
                      !selected &&
                      day.inCurrentMonth &&
                      "text-foreground/85",
                  )}
                >
                  {day.day}
                </span>
              </div>

              <div className="flex min-h-0 flex-1 flex-col gap-px overflow-hidden">
                {chips.map((chip) => (
                  <EventChip key={`${chip.kind}-${chip.id}`} chip={chip} />
                ))}
                {extra > 0 ? (
                  <span className="px-1 pt-0.5 text-[10px] text-muted-foreground">
                    +{extra} more
                  </span>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
