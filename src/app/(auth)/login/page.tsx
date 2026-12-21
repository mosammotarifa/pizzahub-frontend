"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ROLE_DEFAULT_REDIRECT, type UserRole } from "@/config/auth";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { getFriendlyErrorMessage } from "@/lib/utils";
import { authService } from "@/services/auth.service";
import {
  loginSchema,
  type LoginFormValues,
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

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const { isAuthenticated, role, refreshUser } = useAuth();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  useEffect(() => {
    if (isAuthenticated && role) {
      router.replace(redirectParam || ROLE_DEFAULT_REDIRECT[role]);
    }
  }, [isAuthenticated, role, redirectParam, router]);

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const data = await authService.login(values);
      await refreshUser();
      toast.success("Welcome back!", "You are now signed in to PizzaHub.");
      const userObj = (data as { user?: { role?: UserRole } } | undefined)?.user;
      const targetRole = userObj?.role || "customer";
      router.push(
        redirectParam ||
          ROLE_DEFAULT_REDIRECT[targetRole] ||
          "/",
      );
    } catch (err) {
      const msg = getFriendlyErrorMessage(
        err,
        "Please check your email and password and try again.",
      );
      setServerError(msg);
      toast.error("Couldn't sign in", msg);
    }
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-xl">Sign in to PizzaHub</CardTitle>
        <CardDescription>
          Access your orders, restaurant portal, or admin console.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {serverError}
            </div>
          )}

          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-stone-600">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-stone-300 text-red-600 focus:ring-red-500"
                {...register("rememberMe")}
              />
              Remember me
            </label>
            <Link
              href="/forgot-password"
              className="font-medium text-red-600 hover:text-red-700"
            >
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Sign in
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-stone-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-red-600 hover:text-red-700"
          >
            Create one
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader message="Loading sign in..." />}>
      <LoginForm />
    </Suspense>
  );
}
