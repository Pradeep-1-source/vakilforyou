import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function getAdminContext() {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: auth.error }, { status: auth.status }),
    };
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return {
      ok: false as const,
      response: NextResponse.json(
        {
          error:
            "SUPABASE_SERVICE_ROLE_KEY is missing. Admin operations require the server service role key.",
        },
        { status: 503 }
      ),
    };
  }

  return {
    ok: true as const,
    userId: auth.userId,
    adminClient,
  };
}

export function revalidatePublicSite() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/services");
  revalidatePath("/lawyers");
  revalidatePath("/associates");
  revalidatePath("/appointments");
  revalidatePath("/junior-advocate");
  revalidatePath("/free-legal-aid");
  revalidatePath("/legal-notice");
  revalidatePath("/important-links");
  revalidatePath("/book");
  revalidatePath("/sitemap.xml");
}
