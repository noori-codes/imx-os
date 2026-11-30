import { formatTime, toDateString } from "@/lib/date-utils";
import type {
  CalendarData,
  CalendarEvent,
  CalendarView,
} from "@/types/calendar";

export const CAL_HOUR_PX = 48;
export const CAL_HOURS = 24;

export function calendarHref(
  view: CalendarView,
  date: string,
  options?: { compose?: boolean; start?: string; end?: string },
) {
  const params = new URLSearchParams({ view, date });
  if (options?.compose) params.set("compose", "1");
  if (options?.start) params.set("start", options.start);
  if (options?.end) params.set("end", options.end);
  return `/calendar?${params.toString()}`;
}

/** Accept HH:MM or HH:MM:SS from query / DB. */
export function parseTimeParam(value: string | undefined | null) {
  if (!value) return null;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function timeToMinutes(time: string | null | undefined) {
  if (!time) return null;
  const parsed = parseTimeParam(time);
  if (!parsed) return null;
  const [hours, minutes] = parsed.split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number) {
  const clamped = Math.max(0, Math.min(totalMinutes, 24 * 60 - 1));
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function formatHourLabel(hour: number) {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  if (hour < 12) return `${hour} AM`;
  return `${hour - 12} PM`;
}

/** Timed range for grid layout. Missing end → +60m. */
export function eventRangeMinutes(event: CalendarEvent) {
  const start = timeToMinutes(event.start_time);
  if (start === null) return null;
  const endRaw = timeToMinutes(event.end_time);
  const end =
    endRaw !== null && endRaw > start
      ? endRaw
      : Math.min(start + 60, 24 * 60);
  return { start, end };
}

export type LaidOutEvent = {
  event: CalendarEvent;
  top: number;
  height: number;
  col: number;
  cols: number;
};

/** Column-pack overlapping timed events (Google Calendar style). */
export function layoutOverlappingEvents(
  events: CalendarEvent[],
): LaidOutEvent[] {
  const timed = events
    .map((event) => {
      const range = eventRangeMinutes(event);
      if (!range) return null;
      return { event, start: range.start, end: range.end };
    })
    .filter(
      (item): item is { event: CalendarEvent; start: number; end: number } =>
        item !== null,
    )
    .sort(
      (a, b) =>
        a.start - b.start || b.end - a.end - (a.end - a.start),
    );

  type Placed = (typeof timed)[number] & { col: number };
  const placed: Placed[] = [];
  const columnEnds: number[] = [];

  for (const item of timed) {
    let col = columnEnds.findIndex((end) => end <= item.start);
    if (col === -1) {
      col = columnEnds.length;
      columnEnds.push(item.end);
    } else {
      columnEnds[col] = item.end;
    }
    placed.push({ ...item, col });
  }

  const results: LaidOutEvent[] = [];
  let index = 0;
  while (index < placed.length) {
    let clusterEnd = placed[index].end;
    let next = index + 1;
    while (next < placed.length && placed[next].start < clusterEnd) {
      clusterEnd = Math.max(clusterEnd, placed[next].end);
      next += 1;
    }
    const cluster = placed.slice(index, next);
    const cols = Math.max(...cluster.map((item) => item.col)) + 1;
    for (const item of cluster) {
      results.push({
        event: item.event,
        top: (item.start / 60) * CAL_HOUR_PX,
        height: Math.max(((item.end - item.start) / 60) * CAL_HOUR_PX, 18),
        col: item.col,
        cols,
      });
    }
    index = next;
  }

  return results;
}

/** Sort key: all-day (null) first, then by HH:MM. */
export function eventTimeSortKey(time: string | null | undefined) {
  if (!time) return "";
  return time.slice(0, 5);
}

export function compareEventsByTime(a: CalendarEvent, b: CalendarEvent) {
  const ak = eventTimeSortKey(a.start_time);
  const bk = eventTimeSortKey(b.start_time);
  if (ak !== bk) return ak < bk ? -1 : 1;
  return a.title.localeCompare(b.title);
}

export function formatEventWhen(event: Pick<CalendarEvent, "start_time" | "end_time">) {
  if (!event.start_time) return "All day";
  const start = formatTime(event.start_time);
  if (event.end_time) {
    return `${start} – ${formatTime(event.end_time)}`;
  }
  return start;
}

export function formatEventTimeShort(
  event: Pick<CalendarEvent, "start_time" | "end_time">,
) {
  if (!event.start_time) return "All day";
  const start = event.start_time.slice(0, 5);
  const [hRaw, m] = start.split(":");
  const h = Number(hRaw);
  const hour12 = h % 12 || 12;
  const suffix = h >= 12 ? "p" : "a";
  const compact = m === "00" ? `${hour12}${suffix}` : `${hour12}:${m}${suffix}`;
  if (event.end_time) {
    const end = event.end_time.slice(0, 5);
    const [ehRaw, em] = end.split(":");
    const eh = Number(ehRaw);
    const eHour12 = eh % 12 || 12;
    const eSuffix = eh >= 12 ? "p" : "a";
    const eCompact =
      em === "00" ? `${eHour12}${eSuffix}` : `${eHour12}:${em}${eSuffix}`;
    return `${compact}–${eCompact}`;
  }
  return compact;
}

export type CalendarNextUp = {
  kind: "event" | "task";
  title: string;
  date: string;
  href: string;
  when: string;
};

/** Soonest upcoming timed event, else next open due task, from today forward in view. */
export function findCalendarNextUp(
  data: CalendarData,
  inViewDates: string[],
  view: CalendarView,
  selectedDate: string,
): CalendarNextUp | null {
  const today = toDateString(new Date());
  const nowMinutes = (() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  })();

  const forward = inViewDates.filter((d) => d >= today).sort();

  for (const day of forward) {
    const items = data.days[day];
    if (!items) continue;
    const timed = [...items.events]
      .filter((e) => e.start_time)
      .sort(compareEventsByTime);

    for (const event of timed) {
      const mins = timeToMinutes(event.start_time);
      if (mins === null) continue;
      if (day === today && mins < nowMinutes) continue;
      return {
        kind: "event",
        title: event.title,
        date: day,
        href: `${calendarHref(view, day)}#event-${event.id}`,
        when:
          day === today
            ? formatEventWhen(event)
            : `${day.slice(5)} · ${formatEventWhen(event)}`,
      };
    }
  }

  for (const day of forward) {
    const items = data.days[day];
    if (!items) continue;
    const open = items.tasks.find((t) => !t.completed);
    if (!open) continue;
    return {
      kind: "task",
      title: open.title,
      date: day,
      href: calendarHref(view, day === selectedDate ? selectedDate : day),
      when: day === today ? "Due today" : `Due ${day.slice(5)}`,
    };
  }

  return null;
}
