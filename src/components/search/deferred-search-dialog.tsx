"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { IMX_OPEN_SEARCH_EVENT } from "@/lib/imx-events";

const SearchDialog = dynamic(
  () =>
    import("@/components/search/search-dialog").then((m) => ({
      default: m.SearchDialog,
    })),
  { ssr: false },
);

function SearchTriggers({
  onOpen,
}: {
  onOpen: () => void;
}) {
  return (
    <Button
      variant="outline"
      size="icon"
      className="size-9 rounded-lg border-transparent bg-transparent shadow-none hover:bg-muted/70"
      aria-label="Open search"
      onClick={onOpen}
    >
      <Search className="size-4" />
    </Button>
  );
}

/**
 * Keeps the heavy search palette off the critical path until ⌘K, `/`,
 * or a header trigger click.
 */
export function DeferredSearchDialog() {
  const [ready, setReady] = useState(false);
  const [defaultOpen, setDefaultOpen] = useState(false);

  useEffect(() => {
    function activate() {
      setDefaultOpen(true);
      setReady(true);
    }

    function onOpenSearch() {
      activate();
    }

    function onGlobalKeyDown(event: KeyboardEvent) {
      if (ready) return;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        activate();
        return;
      }

      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable
      ) {
        return;
      }

      event.preventDefault();
      activate();
    }

    window.addEventListener(IMX_OPEN_SEARCH_EVENT, onOpenSearch);
    document.addEventListener("keydown", onGlobalKeyDown);
    return () => {
      window.removeEventListener(IMX_OPEN_SEARCH_EVENT, onOpenSearch);
      document.removeEventListener("keydown", onGlobalKeyDown);
    };
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    function onOpenSearch() {
      setDefaultOpen(true);
    }
    window.addEventListener(IMX_OPEN_SEARCH_EVENT, onOpenSearch);
    return () => window.removeEventListener(IMX_OPEN_SEARCH_EVENT, onOpenSearch);
  }, [ready]);

  if (!ready) {
    return (
      <SearchTriggers
        onOpen={() => {
          setDefaultOpen(true);
          setReady(true);
        }}
      />
    );
  }

  return <SearchDialog defaultOpen={defaultOpen} />;
}
