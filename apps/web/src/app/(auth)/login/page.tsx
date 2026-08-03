import { env } from "@/config/env";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <section className="w-full max-w-sm rounded-lg border bg-surface p-6">
        <h1 className="text-2xl font-semibold">{env.NEXT_PUBLIC_APP_NAME}</h1>
        <p className="mb-6 mt-2 text-sm text-muted-foreground">Sign in to create and render template videos.</p>
        <LoginForm />
      </section>
    </main>
  );
}
