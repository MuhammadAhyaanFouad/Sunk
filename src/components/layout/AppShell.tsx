"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { useApp } from "@/context/app-context";
import { useGlobalShortcuts } from "@/hooks/use-hotkeys";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const { profile, loading, isDemo, prefs } = useApp();
  const router = useRouter();

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const openRoast = useCallback(() => {
    if (!prefs.roast) return;
    toast("Roast Mode", {
      description: "Press Ctrl+R to roast · Ctrl+Shift+R for Extra Crispy",
      duration: 4000,
    });
  }, [prefs.roast]);

  useGlobalShortcuts(openSearch, openRoast);

  // Pinned sidebar: persist across reloads. When pinned, the main area
  // shifts right (see wrapper below) instead of the rail overlaying it.
  useEffect(() => {
    try {
      if (localStorage.getItem("sunk:sidebar-pinned") === "1") setSidebarPinned(true);
    } catch {
      // storage unavailable — pin just won't persist
    }
  }, []);

  const toggleSidebarPinned = useCallback(() => {
    const next = !sidebarPinned;
    setSidebarPinned(next);
    try {
      localStorage.setItem("sunk:sidebar-pinned", next ? "1" : "0");
    } catch {
      // storage unavailable — pin just won't persist
    }
  }, [sidebarPinned]);

  // Onboarding redirect: if a real profile exists but hasn't onboarded.
  useEffect(() => {
    if (!loading && !isDemo && profile && !profile.onboarded) {
      router.replace("/onboarding");
    }
    if (!loading && !isDemo && !profile) {
      router.replace("/login");
    }
  }, [loading, isDemo, profile, router]);

  // Demo quick-enter: an unauthenticated demo user can explore directly.
  useEffect(() => {
    if (!loading && isDemo && !profile) {
      void import("@/lib/api").then(({ getApi }) => getApi().getProfile());
    }
  }, [loading, isDemo, profile]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} onSearch={openSearch} pinned={sidebarPinned} onTogglePin={toggleSidebarPinned} />
      <div
        className={cn(
          "lg:transition-[padding] lg:duration-[250ms] lg:ease-[cubic-bezier(0.25,0.46,0.45,0.94)]",
          sidebarPinned ? "lg:pl-[264px]" : "lg:pl-[68px]",
        )}
      >
        <Topbar onMenuOpen={() => setMenuOpen(true)} onSearchOpen={openSearch} />
        <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
      <CommandPalette key={searchOpen ? "open" : "closed"} open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
