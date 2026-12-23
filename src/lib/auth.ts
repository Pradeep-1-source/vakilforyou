import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export async function getCurrentUserWithProfile(): Promise<{
  userId: string | null;
  email: string | null;
  profile: Profile | null;
}> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { userId: null, email: null, profile: null };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { userId: null, email: null, profile: null };
  }

  // Prefer admin client if available for reliable role lookup, else user's RLS-scoped client
  const reader = createSupabaseAdminClient() ?? supabase;
  const { data: profile } = await reader
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: (profile as Profile | null) ?? null,
  };
}

export async function requireAdminUser(): Promise<
  | { authorized: true; userId: string; profile: Profile }
  | { authorized: false; status: 401 | 403 | 503; error: string }
> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      authorized: false,
      status: 503,
      error: "Supabase is not configured. Please check environment variables.",
    };
  }

  const { userId, profile } = await getCurrentUserWithProfile();
  if (!userId) {
    return { authorized: false, status: 401, error: "Authentication required." };
  }

  if (!profile || profile.role !== "admin") {
    return {
      authorized: false,
      status: 403,
      error: "Administrator access required.",
    };
  }

  return { authorized: true, userId, profile };
}
