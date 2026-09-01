import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Sidebar from "@/components/layout/Sidebar";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export default async function setupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adminAuthenticated = await isAdminAuthenticated();

  return (
    <div className="flex min-h-svh w-full">
      <Sidebar adminAuthenticated={adminAuthenticated} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header adminAuthenticated={adminAuthenticated} />
        <main className="flex flex-1 flex-col">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
