import Link from "next/link";
import { ArrowUpRight, BookOpen, Target } from "lucide-react";

import type { GoalProgress } from "@/types/dashboard";

type DashboardSpotlightProps = {
  goals: GoalProgress[];
  readingBook: { id: string; title: string; progress: number | null } | null;
};

/** Secondary story panel — reading preferred, else top goal. */
export function DashboardSpotlight({
  goals,
  readingBook,
}: DashboardSpotlightProps) {
  if (readingBook) {
    const pct = Math.max(0, Math.min(100, readingBook.progress ?? 0));
    return (
      <section className="dash-panel dash-spot-panel relative flex h-full min-h-0 flex-col overflow-hidden">
        <div className="dash-tile-head">
          <div className="min-w-0">
            <p className="dash-panel-eyebrow">Reading</p>
            <h3 className="dash-tile-title truncate">{readingBook.title}</h3>
            <p className="dash-tile-sub">
              {pct > 0 ? `${pct}% through` : "In progress"}
            </p>
          </div>
          <BookOpen className="size-4 shrink-0 text-muted-foreground/55" />
        </div>
        <div className="relative z-[1] mt-auto flex items-center justify-between gap-3 px-5 pb-5 pt-1">
          <div className="min-w-0 flex-1">
            <span className="dash-spot-meter dash-spot-meter-inline" aria-hidden>
              <span style={{ width: `${pct}%` }} />
            </span>
          </div>
          <Link
            href={`/books#book-${readingBook.id}`}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
          >
            Continue
            <ArrowUpRight className="size-3 opacity-70" />
          </Link>
        </div>
      </section>
    );
  }

  const goal = goals[0];
  if (goal) {
    return (
      <section className="dash-panel dash-spot-panel relative flex h-full min-h-0 flex-col overflow-hidden">
        <div className="dash-tile-head">
          <div className="min-w-0">
            <p className="dash-panel-eyebrow">Goal</p>
            <h3 className="dash-tile-title line-clamp-2">{goal.title}</h3>
            <p className="dash-tile-sub">
              {goal.completed_task_count}/{goal.task_count} tasks
            </p>
          </div>
          <Target className="size-4 shrink-0 text-muted-foreground/55" />
        </div>
        <div className="relative z-[1] mt-auto flex items-center justify-between gap-3 px-5 pb-5 pt-1">
          <div className="min-w-0 flex-1">
            <span className="dash-spot-meter dash-spot-meter-inline" aria-hidden>
              <span style={{ width: `${goal.progress}%` }} />
            </span>
          </div>
          <Link
            href={`/goals/${goal.id}`}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-border/60 bg-background px-3 text-xs font-medium transition-colors hover:bg-muted/40"
          >
            Open
            <ArrowUpRight className="size-3 opacity-70" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="dash-panel dash-spot-panel relative flex h-full min-h-0 flex-col overflow-hidden">
      <div className="dash-tile-head">
        <div>
          <h3 className="dash-tile-title">Spotlight</h3>
          <p className="dash-tile-sub">A book or goal will live here.</p>
        </div>
      </div>
      <div className="relative z-[1] mt-auto flex flex-wrap items-center gap-2 px-5 pb-5 pt-1">
        <Link
          href="/books"
          className="inline-flex h-8 items-center rounded-lg border border-border/60 px-3 text-xs font-medium hover:bg-muted/40"
        >
          Books
        </Link>
        <Link
          href="/goals?compose=1"
          className="inline-flex h-8 items-center rounded-lg bg-foreground px-3 text-xs font-medium text-background hover:opacity-90"
        >
          Add goal
        </Link>
      </div>
    </section>
  );
}
