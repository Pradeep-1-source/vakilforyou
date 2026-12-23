import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminContext, revalidatePublicSite } from "@/lib/admin-api";
import { serviceSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = serviceSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid service update." },
      { status: 400 }
    );
  }

  const { data, error } = await ctx.adminClient
    .from("services")
    .update(parsed.data)
    .eq("id", id)
    .select("*, category:service_categories(*)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePublicSite();
  if (data?.slug) revalidatePath(`/services/${data.slug}`);
  return NextResponse.json({ service: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const { id } = await context.params;
  const { error } = await ctx.adminClient.from("services").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePublicSite();
  return NextResponse.json({ deleted: true });
}
