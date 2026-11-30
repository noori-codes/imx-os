"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { calendarHref } from "@/lib/calendar";
import { toDateString } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import type { ActivityDay, WeekDaySummary } from "@/types/dashboard";
import { formatFocusMinutes } from "@/types/focus";

const WeekFocusChart = dynamic(
  () =>
    import("@/components/dashboard/week-focus-chart").then((m) => ({
      default: m.WeekFocusChart,
    })),
  {
    ssr: false,
    loading: () => <div className="dash-week-rechart dash-week-rechart-loading" />,
  },
);

type WeekOverviewProps = {
  week: WeekDaySummary[];
  activityDays?: ActivityDay[];
  focusGoalMinutes?: number;
};

/**
 * Week board — Recharts focus bars + quiet 28-day heat strip.
 */
export function WeekOverview({
  week,
  activityDays = [],
  focusGoalMinutes = 0,
}: WeekOverviewProps) {
  const totalTasks = week.reduce((sum, d) => sum + d.task_count, 0);
  const totalFocus = week.reduce((sum, d) => sum + d.focus_minutes, 0);
  const empty = totalTasks === 0 && totalFocus === 0;
  const today = toDateString(new Date());
  const heatDays = activityDays.length > 0 ? activityDays.slice(-28) : [];
  const [mounted, setMounted] = useState(false);
  const mountRef = useRef(false);

  useEffect(() => {
    if (mountRef.current) return;
    mountRef.current = true;
    setMounted(true);
  }, []);

  return (
    <section className="dash-week">
      <div className="dash-week-head">
        <div className="min-w-0">
          <p className="dash-panel-eyebrow">Rhythm</p>
          <h3 className="dash-week-title">This week</h3>
          <p className="dash-week-sub">
            {empty
              ? "Nothing logged yet — start a focus block"
              : [
                  totalFocus > 0
                    ? `${formatFocusMinutes(totalFocus)} focus`
                    : null,
                  totalTasks > 0 ? `${totalTasks} due` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
          </p>
        </div>
        <div className="dash-week-legend">
          <span className="dash-week-legend-item">
            <span className="dash-week-swatch dash-week-swatch-focus" />
            Focus
          </span>
          {focusGoalMinutes > 0 ? (
            <span className="dash-week-legend-item">
              <span className="dash-week-swatch dash-week-swatch-goal" />
              Goal {formatFocusMinutes(focusGoalMinutes)}
            </span>
          ) : null}
          <Link href="/calendar" className="dash-tile-link">
            Calendar
          </Link>
        </div>
      </div>

      {mounted ? (
        <WeekFocusChart
          week={week}
          focusGoalMinutes={focusGoalMinutes}
          empty={empty}
        />
      ) : (
        <div className="dash-week-rechart dash-week-rechart-loading" />
      )}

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
            href="/focus"
            className="inline-flex h-8 items-center rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
          >
            Start focus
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
