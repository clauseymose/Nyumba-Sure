import Link from "next/link";
import { Building2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 text-white font-bold">
            <Building2 size={20} />
            Nyumba Sure
          </Link>
          <p className="text-sm">© {new Date().getFullYear()} Nyumba Sure. All rights reserved.</p>
          <div className="flex gap-4 text-sm">
            <Link href="/tenant" className="hover:text-white transition-colors">Browse</Link>
            <Link href="/register" className="hover:text-white transition-colors">List Property</Link>
            <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}