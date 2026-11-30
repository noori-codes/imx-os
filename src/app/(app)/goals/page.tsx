import { Suspense } from "react";
import type { Metadata } from "next";

import { getGoals } from "@/actions/goals";
import { GoalsBoard } from "@/components/goals/goals-board";
import { GoalsPulse } from "@/components/goals/goals-pulse";
import { GoalsSkeleton } from "@/components/goals/goals-skeleton";
import { GoalsStage } from "@/components/goals/goals-stage";
import { Header } from "@/components/layout/header";
import {
  REVEAL_DELAY,
  SectionReveal,
} from "@/components/motion/section-reveal";
import { AppPageFrame } from "@/components/shared/app-page-frame";
import { goalProgressPercent, pickSpotlightGoal } from "@/lib/goal-status";

export const metadata: Metadata = {
  title: "Goals",
  description: "Goals, projects, and progress",
};

async function GoalsBody({ compose }: { compose: boolean }) {
  const goals = await getGoals();

  const projectCount = goals.reduce((sum, goal) => sum + goal.project_count, 0);
  const totalTasks = goals.reduce((sum, goal) => sum + goal.task_count, 0);
  const completedTasks = goals.reduce(
    (sum, goal) => sum + goal.completed_task_count,
    0,
  );
  const momentum =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : null;

  const activeCount = goals.filter(
    (goal) => goal.task_count > 0 && goalProgressPercent(goal) < 100,
  ).length;

  return (
    <AppPageFrame>
      <GoalsStage>
        <section className="imx-desk-board">
          <div className="dash-desk-today">
            <SectionReveal delay={REVEAL_DELAY[1]}>
              <GoalsBoard goals={goals} compose={compose} />
            </SectionReveal>
          </div>
          <div className="dash-desk-side">
            <GoalsPulse
              stats={{
                goalCount: goals.length,
                projectCount,
                completedTasks,
                totalTasks,
                momentum,
                activeCount,
                spotlight: pickSpotlightGoal(goals),
              }}
            />
          </div>
        </section>
      </GoalsStage>
    </AppPageFrame>
  );
}

export default async function GoalsPage({
  searchParams,
}: {
  searchParams: Promise<{ compose?: string }>;
}) {
  const params = await searchParams;
  const compose = params.compose === "1";

  return (
    <>
      <Header chrome title="Goals" />
      <Suspense fallback={<GoalsSkeleton />}>
        <GoalsBody compose={compose} />
      </Suspense>
    </>
  );
}
