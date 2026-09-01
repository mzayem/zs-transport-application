import Image from "next/image";
import {
  RiCalendarCheckLine,
  RiForbidLine,
  RiUserLine,
} from "@remixicon/react";

import type { PrintApplication } from "@/lib/card-printing";

export type PassType = "term" | "annual";

export const PASS_TYPE_COPY: Record<PassType, { label: string }> = {
  term: { label: "Term" },
  annual: { label: "Annual" },
};

function getValidityLabel(passType: PassType): string {
  const year = new Date().getFullYear();
  if (passType === "term") {
    return `Valid from Sept-Dec ${String(year).slice(-2)}`;
  }
  return `Valid from ${year}/${year + 1} School Year`;
}

function StudentPhoto({ src }: { src: string }) {
  if (!src || !/^(https?:\/\/|data:image\/)/.test(src)) {
    return (
      <div className="flex size-full items-center justify-center">
        <RiUserLine className="size-8 text-[#1c1c5c]/30" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt="Student photo"
      fill
      sizes="105px"
      className="object-cover"
    />
  );
}

/**
 * Canonical size is 540x340 design px (1in = 160px), scaled to 0.6 for
 * print so the rendered box lands on 3.375in x 2.125in (CR80 card size)
 * at the browser's 96px/in print reference.
 */
export function BusPassCard({
  application,
  passType,
}: {
  application: PrintApplication;
  passType: PassType;
}) {
  const studentName =
    `${application.student_first_name} ${application.student_last_name}`.trim();
  const copy = PASS_TYPE_COPY[passType];
  const validity = getValidityLabel(passType);

  return (
    <div
      className="relative flex h-85 w-135 flex-col overflow-hidden rounded-2xl bg-white text-[#1c1c5c] shadow-lg ring-1 ring-foreground/10 print:fixed print:inset-0 print:m-0 print:origin-top-left print:scale-[0.6] print:rounded-none print:shadow-none print:ring-0"
      style={{
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
    >
      <div className="relative flex h-18.5 shrink-0 items-center overflow-hidden px-5">
        <div
          className="pointer-events-none absolute right-0 top-0 h-full w-28 bg-[#1c1c5c]"
          style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
        />
        <div
          className="pointer-events-none absolute right-6 top-0 h-full w-8 bg-[#f8a020]"
          style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
        />
        <Image
          src="/images/ZS-Main-logo.png"
          alt="Z&S Transport"
          width={160}
          height={43}
          className="relative h-9 w-auto"
        />
      </div>

      <div className="flex h-14 shrink-0 items-center bg-[#1c1c5c] px-5">
        <span className="truncate font-heading text-3xl font-bold uppercase tracking-wide text-white">
          {studentName}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between px-5 py-3">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-2">
            <div className="leading-tight">
              <div className="font-heading text-4xl font-extrabold uppercase tracking-tight text-[#1c1c5c]">
                Bus
              </div>

              <div className="font-heading text-2xl font-extrabold uppercase tracking-tight text-[#f8a020]">
                {copy.label} Pass
              </div>
            </div>

            <div className="text-[10px] font-semibold uppercase tracking-wide text-[#1c1c5c]">
              Route:{" "}
              <span className="text-2xl font-extrabold text-[#f8a020]">
                {application.bus_route}
              </span>
            </div>

            <div className="mt-1 flex flex-col gap-1 text-[9px] font-semibold uppercase tracking-wide text-[#1c1c5c]">
              <span className="flex items-center gap-1">
                <RiCalendarCheckLine className="size-3 shrink-0 text-[#f8a020]" />
                {validity}
              </span>

              <span className="flex items-center gap-1">
                <RiForbidLine className="size-3 shrink-0 text-[#f8a020]" />
                Non-transferable
              </span>
            </div>
          </div>

          <div className="relative h-33.75 w-26.25 shrink-0 overflow-hidden mr-4 rounded-md border-2 border-[#f8a020] bg-[#1c1c5c]/5">
            <StudentPhoto src={application.student_photo} />
          </div>
        </div>

        <div className="flex items-end justify-between text-[8px] font-medium">
          <span className="text-[#1c1c5c]/60">
            No. {application.pass_order_number}
          </span>

          <span className="font-semibold tracking-wide text-[#1c1c5c] italic">
            SAFE &bull; RELIABLE &bull; PROFESSIONAL
          </span>
        </div>
      </div>
    </div>
  );
}
