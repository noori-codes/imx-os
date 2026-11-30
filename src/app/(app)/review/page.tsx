import { Suspense } from "react";
import type { Metadata } from "next";

import { getReviewPageData } from "@/actions/review";
import { Header } from "@/components/layout/header";
import {
  REVEAL_DELAY,
  SectionReveal,
} from "@/components/motion/section-reveal";
import { EveningShutdown } from "@/components/review/evening-shutdown";
import { ReviewForm } from "@/components/review/review-form";
import { ReviewHistory } from "@/components/review/review-history";
import { ReviewPulse } from "@/components/review/review-pulse";
import { ReviewRecapCard } from "@/components/review/review-recap";
import { ReviewSkeleton } from "@/components/review/review-skeleton";
import { ReviewStage } from "@/components/review/review-stage";
import { AppPageFrame } from "@/components/shared/app-page-frame";
import { toDateString } from "@/lib/date-utils";

export const metadata: Metadata = {
  title: "Review",
  description: "Daily reflection and recap",
};

type ReviewPageProps = {
  searchParams: Promise<{ date?: string }>;
};

function parseDateParam(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return toDateString(new Date());
  }
  return value;
}

async function ReviewBody({ date }: { date: string }) {
  const { recap, review, recent } = await getReviewPageData(date);

  return (
    <AppPageFrame>
      <ReviewStage mood={review?.mood}>
        <SectionReveal delay={REVEAL_DELAY[1]}>
          <EveningShutdown date={date} recap={recap} review={review} />
        </SectionReveal>

        <section className="imx-desk-board">
          <div className="dash-desk-today">
            <SectionReveal delay={REVEAL_DELAY[2]}>
              <ReviewForm key={date} date={date} review={review} />
            </SectionReveal>
          </div>
          <div className="dash-desk-side">
            <ReviewPulse date={date} recap={recap} review={review} />
            <ReviewRecapCard recap={recap} />
            <ReviewHistory selectedDate={date} recent={recent} />
          </div>
        </section>
      </ReviewStage>
    </AppPageFrame>
  );
}

export default async function ReviewPage({ searchParams }: ReviewPageProps) {
  const params = await searchParams;
  const date = parseDateParam(params.date);

  return (
    <>
      <Header chrome title="Review" />
      <Suspense fallback={<ReviewSkeleton />}>
        <ReviewBody date={date} />
      </Suspense>
    </>
  );
}
