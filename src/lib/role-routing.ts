import type { UserRole } from "@/types/database";

export type PublicAccountType =
  | "client"
  | "advocate"
  | "junior_advocate"
  | "law_student";

export function normalizeAppRole(role?: string | null): UserRole {
  if (!role) return "client";
  if (role === "customer") return "client";
  if (role === "lawyer") return "advocate";
  return role as UserRole;
}

export function getDashboardPathForRole(role?: string | null): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "advocate":
    case "lawyer":
      return "/dashboard/advocate";
    case "junior_advocate":
      return "/dashboard/junior-advocate";
    case "law_student":
      return "/dashboard/law-student";
    case "client":
    case "customer":
    default:
      return "/dashboard/client";
  }
}

export function getRoleDisplayName(role?: string | null): string {
  switch (role) {
    case "admin":
      return "Administrator";
    case "advocate":
    case "lawyer":
      return "Advocate";
    case "junior_advocate":
      return "Junior Advocate";
    case "law_student":
      return "Law Student";
    case "client":
    case "customer":
    default:
      return "Client (Looking for an Advocate)";
  }
}
