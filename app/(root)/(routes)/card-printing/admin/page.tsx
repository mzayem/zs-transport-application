import { redirect } from "next/navigation";

import { isAdminAuthenticated } from "@/lib/admin-auth";
import { ManualPrintView } from "./ManualPrintView";

export default async function AdminCardPrintingPage() {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    redirect("/");
  }

  return (
    <div className="flex flex-1 flex-col p-6 md:p-8 print:p-0">
      <ManualPrintView />
    </div>
  );
}
