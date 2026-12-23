import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { appointmentCreateSchema, generateReferenceCode } from "@/lib/upgrade-validations";

export async function POST(request: Request) {
  try {
    const adminClient = createSupabaseAdminClient();
    if (!adminClient) {
      return NextResponse.json({ error: "Appointment service unavailable." }, { status: 503 });
    }

    const body = await request.json();
    const parsed = appointmentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid appointment fields." },
        { status: 400 }
      );
    }

    const { appointment_date, slot_id } = parsed.data;

    // Prevent past-date booking
    const today = new Date().toISOString().slice(0, 10);
    if (appointment_date < today) {
      return NextResponse.json(
        { error: "Please choose today or a future date." },
        { status: 400 }
      );
    }

    // Verify slot is active
    const { data: slot, error: slotErr } = await adminClient
      .from("appointment_slots")
      .select("id, slot_label, is_active")
      .eq("id", slot_id)
      .eq("is_active", true)
      .maybeSingle();

    if (slotErr) {
      return NextResponse.json(
        { error: "Appointment calendar table is not initialized yet. Please run migration 009." },
        { status: 503 }
      );
    }

    if (!slot) {
      return NextResponse.json({ error: "Selected time slot is unavailable." }, { status: 400 });
    }

    // Check blocked date or blocked specific slot
    const { data: blockedRows } = await adminClient
      .from("appointment_blocked_dates")
      .select("slot_id, reason")
      .eq("blocked_date", appointment_date);

    const isBlocked = (blockedRows ?? []).some(
      (b) => b.slot_id === null || b.slot_id === slot_id
    );
    if (isBlocked) {
      return NextResponse.json(
        { error: "Selected date or slot has been blocked by administration." },
        { status: 409 }
      );
    }

    // Check existing active booking to prevent duplicates
    const { data: existing } = await adminClient
      .from("appointments")
      .select("id")
      .eq("appointment_date", appointment_date)
      .eq("slot_id", slot_id)
      .neq("status", "Cancelled")
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "This time slot is already booked. Please choose another slot." },
        { status: 409 }
      );
    }

    const referenceCode = generateReferenceCode("APT");

    const { data: inserted, error: insertErr } = await adminClient
      .from("appointments")
      .insert({
        reference_code: referenceCode,
        appointment_date,
        slot_id,
        slot_label: slot.slot_label,
        client_name: parsed.data.client_name,
        mobile: parsed.data.mobile,
        email: parsed.data.email,
        legal_problem: parsed.data.legal_problem,
        lawyer_id: parsed.data.lawyer_id ?? null,
        consultation_mode: parsed.data.consultation_mode,
        notes: parsed.data.notes ?? null,
        status: "Pending",
      })
      .select("id, reference_code, appointment_date, slot_label, status")
      .single();

    if (insertErr) {
      if (insertErr.code === "23505") {
        return NextResponse.json(
          { error: "This slot was just reserved. Please pick another time slot." },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: insertErr.message }, { status: 400 });
    }

    return NextResponse.json({ appointment: inserted }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to book appointment." },
      { status: 500 }
    );
  }
}
