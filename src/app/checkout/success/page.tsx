"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/utils";
import { paymentService } from "@/services/payment.service";
import type { StripeVerifyResponse } from "@/types/payment.types";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageLoader } from "@/components/ui/spinner";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId =
    searchParams.get("session_id") || searchParams.get("sessionId") || "";
  const { refreshCart } = useCart();

  const [result, setResult] = useState<StripeVerifyResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(sessionId));
  const [error, setError] = useState<string | null>(
    sessionId ? null : "Missing Stripe session ID.",
  );

  useEffect(() => {
    if (!sessionId) return;

    let active = true;
    paymentService
      .verifyStripeSession(sessionId)
      .then((data) => {
        if (active) {
          setResult(data);
          void refreshCart();
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not verify payment session",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionId, refreshCart]);

  if (loading) {
    return <PageLoader message="Verifying your Stripe payment..." />;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <Card className="text-center shadow-md">
        <CardContent className="py-10 space-y-4">
          {error ? (
            <>
              <Clock className="mx-auto h-12 w-12 text-amber-500" />
              <h1 className="text-2xl font-bold text-stone-900">
                Payment Verification Pending
              </h1>
              <p className="text-sm text-stone-600">{error}</p>
            </>
          ) : (
            <>
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
              <h1 className="text-2xl font-bold text-stone-900">
                {result?.paid ? "Payment Confirmed!" : "Payment Received"}
              </h1>
              <p className="text-sm text-stone-600">
                Thank you for ordering with PizzaHub. Your payment status is
                synchronized with our backend.
              </p>

              <div className="rounded-2xl bg-stone-50 p-4 text-left text-sm space-y-2">
                {result?.status && (
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Status</span>
                    <StatusBadge status={result.status} />
                  </div>
                )}
                {result?.payment?.amount !== undefined && (
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Amount</span>
                    <span className="font-bold text-stone-900">
                      {formatCurrency(result.payment.amount)}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            {result?.orderId && (
              <Link href={`/orders/${result.orderId}`}>
                <Button>View Order Details</Button>
              </Link>
            )}
            <Link href="/orders">
              <Button variant={result?.orderId ? "outline" : "primary"}>
                Go to My Orders
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<PageLoader message="Loading payment status..." />}>
          <CheckoutSuccessContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
