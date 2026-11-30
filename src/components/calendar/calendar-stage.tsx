import type { ReactNode } from "react";

type CalendarStageProps = {
  children: ReactNode;
};

/** Flat calendar shell — toolbar + grid, no decorative washes. */
export function CalendarStage({ children }: CalendarStageProps) {
  return (
    <div className="cal-stage">
      <div className="cal-stage-content">{children}</div>
    </div>
  );
}
