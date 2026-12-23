import { NextResponse } from "next/server";
import { getAdminContext, revalidatePublicSite } from "@/lib/admin-api";
import { faqSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = faqSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid FAQ update." },
      { status: 400 }
    );
  }

  const { data, error } = await ctx.adminClient
    .from("faqs")
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePublicSite();
  return NextResponse.json({ faq: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { id } = await context.params;
  const { error } = await ctx.adminClient.from("faqs").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePublicSite();
  return NextResponse.json({ deleted: true });
}
