"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Payment } from "@/types/database";

export function PaymentsTab() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/payments")
      .then((res) => res.json())
      .then((json) => setPayments(json.payments ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#F5BD36]" />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-neutral-200 bg-[#F8F8F8] text-xs uppercase text-neutral-500">
          <tr>
            <th className="px-4 py-3">Payment ID</th>
            <th className="px-4 py-3">Order ID</th>
            <th className="px-4 py-3">Booking / Customer</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Method</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Transaction Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {payments.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-8 text-center text-neutral-500">
                No payment transactions recorded yet.
              </td>
            </tr>
          ) : (
            payments.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-mono text-xs">
                  {p.razorpay_payment_id || "—"}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-neutral-600">
                  {p.razorpay_order_id}
                </td>
                <td className="px-4 py-3">
                  <p className="font-bold text-[#050505]">
                    {p.booking?.customer_name || "—"}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {p.booking?.booking_code} • {p.booking?.customer_phone}
                  </p>
                </td>
                <td className="px-4 py-3 font-bold">
                  ₹{p.amount.toLocaleString("en-IN")}
                </td>
                <td className="px-4 py-3 text-xs uppercase">
                  {p.payment_method || "—"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      p.status === "Successful"
                        ? "bg-emerald-50 text-emerald-700"
                        : p.status === "Failed"
                        ? "bg-red-50 text-red-700"
                        : p.status === "Refunded"
                        ? "bg-purple-50 text-purple-700"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-neutral-600">
                  {new Date(p.transaction_timestamp).toLocaleString("en-IN")}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
