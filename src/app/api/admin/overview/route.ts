import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin-api";

export async function GET() {
  const ctx = await getAdminContext();
  if (!ctx.ok) return ctx.response;

  const [
    enquiriesCount,
    bookingsCount,
    lawyersCount,
    servicesCount,
    pendingBookingsCount,
    successfulPaymentsRes,
    recentBookingsRes,
    recentEnquiriesRes,
  ] = await Promise.all([
    ctx.adminClient.from("enquiries").select("*", { count: "exact", head: true }),
    ctx.adminClient.from("bookings").select("*", { count: "exact", head: true }),
    ctx.adminClient.from("lawyers").select("*", { count: "exact", head: true }),
    ctx.adminClient.from("services").select("*", { count: "exact", head: true }),
    ctx.adminClient
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("payment_status", "Pending"),
    ctx.adminClient
      .from("payments")
      .select("amount")
      .eq("status", "Successful"),
    ctx.adminClient
      .from("bookings")
      .select("id, booking_code, customer_name, legal_problem_title, consultation_fee, payment_status, booking_status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    ctx.adminClient
      .from("enquiries")
      .select("id, name, phone, legal_problem, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const successfulPayments = successfulPaymentsRes.data ?? [];
  const totalRevenue = successfulPayments.reduce(
    (sum: number, p: { amount: number }) => sum + (Number(p.amount) || 0),
    0
  );

  return NextResponse.json({
    metrics: {
      totalEnquiries: enquiriesCount.count ?? 0,
      totalBookings: bookingsCount.count ?? 0,
      totalLawyers: lawyersCount.count ?? 0,
      totalServices: servicesCount.count ?? 0,
      successfulPayments: successfulPayments.length,
      pendingBookings: pendingBookingsCount.count ?? 0,
      totalRevenue,
    },
    recentBookings: recentBookingsRes.data ?? [],
    recentEnquiries: recentEnquiriesRes.data ?? [],
  });
}
