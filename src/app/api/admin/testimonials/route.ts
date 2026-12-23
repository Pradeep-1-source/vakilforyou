import { NextResponse } from "next/server";
import { getAdminContext, revalidatePublicSite } from "@/lib/admin-api";
import { testimonialSchema } from "@/lib/validations";

export async function GET() {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { data, error } = await ctx.adminClient
    .from("testimonials")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ testimonials: data ?? [] });
}

export async function POST(request: Request) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const body = await request.json();
  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid testimonial data." },
      { status: 400 }
    );
  }

  const { data, error } = await ctx.adminClient
    .from("testimonials")
    .insert(parsed.data)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePublicSite();
  return NextResponse.json({ testimonial: data }, { status: 201 });
}
