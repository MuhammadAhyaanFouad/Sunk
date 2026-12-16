"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Archive,
  RefreshCw,
  Gamepad2,
  Target,
  Wallet,
  Sparkles,
  Trophy,
  Heart,
  Users,
  BarChart3,
  Gift,
  Settings,
  X,
  Command,
  ChevronRight,
  Crown,
  Pin,
  PinOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { Progress } from "@/components/ui/Progress";
import { useApp } from "@/context/app-context";
import { Skeleton } from "@/components/ui/Skeleton";
import { SearchKeycap } from "@/components/ui/Keycap";

const NAV_SECTIONS: { label: string; items: { label: string; href: string; icon: typeof LayoutDashboard }[] }[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/app", icon: LayoutDashboard }],
  },
  {
    label: "Track",
    items: [
      { label: "Vault", href: "/app/vault", icon: Archive },
      { label: "Subscriptions", href: "/app/subscriptions", icon: RefreshCw },
      { label: "Library", href: "/app/library", icon: Gamepad2 },
    ],
  },
  {
    label: "Plan",
    items: [
      { label: "Goals", href: "/app/goals", icon: Target },
      { label: "Budget", href: "/app/budget", icon: Wallet },
    ],
  },
  {
    label: "Discover",
    items: [
      { label: "Insights", href: "/app/insights", icon: Sparkles },
      { label: "Achievements", href: "/app/achievements", icon: Trophy },
      { label: "Wishlist", href: "/app/wishlist", icon: Heart },
    ],
  },
  {
    label: "Social",
    items: [
      { label: "Friends", href: "/app/friends", icon: Users },
      { label: "Leaderboards", href: "/app/leaderboards", icon: BarChart3 },
    ],
  },
];

function NavItem({
  item,
  active,
  onNavigate,
}: {
  item: { label: string; href: string; icon: typeof LayoutDashboard };
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={item.label}
      aria-current={active ? "page" : undefined}
      style={active ? { borderColor: "#2A5A3B" } : undefined}
      className={cn(
        "group relative flex items-center gap-[11px] rounded-[9px] border border-transparent px-3 py-2 text-[13.5px] font-medium transition-colors duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] cursor-pointer",
        active ? "bg-primary-soft text-ink" : "text-ink-faint hover:bg-surface-raised hover:text-ink-soft",
      )}
    >
      <Icon
        className={cn("size-4.5 shrink-0 transition-colors", active ? "text-primary" : "text-ink-faint group-hover:text-ink-soft")}
        aria-hidden
      />
      <span className="whitespace-nowrap opacity-100 transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] lg:pointer-events-none lg:-translate-x-1 lg:opacity-0 lg:group-data-[expanded=true]/side:pointer-events-auto lg:group-data-[expanded=true]/side:translate-x-0 lg:group-data-[expanded=true]/side:opacity-100">
        {item.label}
      </span>
      {active && (
        <span
          className="ml-auto size-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_8px_rgba(57,255,106,0.8)] lg:absolute lg:right-3 lg:top-1/2 lg:ml-0 lg:-translate-y-1/2 lg:opacity-0 lg:transition-opacity lg:duration-[200ms] lg:ease-[cubic-bezier(0.32,0.72,0,1)] lg:group-data-[expanded=true]/side:opacity-100"
          aria-hidden
        />
      )}
    </Link>
  );
}

