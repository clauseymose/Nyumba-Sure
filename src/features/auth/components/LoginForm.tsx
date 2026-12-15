"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getSession } from "next-auth/react";
import { motion } from "framer-motion";
import { loginSchema, LoginInput } from "../validations/auth.schema";
import { loginUser } from "../services/auth.service";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { FullPageLoader } from "@/components/ui/FullPageLoader";
import { useToast } from "@/hooks/useToast";
import { Eye, EyeOff } from "lucide-react";
import { ROLE_REDIRECTS } from "@/lib/permissions";

const ROLE_MESSAGES: Record<string, string> = {
  landlord:    "Opening your dashboard...",
  admin:       "Loading admin panel...",
  super_admin: "Loading admin panel...",
  tenant:      "Finding your properties...",
};

export function LoginForm() {
  const router = useRouter();
  const toast  = useToast();
  const [showPw,       setShowPw]       = useState(false);
  const [fullLoading,  setFullLoading]  = useState(false);
  const [loadingMsg,   setLoadingMsg]   = useState("Signing you in...");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(data: LoginInput) {
    try {
      const result = await loginUser(data.email, data.password);

      if (result?.error) {
        if (result.error.startsWith("UNVERIFIED_EMAIL:")) {
          const email = result.error.replace("UNVERIFIED_EMAIL:", "");
          setLoadingMsg("Redirecting to verification...");
          setFullLoading(true);
          setTimeout(() => router.push(`/verify-email?email=${encodeURIComponent(email)}`), 300);
          return;
        }
        toast.error(result.error);
        return;
      }

      // Show full-page loader while fetching session and redirecting
      setLoadingMsg("Verifying session...");
      setFullLoading(true);

      const session = await getSession();
      const role    = session?.user?.role as string | undefined;
      const msg     = role ? (ROLE_MESSAGES[role] ?? "Loading...") : "Loading...";

      setLoadingMsg(msg);

      const target =
        role && role in ROLE_REDIRECTS
          ? ROLE_REDIRECTS[role as keyof typeof ROLE_REDIRECTS]
          : "/";

      // Hard navigation so the freshly-set session cookie is picked up by
      // middleware and server components on the very first load. Using
      // router.push() here can serve a cached/unauth redirect and leave the
      // dashboard blank until a manual refresh.
      setTimeout(() => {
        window.location.assign(target);
      }, 400);
    } catch (err: unknown) {
      setFullLoading(false);
      toast.error(err instanceof Error ? err.message : "Login failed. Please try again.");
    }
  }

  return (
    <>
      <FullPageLoader show={fullLoading} message={loadingMsg} />

      <motion.form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="relative">
          <Input
            label="Password"
            type={showPw ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPw((s) => !s)}
            className="absolute right-3 top-8 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label={showPw ? "Hide password" : "Show password"}
          >
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <Button type="submit" loading={isSubmitting} fullWidth>
          Sign in
        </Button>
      </motion.form>
    </>
  );
}