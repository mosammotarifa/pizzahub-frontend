"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Store, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { ROLE_DEFAULT_REDIRECT } from "@/config/auth";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { cn, getFriendlyErrorMessage } from "@/lib/utils";
import { authService } from "@/services/auth.service";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/validators/auth.validator";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageLoader } from "@/components/ui/spinner";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole =
    searchParams.get("role") === "restaurant" ? "restaurant" : "customer";

  const { refreshUser } = useAuth();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      role: initialRole,
      password: "",
      confirmPassword: "",
    },
  });

  const selectedRole = watch("role");

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await authService.register({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone || undefined,
        role: values.role,
      });
      await refreshUser();
      toast.success(
        "Account created!",
        values.role === "restaurant"
          ? "Next, complete your restaurant profile in the portal."
          : "Welcome to PizzaHub—happy ordering!",
      );
      router.push(ROLE_DEFAULT_REDIRECT[values.role]);
    } catch (err) {
      const msg = getFriendlyErrorMessage(
        err,
        "Please review your details and try again.",
      );
      setServerError(msg);
      toast.error("Couldn't create account", msg);
    }
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-xl">Create your account</CardTitle>
        <CardDescription>
          Join PizzaHub as a customer or restaurant partner.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {serverError}
            </div>
          )}

          {/* Account Role Picker */}
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-stone-800">
              Account type
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setValue("role", "customer")}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                  selectedRole === "customer"
                    ? "border-red-600 bg-red-50 text-red-700"
                    : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50",
                )}
              >
                <User className="h-4 w-4" />
                Customer
              </button>
              <button
                type="button"
                onClick={() => setValue("role", "restaurant")}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                  selectedRole === "restaurant"
                    ? "border-red-600 bg-red-50 text-red-700"
                    : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50",
                )}
              >
                <Store className="h-4 w-4" />
                Restaurant
              </button>
            </div>
          </div>

          <Input
            label="Full name"
            placeholder="Alex Rivera"
            error={errors.name?.message}
            {...register("name")}
          />

          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register("email")}
          />

          <Input
            label="Phone number (optional)"
            placeholder="+1 555 234 5678"
            error={errors.phone?.message}
            {...register("phone")}
          />

          <Input
            label="Password"
            type="password"
            placeholder="At least 8 characters"
            error={errors.password?.message}
            {...register("password")}
          />

          <Input
            label="Confirm password"
            type="password"
            placeholder="Re-enter password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Create account
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-stone-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-red-600 hover:text-red-700"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<PageLoader message="Loading registration..." />}>
      <RegisterForm />
    </Suspense>
  );
}