export function Sidebar({
  open,
  onClose,
  onSearch,
  pinned,
  onTogglePin,
}: {
  open: boolean;
  onClose: () => void;
  onSearch?: () => void;
  pinned: boolean;
  onTogglePin: () => void;
}) {
  const pathname = usePathname();
  const { profile, loading, isDemo, prefs } = useApp();

  // Desktop rail: expands on hover (after a short intent delay so it doesn't
  // flicker when the mouse just crosses it) or stays open when pinned.
  // Pin state lives in AppShell so the main content can shift when pinned.
  const [hovered, setHovered] = useState(false);
  const intentTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const expanded = pinned || hovered;

  useEffect(() => () => {
    if (intentTimer.current) clearTimeout(intentTimer.current);
  }, []);

  const handleEnter = () => {
    if (intentTimer.current) clearTimeout(intentTimer.current);
    intentTimer.current = setTimeout(() => setHovered(true), 150);
  };

  const handleLeave = () => {
    if (intentTimer.current) clearTimeout(intentTimer.current);
    setHovered(false);
  };

  const body = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-2 pt-6 lg:hidden">
        <Link href="/" className="flex items-center gap-2.5" onClick={onClose} aria-label="Sunk home">
          <Logo />
        </Link>
        <button
          onClick={onClose}
          aria-label="Close navigation"
          className="rounded-lg p-1.5 text-ink-faint hover:bg-white/[0.06] hover:text-ink lg:hidden"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Icon stays anchored left like the nav items: with mx-[13px] + px-3.5 it lands dead-center in the 68px rail, and never gets shoved out by the (faded-out but still in-flow) label when collapsing. */}
      <button
        onClick={() => {
          onClose();
          onSearch?.();
        }}
        title="Quick search"
        aria-label="Quick search"
        className="mx-4 mt-4 mb-2 relative flex items-center gap-2 rounded-xl border border-edge bg-surface-raised px-3.5 py-2.5 text-[13px] font-medium text-ink-faint transition-colors hover:border-edge-strong hover:text-ink-soft lg:mx-[13px] cursor-pointer"
      >
        <Command className="size-3.5 shrink-0" aria-hidden />
        <span className="whitespace-nowrap opacity-100 transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] lg:pointer-events-none lg:-translate-x-1 lg:opacity-0 lg:group-data-[expanded=true]/side:pointer-events-auto lg:group-data-[expanded=true]/side:translate-x-0 lg:group-data-[expanded=true]/side:opacity-100">
          Quick search
        </span>
        <kbd className="ml-auto shrink-0 rounded-md border border-edge bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-ink-faint lg:absolute lg:right-3 lg:top-1/2 lg:ml-0 lg:-translate-y-1/2 lg:opacity-0 lg:transition-opacity lg:duration-[200ms] lg:ease-[cubic-bezier(0.32,0.72,0,1)] lg:group-data-[expanded=true]/side:opacity-100">
          <SearchKeycap />
        </kbd>
      </button>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-4 pb-6 pt-2 lg:px-3 lg:pb-2 [mask-image:linear-gradient(to_bottom,black_calc(100%_-_28px),transparent)]" aria-label="Primary">
        <div className="flex min-h-full flex-col justify-between gap-4">
        {NAV_SECTIONS.map((section) => {
          const items = section.items.filter((item) => !(item.href === "/app/leaderboards" && !prefs.leaderboards));
          if (items.length === 0) return null;
          return (
            <div key={section.label}>
              <div className="grid transition-[grid-template-rows] duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] [grid-template-rows:1fr] lg:[grid-template-rows:0fr] lg:group-data-[expanded=true]/side:[grid-template-rows:1fr]">
                <p className="min-h-0 overflow-hidden px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-faint/70 lg:opacity-0 lg:transition-opacity lg:duration-[200ms] lg:ease-[cubic-bezier(0.32,0.72,0,1)] lg:group-data-[expanded=true]/side:opacity-100">
                  {section.label}
                </p>
              </div>
              <div className="space-y-0.5">
                {items.map((item) => (
                  <NavItem key={item.href} item={item} active={pathname === item.href} onNavigate={onClose} />
                ))}
              </div>
            </div>
          );
        })}

        <div className="space-y-0.5">
          <Link
            href="/app/wrapped"
            onClick={onClose}
            title="Wrapped"
            style={pathname === "/app/wrapped" ? { borderColor: "#2A5A3B" } : undefined}
            className={cn(
              "relative flex items-center gap-[11px] rounded-[9px] border border-transparent px-3 py-2 text-[13.5px] font-medium transition-colors duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] cursor-pointer",
              pathname === "/app/wrapped" ? "bg-primary-soft text-ink" : "text-ink-faint hover:bg-white/[0.04] hover:text-ink-soft",
            )}
          >
            <span className="relative shrink-0">
              <Gift className={cn("size-4.5", pathname === "/app/wrapped" ? "text-primary" : "text-ink-faint")} aria-hidden />
              <motion.span
                className="absolute -right-1 -top-1 size-2 rounded-full bg-violet shadow-[0_0_8px_rgba(167,139,250,0.9)]"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 2.4 }}
                aria-hidden
              />
            </span>
            <span className="whitespace-nowrap opacity-100 transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] lg:pointer-events-none lg:-translate-x-1 lg:opacity-0 lg:group-data-[expanded=true]/side:pointer-events-auto lg:group-data-[expanded=true]/side:translate-x-0 lg:group-data-[expanded=true]/side:opacity-100">
              Wrapped
            </span>
            <span className="ml-auto shrink-0 rounded-full bg-violet/15 px-2 py-0.5 text-[10px] font-semibold text-violet lg:absolute lg:right-3 lg:top-1/2 lg:ml-0 lg:-translate-y-1/2 lg:opacity-0 lg:transition-opacity lg:duration-[200ms] lg:ease-[cubic-bezier(0.32,0.72,0,1)] lg:group-data-[expanded=true]/side:opacity-100">
              2025
            </span>
          </Link>
        </div>

        <Link
          href="/app/settings"
          onClick={onClose}
          title="Settings"
          style={pathname.startsWith("/app/settings") ? { borderColor: "#2A5A3B" } : undefined}
          className={cn(
            "flex items-center gap-[11px] rounded-[9px] border border-transparent px-3 py-2 text-[13.5px] font-medium transition-colors duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] cursor-pointer",
            pathname.startsWith("/app/settings") ? "bg-primary-soft text-ink" : "text-ink-faint hover:bg-white/[0.04] hover:text-ink-soft",
          )}
        >
          <Settings className={cn("size-4.5 shrink-0", pathname.startsWith("/app/settings") ? "text-primary" : "text-ink-faint")} aria-hidden />
          <span className="whitespace-nowrap opacity-100 transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] lg:pointer-events-none lg:-translate-x-1 lg:opacity-0 lg:group-data-[expanded=true]/side:pointer-events-auto lg:group-data-[expanded=true]/side:translate-x-0 lg:group-data-[expanded=true]/side:opacity-100">
            Settings
          </span>
        </Link>
        </div>

        {/* Footer items (pin + profile) now participate in flex distribution */}
        <div className="border-t border-white/[0.06] pt-4 flex flex-col gap-2">
          {isDemo && (
            <div className="grid transition-[grid-template-rows] duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] [grid-template-rows:1fr] lg:pointer-events-none lg:[grid-template-rows:0fr] lg:group-data-[expanded=true]/side:pointer-events-auto lg:group-data-[expanded=true]/side:[grid-template-rows:1fr]">
              <div className="flex min-h-0 items-center justify-between overflow-hidden rounded-lg border border-dashed border-edge px-3 py-2 text-[11px] text-ink-faint lg:opacity-0 lg:transition-opacity lg:duration-[250ms] lg:ease-[cubic-bezier(0.25,0.46,0.45,0.94)] lg:group-data-[expanded=true]/side:opacity-100">
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-warning animate-pulse" aria-hidden />
                  Demo mode
                </span>
                <span>Seeded data</span>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={onTogglePin}
            aria-pressed={pinned}
            title={pinned ? "Unpin sidebar" : "Pin sidebar"}
            aria-label={pinned ? "Unpin sidebar" : "Pin sidebar"}
            className="flex items-center gap-3 rounded-xl px-2 py-2 text-[13.5px] font-medium text-ink-faint transition-colors hover:bg-white/[0.04] hover:text-ink-soft cursor-pointer"
          >
            {pinned ? (
              <PinOff className="size-4.5 shrink-0 text-primary" aria-hidden />
            ) : (
              <Pin className="size-4.5 shrink-0" aria-hidden />
            )}
            <span className="whitespace-nowrap opacity-100 transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] lg:pointer-events-none lg:-translate-x-1 lg:opacity-0 lg:group-data-[expanded=true]/side:pointer-events-auto lg:group-data-[expanded=true]/side:translate-x-0 lg:group-data-[expanded=true]/side:opacity-100">
              {pinned ? "Unpin sidebar" : "Pin sidebar"}
            </span>
          </button>
          <Link href="/app/profile" onClick={onClose} title="Profile" className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/[0.04] cursor-pointer">
            <span className="shrink-0 transition-transform duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] lg:-translate-x-2 lg:group-data-[expanded=true]/side:translate-x-0">
              {loading || !profile ? (
                <Skeleton className="size-9 rounded-full" />
              ) : (
                <Avatar src={profile.avatarUrl} name={profile.displayName} size="md" />
              )}
            </span>
            <div className="min-w-0 flex-1 lg:opacity-0 lg:transition-opacity lg:duration-[250ms] lg:ease-[cubic-bezier(0.25,0.46,0.45,0.94)] lg:group-data-[expanded=true]/side:opacity-100">
              <p className="truncate text-[13px] font-semibold text-ink">{profile?.displayName ?? "…"}</p>
              <p className="flex items-center gap-1 text-[11px] text-ink-faint">
                Lv {profile?.level ?? "…"}
                <span aria-hidden>·</span>
                {profile?.xp?.toLocaleString() ?? ""} XP
              </p>
            </div>
            {profile?.plan === "premium" ? (
              <Crown className="size-4 text-warning lg:opacity-0 lg:transition-opacity lg:duration-[250ms] lg:ease-[cubic-bezier(0.25,0.46,0.45,0.94)] lg:group-data-[expanded=true]/side:opacity-100" aria-label="Premium" />
            ) : (
              <ChevronRight className="size-4 text-ink-faint lg:opacity-0 lg:transition-opacity lg:duration-[250ms] lg:ease-[cubic-bezier(0.25,0.46,0.45,0.94)] lg:group-data-[expanded=true]/side:opacity-100" aria-hidden />
            )}
          </Link>
          {profile && (
            <div className="grid transition-[grid-template-rows] duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] [grid-template-rows:1fr] lg:pointer-events-none lg:[grid-template-rows:0fr] lg:group-data-[expanded=true]/side:pointer-events-auto lg:group-data-[expanded=true]/side:[grid-template-rows:1fr]">
              <div className="mt-1 min-h-0 overflow-hidden px-2 lg:opacity-0 lg:transition-opacity lg:duration-[250ms] lg:ease-[cubic-bezier(0.25,0.46,0.45,0.94)] lg:group-data-[expanded=true]/side:opacity-100">
                <Progress value={profile.xp % profile.xpToNextLevel} max={profile.xpToNextLevel} className="h-1" />
                <p className="mt-1 text-[10px] text-ink-faint tabular">
                  {profile.xpToNextLevel - (profile.xp % profile.xpToNextLevel)} XP to level {profile.level + 1}
                </p>
              </div>
            </div>
          )}
        </div>
      </nav>
    </div>
  );

  return (
    <>
      <aside
        data-expanded={expanded}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        className={cn(
          "fixed bottom-0 left-0 top-16 z-30 hidden w-[68px] overflow-hidden border-r border-white/[0.06] bg-sidebar transition-[width] duration-[250ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] will-change-[width] group/side lg:block",
          expanded && "lg:w-[264px]",
        )}
      >
        {body}
      </aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={onClose}
              aria-hidden
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] border-r border-white/[0.06] bg-sidebar lg:hidden"
            >
              {body}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
