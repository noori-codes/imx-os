"use client";

import { SectionReveal } from "@/components/motion/section-reveal";
import { cn } from "@/lib/utils";

type SettingsPulseProps = {
  displayName: string;
  themeLabel: string;
  focusGoalLabel: string;
  focusGoalMinutes: number;
  notifyLabel: string;
  memberLabel: string;
  memberSince: string;
  synced: boolean;
};

const JUMPS = [
  { href: "#settings-account", label: "Profile" },
  { href: "#settings-appearance", label: "Look" },
  { href: "#settings-focus", label: "Focus" },
  { href: "#settings-alerts", label: "Alerts" },
] as const;

function pulseCopy({
  displayName,
  synced,
  notifyLabel,
}: {
  displayName: string;
  synced: boolean;
  notifyLabel: string;
}) {
  if (!synced) {
    return {
      title: "Fresh control room",
      body: "Defaults are local for now — change anything below to sync prefs to your account.",
      sealed: false,
    };
  }
  return {
    title: displayName || "Your OS",
    body: `Prefs synced · alerts ${notifyLabel.toLowerCase()} · tune appearance, focus, and backups below.`,
    sealed: notifyLabel === "On",
  };
}

export function SettingsPulse({
  displayName,
  themeLabel,
  focusGoalLabel,
  focusGoalMinutes,
  notifyLabel,
  memberLabel,
  memberSince,
  synced,
}: SettingsPulseProps) {
  const copy = pulseCopy({ displayName, synced, notifyLabel });

  return (
    <SectionReveal emphasize>
      <section
        className={cn(
          "settings-pulse rounded-2xl imx-surface imx-surface-float px-4 py-4 sm:px-5 sm:py-5",
        copy.sealed && "settings-pulse-sealed",
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 text-center sm:text-left">
            <p className="imx-pulse-eyebrow">
              Control room
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Settings
            </h2>
          </div>
          <nav
            className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-end"
            aria-label="Jump to section"
          >
            {JUMPS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex h-9 items-center rounded-xl border border-surface-border bg-surface px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-border hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-4">
          <div className="min-w-0 text-center sm:text-left">
            <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {copy.title}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:mx-0">
              {copy.body}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Member since {memberSince}
            </p>

            <div className="settings-pulse-instruments mt-5 grid grid-cols-2 gap-3 sm:max-w-md sm:grid-cols-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  Theme
                </p>
                <p className="mt-1 text-lg font-semibold tracking-tight">
                  {themeLabel}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  Alerts
                </p>
                <p className="mt-1 text-lg font-semibold tracking-tight">
                  {notifyLabel}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  Since
                </p>
                <p className="mt-1 text-lg font-semibold tracking-tight">
                  {memberLabel}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  Focus
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums tracking-tight">
                  {focusGoalLabel}
                </p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">daily</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </section>
    </SectionReveal>
  );
}
