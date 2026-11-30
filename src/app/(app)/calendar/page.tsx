import { Suspense } from "react";
import type { Metadata } from "next";

import { getCalendarData } from "@/actions/calendar";
import { CalDayDockScroll } from "@/components/calendar/cal-day-dock-scroll";
import { CalendarDayPanel } from "@/components/calendar/calendar-day-panel";
import { CalendarGrid } from "@/components/calendar/calendar-grid";
import { CalendarKeyboardNav } from "@/components/calendar/calendar-keyboard-nav";
import { CalendarPulse } from "@/components/calendar/calendar-pulse";
import { CalendarSkeleton } from "@/components/calendar/calendar-skeleton";
import { CalendarStage } from "@/components/calendar/calendar-stage";
import { CalendarTimeGrid } from "@/components/calendar/calendar-time-grid";
import { Header } from "@/components/layout/header";
import { AppPageFrame } from "@/components/shared/app-page-frame";
import { parseTimeParam } from "@/lib/calendar";
import {
  getDayGrid,
  getMonthGrid,
  getWeekGrid,
  parseDateString,
  toDateString,
} from "@/lib/date-utils";
import type { CalendarView } from "@/types/calendar";

export const metadata: Metadata = {
  title: "Calendar",
  description: "Events, tasks, and journals on a schedule",
};

type CalendarPageProps = {
  searchParams: Promise<{
    view?: string;
    date?: string;
    compose?: string;
    start?: string;
    end?: string;
  }>;
};

function parseView(value: string | undefined): CalendarView {
  if (value === "week" || value === "day") return value;
  return "month";
}

function parseDateParam(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return toDateString(new Date());
  }
  return value;
}

async function CalendarBody({
  view,
  selectedDate,
  compose,
  composeStart,
  composeEnd,
}: {
  view: CalendarView;
  selectedDate: string;
  compose: boolean;
  composeStart: string | null;
  composeEnd: string | null;
}) {
  const anchor = parseDateString(selectedDate);
  const days =
    view === "month"
      ? getMonthGrid(anchor)
      : view === "week"
        ? getWeekGrid(anchor)
        : getDayGrid(anchor);
  const rangeStart = days[0].date;
  const rangeEnd = days[days.length - 1].date;
  const data = await getCalendarData(rangeStart, rangeEnd);
  const selectedItems = data.days[selectedDate] ?? {
    date: selectedDate,
    events: [],
    tasks: [],
    journals: [],
    mood: null,
  };

  return (
    <AppPageFrame className="cal-page">
      <CalendarStage>
        <CalendarKeyboardNav view={view} date={selectedDate} />
        <CalDayDockScroll date={selectedDate} />

        <CalendarPulse view={view} date={selectedDate} />

        <div className="grid min-h-0 flex-1 gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(16rem,18.5rem)] xl:items-stretch xl:gap-0">
          <div className="min-w-0 xl:pr-3">
            {view === "month" ? (
              <CalendarGrid
                view={view}
                selectedDate={selectedDate}
                days={days}
                data={data}
              />
            ) : (
              <CalendarTimeGrid
                view={view}
                selectedDate={selectedDate}
                days={days}
                data={data}
              />
            )}
          </div>

          <div
            id="cal-day-dock"
            className="min-h-0 scroll-mt-20 sm:min-h-[20rem] xl:sticky xl:top-3 xl:max-h-[calc(100svh-5.5rem)] xl:border-l xl:border-[var(--cal-line-strong)] xl:pl-3"
          >
            <CalendarDayPanel
              date={selectedDate}
              items={selectedItems}
              compose={compose}
              composeStart={composeStart}
              composeEnd={composeEnd}
            />
          </div>
        </div>
      </CalendarStage>
    </AppPageFrame>
  );
}

export default async function CalendarPage({
  searchParams,
}: CalendarPageProps) {
  const params = await searchParams;
  const view = parseView(params.view);
  const selectedDate = parseDateParam(params.date);
  const compose = params.compose === "1";
  const composeStart = parseTimeParam(params.start);
  const composeEnd = parseTimeParam(params.end);

  return (
    <>
      <Header chrome title="Calendar" />
      <Suspense fallback={<CalendarSkeleton view={view} />}>
        <CalendarBody
          view={view}
          selectedDate={selectedDate}
          compose={compose}
          composeStart={composeStart}
          composeEnd={composeEnd}
        />
      </Suspense>
    </>
  );
}
