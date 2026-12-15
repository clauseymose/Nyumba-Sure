import Link from "next/link";
import { Building2 } from "lucide-react";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Register as Landlord" };

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-blue-600 font-bold text-xl">
            <Building2 size={28} />
            Nyumba Sure
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4">Register as a landlord</h1>
          <p className="text-sm text-gray-500 mt-1">
            Submit your details for admin verification
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <RegisterForm />
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-600 hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}