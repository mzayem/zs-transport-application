// Admin dashboard for Z&S Transport (https://zandstransport.co.uk/).
// Internal tooling only — grows one feature at a time.

export const SITE = {
  name: "Z&S Transport",
};

export type FeatureStatus = "live" | "coming-soon";

export type SidebarNavItem = {
  label: string;
  href: string;
  icon: "dashboard" | "printer";
  status: FeatureStatus;
};

export const SIDEBAR_NAV: SidebarNavItem[] = [
  { label: "Dashboard", href: "/", icon: "dashboard", status: "live" },
  { label: "Card Printing", href: "/card-printing", icon: "printer", status: "coming-soon" },
];

export type DashboardTile = {
  id: string;
  title: string;
  description: string;
  icon: "printer";
  href: string;
  status: FeatureStatus;
};

export const DASHBOARD_TILES: DashboardTile[] = [
  {
    id: "card-printing",
    title: "Card Printing",
    description: "Print bus and coach passes directly from the dashboard.",
    icon: "printer",
    href: "/card-printing",
    status: "coming-soon",
  },
];
