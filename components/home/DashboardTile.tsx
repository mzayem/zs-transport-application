"use client";

import Link from "next/link";
import { RiPrinterLine, RiArrowRightUpLine, RiTimeLine } from "@remixicon/react";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { DashboardTile as DashboardTileData } from "@/lib/data";

const TILE_ICONS: Record<DashboardTileData["icon"], React.ComponentType<{ className?: string }>> = {
  printer: RiPrinterLine,
};

export default function DashboardTile({ tile }: { tile: DashboardTileData }) {
  const Icon = TILE_ICONS[tile.icon];
  const isLive = tile.status === "live";

  const handleComingSoon = (e: React.MouseEvent) => {
    e.preventDefault();
    toast.add({
      title: "Coming Soon",
      description: `${tile.title} isn't available yet — check back soon.`,
      type: "info",
    });
  };

  return (
    <Link
      href={tile.href}
      onClick={isLive ? undefined : handleComingSoon}
      aria-disabled={!isLive}
      className={cn(
        "group relative flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition-all",
        isLive
          ? "hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
          : "hover:border-border",
      )}
    >
      {!isLive && (
        <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-secondary-foreground">
          <RiTimeLine className="size-3" />
          Coming Soon
        </span>
      )}

      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-xl",
          isLive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
        )}
      >
        <Icon className="size-6" />
      </span>

      <div className="flex-1">
        <h3 className="mb-2 font-heading text-lg font-semibold text-foreground">
          {tile.title}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {tile.description}
        </p>
      </div>

      <span
        className={cn(
          "inline-flex items-center gap-1.5 text-sm font-medium",
          isLive ? "text-primary" : "text-muted-foreground",
        )}
      >
        {isLive ? "Open" : "Notify me"}
        <RiArrowRightUpLine
          className={cn(
            "size-4 transition-transform",
            isLive && "group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
          )}
        />
      </span>
    </Link>
  );
}
