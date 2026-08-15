"use client";

import * as React from "react";
import { RiArrowRightLine } from "@remixicon/react";

import { Button } from "@/components/ui/button";

export function LinkEntryForm() {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;

    let target: string;
    try {
      const url = new URL(trimmed);
      target = `${url.pathname}${url.search}`;
    } catch {
      target = trimmed.startsWith("/")
        ? trimmed
        : `/card-printing?${trimmed.replace(/^\?/, "")}`;
    }

    if (!/[?&]data=/.test(target)) {
      setError(true);
      return;
    }

    window.location.href = target;
  };

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-2">
      <div className="flex w-full items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(false);
          }}
          placeholder="Paste the print link from the email"
          aria-invalid={error}
          className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
        />
        <Button type="submit">
          Go
          <RiArrowRightLine />
        </Button>
      </div>

      {error && (
        <p className="text-xs text-destructive">
          That doesn&apos;t look like a valid print link. Paste the full link
          from the email.
        </p>
      )}
    </form>
  );
}
