import { SITE } from "@/lib/data";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="shrink-0 border-t border-border px-5 py-4 print:hidden">
      <p className="text-center text-xs text-muted-foreground md:text-left">
        © {year} {SITE.name}. Internal use only.
      </p>
    </footer>
  );
}
