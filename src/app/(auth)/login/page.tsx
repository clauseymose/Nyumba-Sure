import Link from "next/link";
import { Building2 } from "lucide-react";
import { LoginForm } from "@/features/auth/components/LoginForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-blue-600 font-bold text-xl">
            <Building2 size={28} />
            Nyumba Sure
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4">Welcome back</h1>
          <p className="text-sm text-gray-500 mt-1">Log in to your account</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <LoginForm />

          <div className="text-right mt-1">
  <Link href="/forgot-password" className="text-sm text-blue-600 hover:underline">
    Forgot password?
  </Link>
</div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          New landlord?{" "}
          <Link href="/register" className="text-blue-600 hover:underline font-medium">
            Create account
          </Link>
        </p>
      </div>
    </main>
  );
}