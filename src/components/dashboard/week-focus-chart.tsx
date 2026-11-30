"use client";

import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { calendarHref } from "@/lib/calendar";
import type { WeekDaySummary } from "@/types/dashboard";
import { formatFocusMinutes } from "@/types/focus";

type ChartRow = {
  date: string;
  tick: string;
  tipLabel: string;
  focus_minutes: number;
  task_count: number;
  is_today: boolean;
};

type WeekFocusChartProps = {
  week: WeekDaySummary[];
  focusGoalMinutes?: number;
  empty?: boolean;
};

function toRows(week: WeekDaySummary[]): ChartRow[] {
  return week.map((day) => ({
    date: day.date,
    tick: day.day_label.slice(0, 2),
    tipLabel: day.label,
    focus_minutes: day.focus_minutes,
    task_count: day.task_count,
    is_today: day.is_today,
  }));
}

function WeekTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartRow }>;
}) {
  if (!active || !payload?.[0]) return null;
  const row = payload[0].payload;

  return (
    <div className="dash-week-tooltip">
      <p className="dash-week-tooltip-label">{row.tipLabel}</p>
      <p className="dash-week-tooltip-row">
        <span>Focus</span>
        <strong>{formatFocusMinutes(row.focus_minutes)}</strong>
      </p>
      <p className="dash-week-tooltip-row">
        <span>Due</span>
        <strong>{row.task_count}</strong>
      </p>
    </div>
  );
}

export function WeekFocusChart({
  week,
  focusGoalMinutes = 0,
  empty = false,
}: WeekFocusChartProps) {
  const router = useRouter();
  const data = toRows(week);
  const domainMax = Math.max(
    ...data.map((d) => d.focus_minutes),
    focusGoalMinutes,
    30,
  );

  return (
    <div className="dash-week-rechart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          barCategoryGap="28%"
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            className="stroke-border/35"
          />
          <XAxis
            dataKey="tick"
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            interval={0}
            padding={{ left: 6, right: 6 }}
          />
          <YAxis
            tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            width={34}
            domain={[0, domainMax]}
            tickFormatter={(v) =>
              v >= 60 ? `${Math.round(Number(v) / 60)}h` : `${v}m`
            }
          />
          <Tooltip
            cursor={{ fill: "var(--muted)", fillOpacity: 0.22 }}
            content={<WeekTooltip />}
          />
          {focusGoalMinutes > 0 ? (
            <ReferenceLine
              y={focusGoalMinutes}
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
              strokeOpacity={0.4}
              ifOverflow="extendDomain"
            />
          ) : null}
          <Bar
            dataKey="focus_minutes"
            name="Focus"
            radius={[8, 8, 3, 3]}
            maxBarSize={48}
            cursor="pointer"
            onClick={(state) => {
              const row = (state as { payload?: ChartRow })?.payload;
              if (!row?.date) return;
              router.push(
                empty && row.is_today
                  ? calendarHref("week", row.date, { compose: true })
                  : calendarHref("week", row.date),
              );
            }}
          >
            {data.map((day) => {
              const vacant = day.focus_minutes <= 0;
              return (
                <Cell
                  key={day.date}
                  fill={
                    day.is_today ? "var(--imx-signal)" : "var(--foreground)"
                  }
                  fillOpacity={
                    vacant
                      ? day.is_today
                        ? 0.22
                        : 0.1
                      : day.is_today
                        ? 0.92
                        : 0.48
                  }
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
