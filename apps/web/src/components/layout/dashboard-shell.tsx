"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { logout } from "@/features/auth/api/auth-api";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { queryKeys } from "@/lib/query/keys";
import { cn } from "@/lib/utils/cn";
import { navItems } from "@/components/navigation/nav-items";

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const userQuery = useCurrentUser();
  const logoutMutation = useMutation({
    mutationFn: logout,
    onSettled: () => {
      queryClient.removeQueries({ queryKey: queryKeys.currentUser });
      router.replace("/login");
    }
  });

  if (userQuery.isLoading) {
    return <div className="p-6 text-sm text-muted-foreground">Checking session...</div>;
  }
  if (userQuery.isError) {
    router.replace("/login");
    return <div className="p-6 text-sm text-muted-foreground">Redirecting...</div>;
  }

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="hidden border-r bg-surface md:block">
        <div className="border-b p-5 text-lg font-semibold">{env.NEXT_PUBLIC_APP_NAME}</div>
        <nav className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm", active ? "bg-muted" : "hover:bg-muted")}
                href={item.href}
                key={item.href}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/95 px-4">
          <div className="flex items-center gap-2 md:hidden">
            <Menu className="h-5 w-5" />
            <span className="font-semibold">{env.NEXT_PUBLIC_APP_NAME}</span>
          </div>
          <div className="hidden text-sm text-muted-foreground md:block">{userQuery.data?.email}</div>
          <Button aria-label="Log out" disabled={logoutMutation.isPending} onClick={() => logoutMutation.mutate()} variant="ghost">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Log out</span>
          </Button>
        </header>
        <main className="pb-20 md:pb-0">{children}</main>
        <nav className="fixed inset-x-0 bottom-0 grid grid-cols-4 border-t bg-surface md:hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link className="flex flex-col items-center gap-1 p-2 text-xs" href={item.href} key={item.href}>
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
