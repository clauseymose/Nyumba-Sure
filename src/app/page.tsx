import Link from "next/link";
import { Building2, Search, UserCheck, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50
      flex flex-col items-center justify-center px-4 py-16">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Building2 size={40} className="text-blue-600" />
          <h1 className="text-4xl font-bold text-gray-900">Nyumba Sure</h1>
        </div>
        <p className="text-lg text-gray-500 max-w-md">
          Find your next home or list your property — all in one place.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-xl">
        <Link
          href="/tenant"
          className="group flex flex-col items-center gap-4 bg-white rounded-3xl p-8
            border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200
            transition-all duration-200"
        >
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center
            group-hover:bg-blue-100 transition-colors">
            <Search size={28} className="text-blue-600" />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-bold text-gray-900">Browse Properties</h2>
            <p className="text-sm text-gray-500 mt-1">
              Search and find rentals near you
            </p>
          </div>
          <span className="text-xs bg-blue-600 text-white px-4 py-1.5 rounded-full font-medium">
            No login needed
          </span>
        </Link>

        <Link
          href="/register"
          className="group flex flex-col items-center gap-4 bg-white rounded-3xl p-8
            border border-gray-100 shadow-sm hover:shadow-md hover:border-green-200
            transition-all duration-200"
        >
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center
            group-hover:bg-green-100 transition-colors">
            <UserCheck size={28} className="text-green-600" />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-bold text-gray-900">List Your Property</h2>
            <p className="text-sm text-gray-500 mt-1">
              Register as a landlord and start listing
            </p>
          </div>
          <span className="text-xs bg-green-600 text-white px-4 py-1.5 rounded-full font-medium">
            Free to list
          </span>
        </Link>
      </div>

      <p className="mt-8 text-sm text-gray-400">
        Already have an account?{" "}
        <Link href="/login" className="text-blue-600 hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </main>
  );
}