import { apiRequest } from "@/lib/api/client";
import { LoginPayload, User } from "@/features/auth/types/auth-types";

export function login(payload: LoginPayload) {
  return apiRequest<User>("/api/v1/auth/login", { method: "POST", body: payload, csrf: true });
}

export function logout() {
  return apiRequest<void>("/api/v1/auth/logout", { method: "POST", csrf: true });
}

export function getCurrentUser() {
  return apiRequest<User>("/api/v1/auth/user");
}
