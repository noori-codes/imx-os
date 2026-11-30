"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";

import { calendarHref } from "@/lib/calendar";
import { toDateString } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import type { ActivityDay, WeekDaySummary } from "@/types/dashboard";
import { formatFocusMinutes } from "@/types/focus";

type WeekOverviewProps = {
  week: WeekDaySummary[];
  activityDays?: ActivityDay[];
};

/**
 * Week board — one bar per day (task load), focus minutes as a quiet overlay fill.
 */
export function WeekOverview({ week, activityDays = [] }: WeekOverviewProps) {
  const maxTasks = Math.max(...week.map((d) => d.task_count), 1);
  const maxFocus = Math.max(...week.map((d) => d.focus_minutes), 1);
  const totalTasks = week.reduce((sum, d) => sum + d.task_count, 0);
  const totalFocus = week.reduce((sum, d) => sum + d.focus_minutes, 0);
  const empty = totalTasks === 0 && totalFocus === 0;
  const today = toDateString(new Date());
  const todayCount = week.find((d) => d.is_today)?.task_count ?? 0;
  const [pulseToday, setPulseToday] = useState(false);
  const prevTodayCount = useRef(todayCount);
  const mounted = useRef(false);
  const heatDays =
    activityDays.length > 0 ? activityDays.slice(-28) : [];

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      prevTodayCount.current = todayCount;
      return;
    }
    if (prevTodayCount.current !== todayCount) {
      setPulseToday(true);
      const timer = window.setTimeout(() => setPulseToday(false), 540);
      prevTodayCount.current = todayCount;
      return () => window.clearTimeout(timer);
    }
  }, [todayCount]);

  return (
    <section className="dash-week">
      <div className="dash-week-head">
        <div className="min-w-0">
          <h3 className="dash-week-title">This week</h3>
          <p className="dash-week-sub">
            {empty
              ? "Nothing logged yet"
              : [
                  totalTasks > 0 ? `${totalTasks} due` : null,
                  totalFocus > 0 ? `${formatFocusMinutes(totalFocus)} focus` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
          </p>
        </div>
        <Link href="/calendar" className="dash-tile-link">
          Calendar
        </Link>
      </div>

      <div className="dash-week-chart">
        <div className="dash-week-grid" aria-hidden>
          <span />
          <span />
          <span />
        </div>

        <div className="dash-week-cols">
          {week.map((day, index) => {
            const taskPct = empty
              ? 10
              : Math.max(
                  day.task_count > 0 || day.focus_minutes > 0 ? 14 : 8,
                  Math.round(
                    Math.max(
                      day.task_count / maxTasks,
                      day.focus_minutes > 0 ? day.focus_minutes / maxFocus : 0,
                    ) * 100,
                  ),
                );
            const focusFill =
              day.focus_minutes > 0
                ? Math.max(18, Math.round((day.focus_minutes / maxFocus) * 100))
                : 0;
            const hasTasks = day.task_count > 0;
            const hasFocus = day.focus_minutes > 0;

            return (
              <Link
                key={day.date}
                href={
                  empty && day.is_today
                    ? calendarHref("week", day.date, { compose: true })
                    : calendarHref("week", day.date)
                }
                className={cn(
                  "dash-week-col",
                  day.is_today && "dash-week-col-today",
                  day.is_today && pulseToday && "dash-week-today",
                )}
                title={
                  empty && day.is_today
                    ? "Add something for today"
                    : `${day.label}: ${day.task_count} due${
                        hasFocus
                          ? `, ${formatFocusMinutes(day.focus_minutes)} focus`
                          : ""
                      }`
                }
                style={{ ["--i" as string]: index }}
              >
                <span
                  className={cn(
                    "dash-week-count",
                    (hasTasks || hasFocus) && "text-muted-foreground",
                    day.is_today && (hasTasks || hasFocus) && "text-foreground",
                    day.is_today && pulseToday && "dash-heat-count-pop",
                  )}
                >
                  {hasTasks ? day.task_count : hasFocus ? `${day.focus_minutes}m` : "0"}
                </span>

                <div className="dash-week-bar-track">
                  <m.div
                    initial={{ height: "10%" }}
                    animate={{ height: `${taskPct}%` }}
                    transition={{
                      delay: 0.04 * index,
                      duration: 0.55,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn(
                      "dash-week-bar",
                      day.is_today
                        ? "dash-week-bar-today"
                        : hasTasks || hasFocus
                          ? "dash-week-bar-active"
                          : "dash-week-bar-empty",
                    )}
                  >
                    {focusFill > 0 ? (
                      <span
                        className="dash-week-bar-focus-ink"
                        style={{ height: `${focusFill}%` }}
                      />
                    ) : null}
                  </m.div>
                </div>

                <span
                  className={cn(
                    "dash-week-label",
                    day.is_today && "dash-week-label-today",
                  )}
                >
                  {day.day_label.slice(0, 2)}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {heatDays.length > 0 ? (
        <div className="dash-week-heat" aria-label="Recent activity">
          <div className="dash-activity-heat dash-week-heat-grid">
            {heatDays.map((day, index) => (
              <span
                key={day.date}
                className={cn(
                  "dash-activity-cell rounded-[2px]",
                  day.level === 0 && "bg-muted/55",
                  day.level === 1 && "bg-foreground/18",
                  day.level === 2 && "bg-foreground/32",
                  day.level === 3 && "bg-foreground/48",
                  day.level >= 4 && "bg-foreground/68",
                  day.date === today && "ring-1 ring-foreground/35",
                )}
                title={`${day.date}: ${day.count} actions`}
                style={{ ["--i" as string]: index }}
              />
            ))}
          </div>
        </div>
      ) : null}

      {empty ? (
        <div className="dash-week-empty">
          <Link
            href="/tasks?compose=1"
            className="inline-flex h-8 items-center rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
          >
            Add task
          </Link>
          <Link
            href={calendarHref("week", today, { compose: true })}
            className="inline-flex h-8 items-center rounded-lg border border-border/55 bg-background/60 px-3 text-xs font-medium text-foreground transition-colors hover:border-border"
          >
            Add event
          </Link>
        </div>
      ) : null}
    </section>
  );
}
