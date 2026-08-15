"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { RiDashboardLine, RiPrinterLine } from "@remixicon/react";
import { SIDEBAR_NAV, SITE, type SidebarNavItem } from "@/lib/data";
import { cn } from "@/lib/utils";

const NAV_ICONS: Record<
  SidebarNavItem["icon"],
  React.ComponentType<{ className?: string }>
> = {
  dashboard: RiDashboardLine,
  printer: RiPrinterLine,
};

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-1 flex-col gap-1 p-3">
      {SIDEBAR_NAV.map((item) => {
        const Icon = NAV_ICONS[item.icon];
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4.5 shrink-0" />
            <span className="flex-1">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col border-r border-border bg-background md:flex print:hidden">
      <div className="flex h-16 shrink-0 items-center border-b border-border px-5">
        <Image
          src="/images/ZS-Main-logo.png"
          alt={SITE.name}
          width={160}
          height={43}
          priority
          className="h-9 w-auto"
        />
      </div>

      <SidebarNav />
    </aside>
  );
}
