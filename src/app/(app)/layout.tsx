import { Suspense } from "react";
import { redirect } from "next/navigation";

import { DeferredImxChat } from "@/components/ai/deferred-imx-chat";
import { DeferredQuickCapture } from "@/components/capture/deferred-quick-capture";
import { CaptureHotkey } from "@/components/layout/capture-hotkey";
import { ClientShell } from "@/components/layout/client-shell";
import { FocusChromeSync } from "@/components/layout/focus-chrome-sync";
import { FocusModalitySync } from "@/components/layout/focus-modality-sync";
import { IdleRoutePrefetch } from "@/components/layout/idle-route-prefetch";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { NavigationProgress } from "@/components/layout/navigation-progress";
import { Sidebar } from "@/components/layout/sidebar";
import { SkipToContent } from "@/components/layout/skip-to-content";
import { TimezoneSync } from "@/components/layout/timezone-sync";
import { UserProvider } from "@/components/providers/user-provider";
import { getCurrentUser } from "@/lib/auth";
import {
  resolveAvatarUrl,
  resolveDisplayName,
  resolveInitials,
} from "@/lib/display-name";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  // Cookie JWT only — middleware already gated the session. A network
  // getUser() here blocked every soft-nav (and loading.tsx) for seconds–minutes
  // whenever Auth/Supabase stalled.
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <UserProvider
      email={user.email ?? null}
      name={resolveDisplayName(user)}
      initials={resolveInitials(user)}
      avatarUrl={resolveAvatarUrl(user)}
    >
      <TimezoneSync />
      <FocusChromeSync />
      <FocusModalitySync />
      <SkipToContent />
      <IdleRoutePrefetch />
      <CaptureHotkey />
      <ClientShell>
        <div className="imx-app-frame">
          <div className="imx-sidebar-slot hidden shrink-0 md:block">
            <Sidebar />
          </div>
          <div className="imx-app-shell">
            <Suspense fallback={null}>
              <NavigationProgress />
            </Suspense>
            <main
              id="main-content"
              className="imx-app-main"
            >
              {children}
            </main>
          </div>
        </div>
        <MobileTabBar />
        <DeferredQuickCapture />
        <DeferredImxChat />
      </ClientShell>
    </UserProvider>
  );
}
