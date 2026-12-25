import { NextResponse } from "next/server";
import { createSupabaseAdminClient, createSupabasePublicClient } from "@/lib/supabase/server";

function getISTNow(): { dateIST: string; timeIST: string } {
  const now = new Date();
  const dateIST = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const timeIST = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  return { dateIST, timeIST };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");

    const publicClient = createSupabasePublicClient();
    const adminClient = createSupabaseAdminClient();
    if (!publicClient || !adminClient) {
      return NextResponse.json({ slots: [], bookedSlotIds: [], fullDayBlocked: false, blockedReason: null });
    }

    const { data: rawSlots, error: slotsErr } = await publicClient
      .from("appointment_slots")
      .select("*")
      .eq("is_active", true)
      .gte("start_time", "10:00")
      .lte("end_time", "23:00")
      .order("display_order", { ascending: true });

    if (slotsErr) {
      return NextResponse.json({
        slots: [],
        bookedSlotIds: [],
        blockedSlotIds: [],
        passedSlotIds: [],
        fullDayBlocked: false,
        migrationPending: true,
      });
    }

    const slots = rawSlots ?? [];
    const { dateIST, timeIST } = getISTNow();

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({
        slots,
        bookedSlotIds: [],
        blockedSlotIds: [],
        passedSlotIds: [],
        fullDayBlocked: false,
        timezone: "Asia/Kolkata",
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
    const passedSlotIds =
      date === dateIST
        ? slots.filter((s) => s.start_time <= timeIST).map((s) => String(s.id))
        : [];

    return NextResponse.json({
      slots,
      bookedSlotIds,
      blockedSlotIds,
      passedSlotIds,
      fullDayBlocked: Boolean(fullDayEntry),
      blockedReason: fullDayEntry?.reason ?? null,
      timezone: "Asia/Kolkata",
      todayIST: dateIST,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load appointment availability." },
      { status: 500 }
    );
  }
}
