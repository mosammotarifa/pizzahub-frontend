import Link from "next/link";
import { XCircle } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function CheckoutCancelPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-lg px-4 py-16">
          <Card className="text-center shadow-md">
            <CardContent className="py-10 space-y-4">
              <XCircle className="mx-auto h-14 w-14 text-rose-500" />
              <h1 className="text-2xl font-bold text-stone-900">
                Payment Cancelled
              </h1>
              <p className="text-sm text-stone-600">
                Your Stripe checkout session was cancelled and no charge was
                completed. You can review your orders or return to your cart.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-4">
                <Link href="/cart">
                  <Button>Return to Cart</Button>
                </Link>
                <Link href="/orders">
                  <Button variant="outline">View My Orders</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
