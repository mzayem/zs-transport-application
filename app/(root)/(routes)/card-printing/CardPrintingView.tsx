"use client";

import * as React from "react";
import {
  RiPrinterLine,
  RiShieldKeyholeLine,
  RiErrorWarningLine,
} from "@remixicon/react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { REGEXP_ONLY_DIGITS } from "input-otp";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { BusPassCard, PASS_TYPE_COPY, type PassType } from "@/components/bus-pass/BusPassCard";
import type { PrintApplication } from "@/lib/card-printing";
import { verifyApplicationPin } from "./actions";

function subscribeNever() {
  return () => {};
}

function useMounted() {
  return React.useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function PinGate({
  pinHash,
  onVerified,
}: {
  pinHash: string;
  onVerified: () => void;
}) {
  const [pin, setPin] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "checking" | "error">(
    "idle",
  );
  const mounted = useMounted();

  const submit = async (value: string) => {
    if (value.length !== 6 || status === "checking") return;
    setStatus("checking");

    const isValid = await verifyApplicationPin(pinHash, value);

    if (isValid) {
      onVerified();
      return;
    }

    setStatus("error");
    setPin("");
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <RiShieldKeyholeLine className="size-6" />
      </span>

      <div>
        <h1 className="font-heading text-lg font-semibold text-foreground">
          Enter PIN to view pass
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Enter the 6-digit PIN sent to the parent&apos;s email to reveal this
          bus pass for printing.
        </p>
      </div>

      {mounted ? (
        <InputOTP
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          value={pin}
          onChange={(value) => {
            setPin(value);
            if (status === "error") setStatus("idle");
          }}
          onComplete={submit}
          disabled={status === "checking"}
        >
          <InputOTPGroup>
            {Array.from({ length: 6 }).map((_, index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={status === "error"}
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
      ) : (
        <div className="flex items-center rounded-lg" aria-hidden>
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex size-8 items-center justify-center border-y border-r border-input text-sm first:rounded-l-lg first:border-l last:rounded-r-lg"
            />
          ))}
        </div>
      )}

      {status === "checking" && (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Spinner className="size-3.5" />
          Verifying...
        </p>
      )}

      {status === "error" && (
        <p className="flex items-center gap-1.5 text-sm text-destructive">
          <RiErrorWarningLine className="size-4" />
          Incorrect PIN. Please try again.
        </p>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

function DetailsPanel({
  application,
  passType,
  onPassTypeChange,
}: {
  application: PrintApplication;
  passType: PassType;
  onPassTypeChange: (value: PassType) => void;
}) {
  const studentName =
    `${application.student_first_name} ${application.student_last_name}`.trim();

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 print:hidden">
      <div>
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          Student
        </span>
        <h2 className="font-heading text-xl font-semibold text-foreground">
          {studentName}
        </h2>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          Pass type
        </span>
        <Select
          value={passType}
          onValueChange={(value) => onPassTypeChange(value as PassType)}
        >
          <SelectTrigger className="max-w-56">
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

      <div className="h-px bg-border" />

      <div className="grid grid-cols-2 gap-4">
        <DetailRow
          label="Date of birth"
          value={formatDate(application.student_dob)}
        />
        <DetailRow label="School" value={application.school_name} />
        <DetailRow label="Bus route" value={application.bus_route} />
        <DetailRow
          label="Pass order no."
          value={application.pass_order_number}
        />
      </div>

      <div className="h-px bg-border" />

      <div className="grid grid-cols-2 gap-4">
        <DetailRow label="Parent / guardian" value={application.parent_name} />
        <DetailRow
          label="Relationship"
          value={application.parent_relationship}
        />
        <DetailRow label="Phone" value={application.parent_phone} />
        <DetailRow label="Email" value={application.parent_email} />
      </div>

      <div className="h-px bg-border" />

      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>Application {application.id}</span>
        <span>Issued {formatDate(application.created_at)}</span>
      </div>
    </div>
  );
}

function PrintableCard({ application }: { application: PrintApplication }) {
  const [passType, setPassType] = React.useState<PassType>("term");

  return (
    <div className="flex flex-col gap-6">
      <style>{`
        @media print {
          @page { size: 3.375in 2.125in; margin: 0; }
        }
      `}</style>

      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <h1 className="font-heading text-xl font-semibold text-foreground">
          Bus Pass — Ready to Print
        </h1>
        <div className="flex flex-col items-end gap-1">
          <Button onClick={() => window.print()}>
            <RiPrinterLine />
            Print
          </Button>
          <span className="text-[11px] text-muted-foreground">
            Prints at standard card size — 3.37in × 2.13in
          </span>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_auto]">
        <DetailsPanel
          application={application}
          passType={passType}
          onPassTypeChange={setPassType}
        />

        <div className="flex flex-col items-center gap-2 print:contents">
          <BusPassCard application={application} passType={passType} />
          <span className="text-[11px] text-muted-foreground print:hidden">
            Standard ID card size (CR80) — 3.37in × 2.13in
          </span>
        </div>
      </div>
    </div>
  );
}

export default function CardPrintingView({
  application,
}: {
  application: PrintApplication;
}) {
  const [verified, setVerified] = React.useState(false);

  if (!verified) {
    return (
      <PinGate
        pinHash={application.pin_hash}
        onVerified={() => setVerified(true)}
      />
    );
  }

  return <PrintableCard application={application} />;
}
