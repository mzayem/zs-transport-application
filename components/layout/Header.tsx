"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerClose,
} from "@/components/ui/drawer";
import { RiMenuLine, RiCloseLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/data";
import { SidebarNav } from "@/components/layout/Sidebar";
import { AdminPanel } from "@/components/layout/AdminPanel";

export default function Header({
  adminAuthenticated = false,
}: {
  adminAuthenticated?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between border-b border-border bg-background px-5 md:hidden print:hidden">
      <Link href="/" aria-label={`${SITE.name} — home`} className="flex items-center">
        <Image
          src="/images/ZS-Main-logo.png"
          alt={SITE.name}
          width={160}
          height={43}
          priority
          className="h-8 w-auto dark:brightness-0 dark:invert"
        />
      </Link>

      <Drawer open={open} onOpenChange={setOpen} swipeDirection="left">
        <Button
          variant="outline"
          size="icon-lg"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          <RiMenuLine className="size-5" />
        </Button>
        <DrawerContent className="flex h-full w-72 max-w-[80vw] flex-col rounded-none border-r border-border bg-background">
          <DrawerHeader className="flex shrink-0 flex-row items-center justify-between border-b border-border p-5">
            <DrawerTitle className="font-heading text-sm font-semibold text-foreground">
              {SITE.name}
            </DrawerTitle>
            <DrawerClose
              render={<Button variant="ghost" size="icon-sm" />}
              aria-label="Close menu"
            >
              <RiCloseLine className="size-4" />
            </DrawerClose>
          </DrawerHeader>

          <div id="mobile-nav" className="flex flex-1 flex-col overflow-y-auto">
            <SidebarNav onNavigate={() => setOpen(false)} />
            <AdminPanel authenticated={adminAuthenticated} />
          </div>
        </DrawerContent>
      </Drawer>
    </header>
  );
}
