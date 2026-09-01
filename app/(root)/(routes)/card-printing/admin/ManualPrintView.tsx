"use client";

import * as React from "react";
import { RiPrinterLine, RiUpload2Line } from "@remixicon/react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BusPassCard,
  PASS_TYPE_COPY,
  type PassType,
} from "@/components/bus-pass/BusPassCard";
import type { PrintApplication } from "@/lib/card-printing";
import { cn } from "@/lib/utils";

type ManualFields = Omit<
  PrintApplication,
  "id" | "pin_hash" | "created_at" | "bus_route" | "student_photo"
>;

const EMPTY_FIELDS: ManualFields = {
  parent_name: "",
  parent_email: "",
  parent_phone: "",
  parent_relationship: "",
  student_first_name: "",
  student_last_name: "",
  student_dob: "",
  school_name: "",
  pass_order_number: "",
};

const BUS_ROUTES = [
  { value: "60", label: "Route 60" },
  { value: "611", label: "Route 611" },
];

type PhotoMode = "url" | "upload";

function generateId() {
  return `ADMIN-${Date.now().toString(36).toUpperCase()}`;
}

function Field({
  label,
  required,
  ...props
}: {
  label: string;
  required?: boolean;
} & React.ComponentProps<"input">) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </span>
      <input
        required={required}
        className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        {...props}
      />
    </label>
  );
}

export function ManualPrintView() {
  const [fields, setFields] = React.useState<ManualFields>(EMPTY_FIELDS);
  const [busRoute, setBusRoute] = React.useState("");
  const [passType, setPassType] = React.useState<PassType>("term");

  const [photoMode, setPhotoMode] = React.useState<PhotoMode>("url");
  const [photoUrl, setPhotoUrl] = React.useState("");
  const [photoDataUrl, setPhotoDataUrl] = React.useState("");
  const [photoFileName, setPhotoFileName] = React.useState("");

  const [id] = React.useState(generateId);
  const [createdAt] = React.useState(() => new Date().toISOString());

  const set =
    (key: keyof ManualFields) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setFields((prev) => ({ ...prev, [key]: value }));
    };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPhotoDataUrl("");
      setPhotoFileName("");
      return;
    }
    setPhotoFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoDataUrl(typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsDataURL(file);
  };

  const studentPhoto = photoMode === "url" ? photoUrl.trim() : photoDataUrl;
  const hasPhoto = studentPhoto.length > 0;

  const isValid =
    fields.student_first_name.trim() !== "" &&
    fields.student_last_name.trim() !== "" &&
    fields.pass_order_number.trim() !== "" &&
    busRoute !== "" &&
    hasPhoto;

  const application: PrintApplication = {
    ...fields,
    id,
    created_at: createdAt,
    pin_hash: "",
    bus_route: busRoute,
    student_photo: studentPhoto,
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    window.print();
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_auto] print:contents">
      <style>{`
        @media print {
          @page { size: 3.375in 2.125in; margin: 0; }
        }
      `}</style>

      <form
        onSubmit={submit}
        className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 print:hidden"
      >
        <div>
          <h1 className="font-heading text-lg font-semibold text-foreground">
            Print a bus pass manually
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Fill in the student&apos;s details — the pass on the right
            updates as you type.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Student first name"
            required
            value={fields.student_first_name}
            onChange={set("student_first_name")}
          />
          <Field
            label="Student last name"
            required
            value={fields.student_last_name}
            onChange={set("student_last_name")}
          />
          <Field
            label="Date of birth"
            type="date"
            value={fields.student_dob}
            onChange={set("student_dob")}
          />
          <Field
            label="School"
            value={fields.school_name}
            onChange={set("school_name")}
          />

          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Bus route<span className="text-destructive"> *</span>
            </span>
            <Select
              value={busRoute}
              onValueChange={(value) => setBusRoute(value ?? "")}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a route">
                  {(value: string) =>
                    BUS_ROUTES.find((route) => route.value === value)
                      ?.label ?? value
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {BUS_ROUTES.map((route) => (
                  <SelectItem key={route.value} value={route.value}>
                    {route.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Field
            label="Pass order no."
            required
            value={fields.pass_order_number}
            onChange={set("pass_order_number")}
          />
        </div>

        <div className="h-px bg-border" />

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Student photo<span className="text-destructive"> *</span>
            </span>
            <div className="inline-flex rounded-lg border border-border p-0.5">
              <button
                type="button"
                onClick={() => setPhotoMode("url")}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  photoMode === "url"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                URL
              </button>
              <button
                type="button"
                onClick={() => setPhotoMode("upload")}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  photoMode === "upload"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Upload
              </button>
            </div>
          </div>

          {photoMode === "url" ? (
            <input
              type="url"
              required
              placeholder="https://..."
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          ) : (
            <label className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-background px-3 text-sm text-muted-foreground transition-colors hover:border-ring hover:text-foreground">
              <RiUpload2Line className="size-4 shrink-0" />
              <span className="truncate">
                {photoFileName || "Choose an image file"}
              </span>
              <input
                type="file"
                accept="image/*"
                required={!photoDataUrl}
                onChange={handleFile}
                className="sr-only"
              />
            </label>
          )}
        </div>

        <div className="h-px bg-border" />

        <span className="text-xs font-medium text-muted-foreground">
          Parent / guardian (optional — shown on screen only, not printed)
        </span>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Parent / guardian name"
            value={fields.parent_name}
            onChange={set("parent_name")}
          />
          <Field
            label="Relationship"
            value={fields.parent_relationship}
            onChange={set("parent_relationship")}
          />
          <Field
            label="Phone"
            type="tel"
            value={fields.parent_phone}
            onChange={set("parent_phone")}
          />
          <Field
            label="Email"
            type="email"
            value={fields.parent_email}
            onChange={set("parent_email")}
          />
        </div>

        <Button type="submit" disabled={!isValid} className="self-end">
          <RiPrinterLine />
          Print
        </Button>
      </form>

      <div className="flex flex-col items-center gap-2 print:contents lg:sticky lg:top-6">
        <div className="flex flex-col gap-1.5 self-start print:hidden">
          <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Pass type
          </span>
          <Select
            value={passType}
            onValueChange={(value) => setPassType(value as PassType)}
          >
            <SelectTrigger className="w-40">
              <SelectValue>
                {(value: PassType) => `${PASS_TYPE_COPY[value].label} Pass`}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="term">Term Pass</SelectItem>
              <SelectItem value="annual">Annual Pass</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <BusPassCard application={application} passType={passType} />

        <span className="text-[11px] text-muted-foreground print:hidden">
          Standard ID card size (CR80) — 3.37in × 2.13in
        </span>
      </div>
    </div>
  );
}
