"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  RiDashboardLine,
  RiPrinterLine,
  RiSidebarFoldLine,
  RiSidebarUnfoldLine,
} from "@remixicon/react";
import { SIDEBAR_NAV, SITE, type SidebarNavItem } from "@/lib/data";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AdminPanel } from "@/components/layout/AdminPanel";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "zs-sidebar-collapsed";
const COLLAPSE_EVENT = "zs-sidebar-collapsed-change";

function readCollapsed() {
  return localStorage.getItem(STORAGE_KEY) === "1";
}

function readCollapsedServer() {
  return false;
}

function writeCollapsed(value: boolean) {
  localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  window.dispatchEvent(new Event(COLLAPSE_EVENT));
}

function subscribeCollapsed(callback: () => void) {
  window.addEventListener(COLLAPSE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(COLLAPSE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function useSidebarCollapsed() {
  const collapsed = React.useSyncExternalStore(
    subscribeCollapsed,
    readCollapsed,
    readCollapsedServer,
  );
  return [collapsed, writeCollapsed] as const;
}

const NAV_ICONS: Record<
  SidebarNavItem["icon"],
  React.ComponentType<{ className?: string }>
> = {
  dashboard: RiDashboardLine,
  printer: RiPrinterLine,
};

export function SidebarNav({
  onNavigate,
  collapsed = false,
}: {
  onNavigate?: () => void;
  collapsed?: boolean;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-1 flex-col gap-1 p-3">
      {SIDEBAR_NAV.map((item) => {
        const Icon = NAV_ICONS[item.icon];
        const isActive = pathname === item.href;

        const link = (
          <Link
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            aria-label={collapsed ? item.label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg py-2.5 text-sm font-medium transition-colors",
              collapsed ? "justify-center px-0" : "px-3",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4.5 shrink-0" />
            {!collapsed && <span className="flex-1">{item.label}</span>}
          </Link>
        );

        if (!collapsed) {
          return <React.Fragment key={item.label}>{link}</React.Fragment>;
        }

        return (
          <Tooltip key={item.label}>
            <TooltipTrigger render={link} />
            <TooltipContent>{item.label}</TooltipContent>
          </Tooltip>
        );
      })}
    </nav>
  );
}

export default function Sidebar({
  adminAuthenticated = false,
}: {
  adminAuthenticated?: boolean;
}) {
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  return (
    <TooltipProvider delay={100}>
      <aside
        className={cn(
          "sticky top-0 hidden h-svh shrink-0 flex-col border-r border-border bg-background transition-[width] duration-200 ease-out md:flex print:hidden",
          collapsed ? "w-18" : "w-64",
        )}
      >
        <div
          className={cn(
            "relative flex h-16 shrink-0 items-center border-b border-border",
            collapsed ? "justify-center px-2" : "px-5",
          )}
        >
          {collapsed ? (
            <Image
              src="/images/ZS-Icon.png"
              alt={SITE.name}
              width={54}
              height={54}
              priority
              className="size-8 "
            />
          ) : (
            <Image
              src="/images/ZS-Main-logo.png"
              alt={SITE.name}
              width={160}
              height={43}
              priority
              className="h-9 w-auto "
            />
          )}
        </div>

        <SidebarNav collapsed={collapsed} />

        <AdminPanel authenticated={adminAuthenticated} collapsed={collapsed} />

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3.5 top-14 flex size-7 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground"
        >
          {collapsed ? (
            <RiSidebarUnfoldLine className="size-3.5" />
          ) : (
            <RiSidebarFoldLine className="size-3.5" />
          )}
        </button>
      </aside>
    </TooltipProvider>
  );
}
