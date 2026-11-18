import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { VerifyEmail } from "@/components/auth/VerifyEmail";
import { Spinner } from "@/components/ui/Feedback";

export const metadata: Metadata = {
  title: "Verify Email",
  description: "Confirm your Chase Autos and Logistics email address.",
};

export default function VerifyEmailPage() {
  return (
    <AuthCard
      title="Verify your email"
      subtitle="Confirming your email keeps your account secure and unlocks ordering."
    >
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Spinner className="h-6 w-6 text-navy-400" />
          </div>
        }
      >
        <VerifyEmail />
      </Suspense>
    </AuthCard>
  );
}
