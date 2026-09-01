"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  RiLogoutBoxLine,
  RiPrinterLine,
  RiShieldKeyholeLine,
} from "@remixicon/react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "@/components/ui/toast";
import { adminLogin, adminLogout } from "@/lib/admin-actions";
import { cn } from "@/lib/utils";

function PanelButton({
  icon: Icon,
  label,
  collapsed,
  className,
  ...props
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  collapsed: boolean;
} & React.ComponentProps<typeof Button>) {
  const button = (
    <Button
      variant="ghost"
      aria-label={collapsed ? label : undefined}
      className={cn(
        "w-full text-muted-foreground hover:text-foreground",
        collapsed ? "justify-center px-0" : "justify-start gap-3 px-3",
        className,
      )}
      {...props}
    >
      <Icon className="size-4.5 shrink-0" />
      {!collapsed && <span className="flex-1 text-left">{label}</span>}
    </Button>
  );

  if (!collapsed) return button;

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function AdminLoginDrawer({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [password, setPassword] = React.useState("");
  const [checking, setChecking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [wasOpen, setWasOpen] = React.useState(open);
  const inputRef = React.useRef<HTMLInputElement>(null);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPassword("");
      setError(null);
      setChecking(false);
    }
  }

  React.useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || checking) return;
    setChecking(true);
    setError(null);

    const result = await adminLogin(password);

    if (result.ok) {
      onSuccess();
      onOpenChange(false);
      toast.add({ title: "Admin session started", type: "success" });
      return;
    }

    setChecking(false);
    setPassword("");

    setError(
      result.error === "locked"
        ? `Too many attempts. Try again in ${result.retryAfterSeconds}s.`
        : "Incorrect password.",
    );
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="mx-auto w-full max-w-sm">
        <form onSubmit={submit} className="flex flex-1 flex-col">
          <DrawerHeader>
            <DrawerTitle>Admin login</DrawerTitle>
            <DrawerDescription>
              Enter the admin password to print bus passes manually.
            </DrawerDescription>
          </DrawerHeader>

          <div className="flex flex-col gap-2 p-4">
            <input
              ref={inputRef}
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Password"
              autoComplete="current-password"
              aria-invalid={!!error}
              disabled={checking}
              className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>

          <DrawerFooter className="flex-row justify-end gap-2">
            <DrawerClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DrawerClose>
            <Button type="submit" disabled={!password || checking}>
              {checking ? "Checking..." : "Log in"}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}

export function AdminPanel({
  authenticated,
  collapsed = false,
}: {
  authenticated: boolean;
  collapsed?: boolean;
}) {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = React.useState(authenticated);
  const [prevAuthenticated, setPrevAuthenticated] = React.useState(authenticated);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  if (authenticated !== prevAuthenticated) {
    setPrevAuthenticated(authenticated);
    setLoggedIn(authenticated);
  }

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    await adminLogout();
    setLoggedIn(false);
    setLoggingOut(false);
    router.refresh();
    toast.add({ title: "Logged out", type: "info" });
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-1 border-t border-border p-3",
        collapsed && "items-center",
      )}
    >
      {loggedIn ? (
        <>
          <PanelButton
            icon={RiPrinterLine}
            label="Manual print"
            collapsed={collapsed}
            render={<Link href="/card-printing/admin" />}
          />
          <PanelButton
            icon={RiLogoutBoxLine}
            label={loggingOut ? "Logging out..." : "Logout"}
            collapsed={collapsed}
            onClick={handleLogout}
            disabled={loggingOut}
          />
        </>
      ) : (
        <PanelButton
          icon={RiShieldKeyholeLine}
          label="Admin"
          collapsed={collapsed}
          onClick={() => setDrawerOpen(true)}
        />
      )}

      <AdminLoginDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onSuccess={() => {
          setLoggedIn(true);
          router.refresh();
        }}
      />
    </div>
  );
}
