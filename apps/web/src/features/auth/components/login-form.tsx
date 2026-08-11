"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/errors";
import { queryKeys } from "@/lib/query/keys";
import { login } from "@/features/auth/api/auth-api";
import { loginSchema, LoginValues } from "@/features/auth/schemas/login-schema";

export function LoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false }
  });
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.currentUser, user);
      router.replace("/dashboard");
    }
  });

  const apiErrors = mutation.error instanceof ApiError ? mutation.error.validationErrors : undefined;

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
      <div>
        <label className="text-sm font-medium" htmlFor="email">
          Email
        </label>
        <Input id="email" type="email" autoComplete="email" aria-describedby="email-error" {...form.register("email")} />
        <p id="email-error" className="mt-1 text-xs text-danger">
          {form.formState.errors.email?.message ?? apiErrors?.email?.[0]}
        </p>
      </div>
      <div>
        <label className="text-sm font-medium" htmlFor="password">
          Password
        </label>
        <Input id="password" type="password" autoComplete="current-password" aria-describedby="password-error" {...form.register("password")} />
        <p id="password-error" className="mt-1 text-xs text-danger">
          {form.formState.errors.password?.message ?? apiErrors?.password?.[0]}
        </p>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...form.register("remember")} />
        Remember me
      </label>
      {mutation.error ? <p className="rounded-md border border-danger/40 bg-danger/10 p-3 text-sm">{mutation.error.message}</p> : null}
      <Button className="w-full" disabled={mutation.isPending} type="submit">
        {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Sign in
      </Button>
    </form>
  );
}
