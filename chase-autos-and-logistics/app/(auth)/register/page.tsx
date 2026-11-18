import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Create your Chase Autos and Logistics account to buy or preorder imported vehicles and electronics.",
};

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create your account"
      subtitle="Set up an account in seconds to shop, preorder and track deliveries."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand-red transition hover:text-brand-redDark"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}
