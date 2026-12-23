import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, RotateCcw } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getPublicHomeData } from "@/lib/data/public";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payment Failed",
  robots: { index: false, follow: false },
};

export default async function PaymentFailedPage(props: {
  searchParams: Promise<{ code?: string; reason?: string }>;
}) {
  const { code, reason } = await props.searchParams;
  const [homeData, auth] = await Promise.all([
    getPublicHomeData(),
    getCurrentUserWithProfile(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8F8]">
      <Navbar
        settings={homeData.settings}
        isLoggedIn={Boolean(auth.userId)}
        userRole={auth.profile?.role ?? null}
      />

      <main className="flex-1 py-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-red-200 bg-white shadow-lg">
            <div className="bg-[#050505] p-8 text-center text-white">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-400">
                <AlertTriangle className="h-9 w-9" />
              </div>
              <h1 className="mt-4 font-serif text-3xl font-bold">
                Payment Was Not Completed
              </h1>
              {code && (
                <p className="mt-2 text-sm text-neutral-300">
                  Reference Booking ID:{" "}
                  <strong className="font-mono text-[#F5BD36]">{code}</strong>
                </p>
              )}
            </div>

            <div className="space-y-6 p-8 text-center">
              <p className="text-sm leading-relaxed text-neutral-700">
                {reason ||
                  "Your payment could not be verified or was interrupted before completion. No booking is confirmed until server-side payment verification succeeds."}
              </p>

              <div className="rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-4 text-xs text-neutral-600">
                If any amount was debited from your bank account, it is typically
                auto-refunded by Razorpay / your bank within 5–7 business days.
                For help, contact{" "}
                <strong className="text-[#050505]">
                  {homeData.settings.contact_email}
                </strong>
                .
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-6 py-3 text-sm font-bold text-[#F5BD36]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Try Booking Again
                </Link>
                <Link
                  href="/#contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 px-6 py-3 text-sm font-semibold text-[#050505]"
                >
                  Contact Support
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer settings={homeData.settings} services={homeData.services} />
    </div>
  );
}
