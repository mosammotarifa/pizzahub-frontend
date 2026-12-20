import Link from "next/link";
import { Pizza } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <Pizza className="h-8 w-8" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-wider text-red-600">
        404 Error
      </p>
      <h1 className="mt-1 text-3xl font-bold text-stone-900">
        Slice not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-stone-600">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
        Let&apos;s get you back to delicious food.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link href="/">
          <Button>Return Home</Button>
        </Link>
        <Link href="/restaurants">
          <Button variant="outline">Browse Restaurants</Button>
        </Link>
      </div>
    </div>
  );
}
