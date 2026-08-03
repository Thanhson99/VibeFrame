import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/features/auth/components/login-form";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock("@/features/auth/api/auth-api", () => ({ login: vi.fn(() => Promise.resolve({ id: "1", name: "A", email: "a@example.com" })) }));

describe("LoginForm", () => {
  it("shows validation errors", async () => {
    render(<QueryClientProvider client={new QueryClient()}><LoginForm /></QueryClientProvider>);
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    expect(await screen.findByText(/invalid email/i)).toBeInTheDocument();
  });
});
