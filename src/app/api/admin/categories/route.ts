import { NextResponse } from "next/server";
import { getAdminContext, revalidatePublicSite } from "@/lib/admin-api";
import { serviceCategorySchema } from "@/lib/validations";

export async function GET() {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { data, error } = await ctx.adminClient
    .from("service_categories")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ categories: data ?? [] });
}

export async function POST(request: Request) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const body = await request.json();
  const parsed = serviceCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid category data." },
      { status: 400 }
    );
  }

  const { data, error } = await ctx.adminClient
    .from("service_categories")
    .insert(parsed.data)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePublicSite();
  return NextResponse.json({ category: data }, { status: 201 });
}
