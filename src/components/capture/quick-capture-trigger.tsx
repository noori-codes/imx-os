"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { openImxCapture } from "@/lib/imx-events";
import { cn } from "@/lib/utils";

/** Header trigger — opens Quick Capture (C). */
export function QuickCaptureTrigger({
  className,
}: {
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className={cn(
        "size-9 shrink-0 rounded-lg border-transparent bg-transparent shadow-none hover:bg-muted/70",
        className,
      )}
      aria-label="Quick capture (C)"
      onClick={() => openImxCapture()}
    >
      <Plus className="size-4" />
    </Button>
  );
}
