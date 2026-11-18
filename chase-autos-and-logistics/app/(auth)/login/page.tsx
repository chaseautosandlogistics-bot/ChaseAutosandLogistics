import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";
import { Spinner } from "@/components/ui/Feedback";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Chase Autos and Logistics account.",
};

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to track orders, manage preorders and access your wishlist."
      footer={
        <>
          New to Chase Autos and Logistics?{" "}
          <Link
            href="/register"
            className="font-semibold text-brand-red transition hover:text-brand-redDark"
          >
            Create an account
          </Link>
        </>
      }
    >
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Spinner className="h-6 w-6 text-navy-400" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
