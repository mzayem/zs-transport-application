import DashboardTile from "@/components/home/DashboardTile";
import { ModeToggle } from "@/components/ui/ModeToggle";
import { DASHBOARD_TILES } from "@/lib/data";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between gap-2">
        <h1 className="font-heading text-xl font-semibold text-foreground">
          Dashboard
        </h1>

        <ModeToggle />
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {DASHBOARD_TILES.map((tile) => (
          <DashboardTile key={tile.id} tile={tile} />
        ))}
      </div>
    </div>
  );
}
