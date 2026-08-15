"use client";

import Link from "next/link";
import { RiPrinterLine, RiArrowRightUpLine } from "@remixicon/react";
import type { DashboardTile as DashboardTileData } from "@/lib/data";

const TILE_ICONS: Record<DashboardTileData["icon"], React.ComponentType<{ className?: string }>> = {
  printer: RiPrinterLine,
};

export default function DashboardTile({ tile }: { tile: DashboardTileData }) {
  const Icon = TILE_ICONS[tile.icon];

  return (
    <Link
      href={tile.href}
      className="group relative flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
    >
      <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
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

      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
        Open
        <RiArrowRightUpLine className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  );
}
