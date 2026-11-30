"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  CAL_HOUR_PX,
  CAL_HOURS,
  calendarHref,
  formatHourLabel,
  layoutOverlappingEvents,
  minutesToTime,
} from "@/lib/calendar";
import { toDateString } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import type { CalendarData, CalendarView } from "@/types/calendar";
import type { CalendarDay } from "@/lib/date-utils";

type CalendarTimeGridProps = {
  view: Extract<CalendarView, "week" | "day">;
  selectedDate: string;
  days: CalendarDay[];
  data: CalendarData;
};

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function currentMinutes() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export function CalendarTimeGrid({
  view,
  selectedDate,
  days,
  data,
}: CalendarTimeGridProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [nowMinutes, setNowMinutes] = useState(currentMinutes);
  const isDay = view === "day";
  const todayStr = useMemo(() => toDateString(new Date()), []);

  const hasAllDay = useMemo(
    () =>
      days.some((day) => {
        const items = data.days[day.date];
        if (!items) return false;
        return (
          items.events.some((event) => !event.start_time) ||
          items.tasks.some((task) => !task.completed) ||
          items.journals.length > 0
        );
      }),
    [days, data.days],
  );

  useEffect(() => {
    const id = window.setInterval(() => setNowMinutes(currentMinutes()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = Math.max(0, ((nowMinutes - 60) / 60) * CAL_HOUR_PX);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hours = useMemo(
    () => Array.from({ length: CAL_HOURS }, (_, hour) => hour),
    [],
  );

  const columns = `3.25rem repeat(${days.length}, minmax(0, 1fr))`;

  return (
    <div className="cal-time-grid overflow-hidden rounded-lg border">
      <div
        className="cal-time-header grid border-b border-[var(--cal-line-strong)]"
        style={{ gridTemplateColumns: columns }}
      >
        <div />
        {days.map((day) => {
          const selected = day.date === selectedDate;
          const weekday =
            WEEKDAY_SHORT[new Date(`${day.date}T12:00:00`).getDay()];
          return (
            <Link
              key={day.date}
              href={calendarHref(view, day.date)}
              className={cn(
                "flex flex-col items-center gap-0.5 px-1 py-2 transition-colors hover:bg-muted/25",
                selected && !day.isToday && "bg-muted/30",
              )}
            >
              <span className="text-[11px] font-medium text-muted-foreground">
                {weekday}
              </span>
              <span
                className={cn(
                  "inline-flex size-7 items-center justify-center rounded-full text-sm tabular-nums",
                  day.isToday && "cal-day-today font-medium",
                  selected && !day.isToday && "font-medium text-foreground",
                  !day.isToday && !selected && "text-foreground/85",
                )}
              >
                {day.day}
              </span>
            </Link>
          );
        })}
      </div>

      {hasAllDay ? (
        <div
          className="cal-allday grid border-b border-[var(--cal-line-strong)]"
          style={{ gridTemplateColumns: columns }}
        >
          <div className="px-1.5 py-1.5 text-right text-[10px] text-muted-foreground">
            All day
          </div>
          {days.map((day) => {
            const items = data.days[day.date];
            const allDayEvents =
              items?.events.filter((event) => !event.start_time) ?? [];
            const tasks = items?.tasks.filter((task) => !task.completed) ?? [];
            const journals = items?.journals ?? [];

            return (
              <div
                key={day.date}
                className="flex min-h-8 flex-col gap-px border-l border-[var(--cal-line)] p-0.5"
              >
                {allDayEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={`${calendarHref(view, day.date)}#event-${event.id}`}
                    className="cal-chip cal-chip-event truncate px-1.5 py-0.5 text-[10px] font-medium"
                  >
                    {event.title}
                  </Link>
                ))}
                {tasks.slice(0, isDay ? 6 : 2).map((task) => (
                  <Link
                    key={task.id}
                    href={calendarHref(view, day.date)}
                    className="cal-chip cal-chip-task truncate px-1.5 py-0.5 text-[10px] font-medium"
                  >
                    {task.title}
                  </Link>
                ))}
                {journals.slice(0, 1).map((note) => (
                  <Link
                    key={note.id}
                    href={`/notes/${note.id}`}
                    className="cal-chip cal-chip-journal truncate px-1.5 py-0.5 text-[10px] font-medium"
                  >
                    {note.title}
                  </Link>
                ))}
              </div>
            );
          })}
        </div>
      ) : null}

      <div
        ref={scrollRef}
        className="cal-time-scroll max-h-[min(70vh,44rem)] overflow-y-auto overflow-x-hidden"
      >
        <div
          className="relative grid"
          style={{
            gridTemplateColumns: columns,
            height: CAL_HOURS * CAL_HOUR_PX,
          }}
        >
          <div className="relative">
            {hours.map((hour) =>
              hour === 0 ? (
                <div key={hour} style={{ height: CAL_HOUR_PX }} />
              ) : (
                <div
                  key={hour}
                  className="relative"
                  style={{ height: CAL_HOUR_PX }}
                >
                  <span className="absolute -top-2 right-1 text-[10px] tabular-nums text-muted-foreground/80">
                    {formatHourLabel(hour)}
                  </span>
                </div>
              ),
            )}
          </div>

          {days.map((day) => {
            const items = data.days[day.date];
            const laidOut = layoutOverlappingEvents(items?.events ?? []);
            const showNow = day.date === todayStr;

            return (
              <div
                key={day.date}
                className="cal-time-col relative border-l border-[var(--cal-line)]"
              >
                {hours.map((hour) => {
                  const start = minutesToTime(hour * 60);
                  const end = minutesToTime(
                    Math.min(hour * 60 + 60, 24 * 60 - 1),
                  );
                  return (
                    <Link
                      key={hour}
                      href={calendarHref(view, day.date, {
                        compose: true,
                        start,
                        end: hour === 23 ? "23:59" : end,
                      })}
                      aria-label={`Create event ${formatHourLabel(hour)} on ${day.date}`}
                      className="cal-time-slot block border-b transition-colors hover:bg-muted/25"
                      style={{ height: CAL_HOUR_PX }}
                    />
                  );
                })}

                {laidOut.map(({ event, top, height, col, cols }) => {
                  const width = `calc((100% - 6px) / ${cols})`;
                  const left = `calc(3px + ((100% - 6px) / ${cols}) * ${col})`;
                  return (
                    <Link
                      key={event.id}
                      href={`${calendarHref(view, day.date)}#event-${event.id}`}
                      className="cal-time-event absolute z-[1] overflow-hidden px-1.5 py-0.5 text-left"
                      style={{ top, height, width, left }}
                      title={event.title}
                    >
                      <span className="block truncate text-[11px] font-medium leading-tight">
                        {event.title}
                      </span>
                      {height >= 28 && event.start_time ? (
                        <span className="block truncate text-[10px] opacity-70">
                          {event.start_time.slice(0, 5)}
                          {event.end_time
                            ? `–${event.end_time.slice(0, 5)}`
                            : ""}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}

                {showNow ? (
                  <div
                    className="cal-now-line pointer-events-none absolute right-0 left-0 z-[2]"
                    style={{ top: (nowMinutes / 60) * CAL_HOUR_PX }}
                  >
                    <span className="cal-now-dot absolute -left-1 -top-1 size-2.5 rounded-full" />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
