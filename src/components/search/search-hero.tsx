import type { ReactNode } from "react";

import { SectionReveal } from "@/components/motion/section-reveal";
import { cn } from "@/lib/utils";

type SearchHeroProps = {
  children: ReactNode;
  className?: string;
};

/** Flat search header — title + composer without a nested vessel. */
export function SearchHero({ children, className }: SearchHeroProps) {
  return (
    <SectionReveal>
      <section
        className={cn(
          "search-hero mx-auto w-full max-w-2xl space-y-4",
          className,
        )}
      >
        {children}
      </section>
    </SectionReveal>
  );
}
