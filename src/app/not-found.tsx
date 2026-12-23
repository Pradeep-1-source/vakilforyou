import Link from "next/link";
import { ArrowRight, Scale } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050505] px-4 text-center text-white">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F5BD36]/40 bg-white/5 text-[#F5BD36]">
        <Scale className="h-8 w-8" />
      </div>
      <h1 className="mt-6 font-serif text-4xl font-bold sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-neutral-400">
        The legal service or page you requested could not be found. Browse our
        active services or book a consultation directly.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:border-[#F5BD36]"
        >
          Go Home
        </Link>
        <Link
          href="/book"
          className="inline-flex items-center gap-2 rounded-xl bg-[#F5BD36] px-6 py-3 text-sm font-bold text-[#050505]"
        >
          Book Consultation
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
