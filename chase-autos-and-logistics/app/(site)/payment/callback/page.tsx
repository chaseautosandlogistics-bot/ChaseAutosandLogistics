import { Suspense } from "react";
import { PaymentCallback } from "@/components/cart/PaymentCallback";
import { Spinner } from "@/components/ui/Feedback";

export default function PaymentCallbackPage() {
  return (
    <div className="bg-brand-light/60">
      <div className="container-page py-16 lg:py-24">
        <div className="mx-auto max-w-xl">
          <Suspense fallback={<CallbackFallback />}>
            <PaymentCallback />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

function CallbackFallback() {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <Spinner className="h-8 w-8 text-brand-red" />
      <p className="mt-5 text-sm text-navy-500">Loading...</p>
    </div>
  );
}
