"use client";

import React, { useEffect, useState } from "react";
import {
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  Mail,
  Scale,
} from "lucide-react";

interface OverviewData {
  metrics: {
    totalEnquiries: number;
    totalBookings: number;
    totalLawyers: number;
    totalServices: number;
    successfulPayments: number;
    pendingBookings: number;
    totalRevenue: number;
  };
  recentBookings: Array<{
    id: string;
    booking_code: string;
    customer_name: string;
    legal_problem_title: string;
    consultation_fee: number;
    payment_status: string;
    booking_status: string;
    created_at: string;
  }>;
  recentEnquiries: Array<{
    id: string;
    name: string;
    phone: string;
    legal_problem: string;
    status: string;
    created_at: string;
  }>;
}

export function OverviewTab({
  onNavigate,
}: {
  onNavigate: (
    tab:
      | "services"
      | "lawyers"
      | "bookings"
      | "payments"
      | "enquiries"
  ) => void;
}) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/overview")
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load overview");
        return json as OverviewData;
      })
      .then((json) => {
        if (mounted) setData(json);
      })
      .catch((err: Error) => {
        if (mounted) setError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#F5BD36]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error || "Unable to load overview metrics."}
      </div>
    );
  }

  const cards = [
    {
      label: "Total Revenue",
      value: `₹${data.metrics.totalRevenue.toLocaleString("en-IN")}`,
      icon: IndianRupee,
      highlight: true,
      tab: "payments" as const,
    },
    {
      label: "Successful Payments",
      value: data.metrics.successfulPayments,
      icon: CheckCircle2,
      tab: "payments" as const,
    },
    {
      label: "Total Bookings",
      value: data.metrics.totalBookings,
      icon: CalendarCheck,
      tab: "bookings" as const,
    },
    {
      label: "Pending Bookings",
      value: data.metrics.pendingBookings,
      icon: Clock,
      tab: "bookings" as const,
    },
    {
      label: "Total Enquiries",
      value: data.metrics.totalEnquiries,
      icon: Mail,
      tab: "enquiries" as const,
    },
    {
      label: "Total Lawyers",
      value: data.metrics.totalLawyers,
      icon: Briefcase,
      tab: "lawyers" as const,
    },
    {
      label: "Total Services",
      value: data.metrics.totalServices,
      icon: Scale,
      tab: "services" as const,
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className={`flex items-start justify-between rounded-2xl border p-5 text-left transition-all hover:-translate-y-0.5 ${
                card.highlight
                  ? "border-[#F5BD36] bg-[#050505] text-white"
                  : "border-neutral-200 bg-white text-[#050505] hover:border-[#F5BD36]"
              }`}
            >
              <div>
                <p
                  className={`text-xs font-bold uppercase tracking-wider ${
                    card.highlight ? "text-[#F5BD36]" : "text-neutral-500"
                  }`}
                >
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-extrabold">{card.value}</p>
              </div>
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  card.highlight
                    ? "bg-[#F5BD36] text-[#050505]"
                    : "bg-[#F8F8F8] text-[#d9a01c]"
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold">Recent Bookings</h2>
            <button
              type="button"
              onClick={() => onNavigate("bookings")}
              className="text-xs font-bold text-[#d9a01c] hover:underline"
            >
              View All →
            </button>
          </div>
          {data.recentBookings.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-500">No bookings yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-neutral-100">
              {data.recentBookings.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-[#050505]">
                      {b.customer_name}{" "}
                      <span className="font-mono text-xs text-neutral-500">
                        ({b.booking_code})
                      </span>
                    </p>
                    <p className="text-xs text-neutral-600">
                      {b.legal_problem_title}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">
                      ₹{b.consultation_fee.toLocaleString("en-IN")}
                    </p>
                    <span className="text-[11px] font-semibold text-neutral-500">
                      {b.payment_status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold">Recent Enquiries</h2>
            <button
              type="button"
              onClick={() => onNavigate("enquiries")}
              className="text-xs font-bold text-[#d9a01c] hover:underline"
            >
              View All →
            </button>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-500">No enquiries yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-neutral-100">
              {data.recentEnquiries.map((eq) => (
                <div
                  key={eq.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-[#050505]">{eq.name}</p>
                    <p className="text-xs text-neutral-600">
                      {eq.legal_problem} • {eq.phone}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F8F8F8] px-2.5 py-1 text-xs font-semibold text-neutral-700">
                    {eq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
