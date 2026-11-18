import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Spinner } from "@/components/ui/Feedback";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Choose a new password for your Chase Autos and Logistics account.",
};

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Set a new password"
      subtitle="Choose a strong password to secure your Chase Autos and Logistics account."
    >
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <Spinner className="h-6 w-6 text-navy-400" />
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthCard>
  );
}
