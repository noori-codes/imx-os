"use client";

import { useEffect } from "react";

/**
 * Chromium often keeps :focus-visible on the last control after an OS
 * desktop/workspace switch, so sidebar pills show a tab ring for no reason.
 * Drop that sticky focus unless the user was keyboard-navigating.
 */
export function FocusModalitySync() {
  useEffect(() => {
    let keyboard = false;

    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Tab" || event.key.startsWith("Arrow")) {
        keyboard = true;
      }
    }

    function onPointerDown() {
      keyboard = false;
    }

    function clearStickyFocus() {
      if (keyboard) return;
      const el = document.activeElement;
      if (!(el instanceof HTMLElement)) return;
      if (el === document.body || el === document.documentElement) return;

      const tag = el.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        el.isContentEditable
      ) {
        return;
      }

      el.blur();
    }

    function onVisibility() {
      if (document.visibilityState === "visible") clearStickyFocus();
    }

    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", clearStickyFocus);

    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", clearStickyFocus);
    };
  }, []);

  return null;
}
