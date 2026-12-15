import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Navbar } from "@/components/layout/Navbar";
import { landlordNav } from "@/config/navigation";

export default function LandlordLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar items={landlordNav} title="Landlord Portal" />
        <main className="flex-1 min-w-0 p-6 pb-24 lg:pb-6">
          {children}
        </main>
      </div>
      <MobileNav items={landlordNav} />
    </div>
  );
}