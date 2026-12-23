"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignOutButton({
  redirectTo = "/",
  className = "inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-4 py-2 text-xs font-bold text-[#050505] hover:border-[#050505]",
}: {
  redirectTo?: string;
  className?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.push(redirectTo);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={loading}
      className={className}
    >
      <LogOut className="h-3.5 w-3.5" />
      {loading ? "Signing Out..." : "Sign Out"}
    </button>
  );
}
