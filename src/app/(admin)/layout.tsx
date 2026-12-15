import { Sidebar }   from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { Navbar }    from "@/components/layout/Navbar";
import { adminNav }  from "@/config/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar items={adminNav} title="Admin Panel" />
        <main className="flex-1 min-w-0 p-6 pb-24 lg:pb-6 overflow-x-hidden">
          {children}
        </main>
      </div>
      <MobileNav items={adminNav} />
    </div>
  );
}