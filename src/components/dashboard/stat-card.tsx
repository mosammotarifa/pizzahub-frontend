import React from "react";
import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon: React.ReactNode;
}

export function StatCard({ label, value, helper, icon }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-stone-900">
            {value}
          </p>
          {helper && (
            <p className="mt-1 text-xs text-stone-500">{helper}</p>
          )}
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}
