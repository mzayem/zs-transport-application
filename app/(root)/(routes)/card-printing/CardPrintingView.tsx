"use client";

import * as React from "react";
import {
  RiPrinterLine,
  RiShieldKeyholeLine,
  RiErrorWarningLine,
  RiBusLine,
} from "@remixicon/react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { REGEXP_ONLY_DIGITS } from "input-otp";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import type { PrintApplication } from "@/lib/card-printing";
import { verifyApplicationPin } from "./actions";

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
            <InputOTPSlot key={index} index={index} aria-invalid={status === "error"} />
          ))}
        </InputOTPGroup>
      </InputOTP>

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

function PrintableCard({ application }: { application: PrintApplication }) {
  const studentName =
    `${application.student_first_name} ${application.student_last_name}`.trim();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2 print:hidden">
        <h1 className="font-heading text-xl font-semibold text-foreground">
          Bus Pass — Ready to Print
        </h1>
        <Button onClick={() => window.print()}>
          <RiPrinterLine />
          Print
        </Button>
      </div>

      <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card print:border-0 print:shadow-none">
        <div className="flex items-center gap-2 bg-primary px-6 py-4 text-primary-foreground">
          <RiBusLine className="size-5" />
          <span className="font-heading text-sm font-semibold uppercase tracking-wide">
            ZS Transport — Student Bus Pass
          </span>
        </div>

        <div className="flex flex-col gap-5 p-6">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Student
            </span>
            <h2 className="font-heading text-xl font-semibold text-foreground">
              {studentName}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <DetailRow label="Date of birth" value={formatDate(application.student_dob)} />
            <DetailRow label="School" value={application.school_name} />
            <DetailRow label="Bus route" value={application.bus_route} />
            <DetailRow label="Pass order no." value={application.pass_order_number} />
          </div>

          <div className="h-px bg-border" />

          <div className="grid grid-cols-2 gap-4">
            <DetailRow label="Parent / guardian" value={application.parent_name} />
            <DetailRow label="Relationship" value={application.parent_relationship} />
            <DetailRow label="Phone" value={application.parent_phone} />
            <DetailRow label="Email" value={application.parent_email} />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Application {application.id}</span>
            <span>Issued {formatDate(application.created_at)}</span>
          </div>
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
