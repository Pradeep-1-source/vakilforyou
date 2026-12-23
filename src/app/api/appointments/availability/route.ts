import { NextResponse } from "next/server";
import { createSupabaseAdminClient, createSupabasePublicClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");

    const publicClient = createSupabasePublicClient();
    const adminClient = createSupabaseAdminClient();
    if (!publicClient || !adminClient) {
      return NextResponse.json({ slots: [], bookedSlotIds: [], fullDayBlocked: false, blockedReason: null });
    }

    const { data: slots, error: slotsErr } = await publicClient
      .from("appointment_slots")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (slotsErr) {
      return NextResponse.json({
        slots: [],
        bookedSlotIds: [],
        blockedSlotIds: [],
        fullDayBlocked: false,
        migrationPending: true,
      });
    }

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({
        slots: slots ?? [],
        bookedSlotIds: [],
        blockedSlotIds: [],
        fullDayBlocked: false,
      });
    }

    const [{ data: blocked }, { data: booked }] = await Promise.all([
      adminClient
        .from("appointment_blocked_dates")
        .select("slot_id, reason")
        .eq("blocked_date", date),
      adminClient
        .from("appointments")
        .select("slot_id")
        .eq("appointment_date", date)
        .neq("status", "Cancelled"),
    ]);

    const fullDayEntry = (blocked ?? []).find((b) => b.slot_id === null);
    const blockedSlotIds = (blocked ?? [])
      .filter((b) => b.slot_id !== null)
      .map((b) => String(b.slot_id));
    const bookedSlotIds = (booked ?? []).map((b) => String(b.slot_id));

    return NextResponse.json({
      slots: slots ?? [],
      bookedSlotIds,
      blockedSlotIds,
      fullDayBlocked: Boolean(fullDayEntry),
      blockedReason: fullDayEntry?.reason ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load appointment availability." },
      { status: 500 }
    );
  }
}
