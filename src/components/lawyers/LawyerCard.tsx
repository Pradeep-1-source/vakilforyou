import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  Languages,
  MapPin,
  UserRound,
} from "lucide-react";
import type { Lawyer } from "@/types/database";

export function LawyerCard({
  lawyer,
  serviceSlug,
}: {
  lawyer: Lawyer;
  serviceSlug?: string;
}) {
  const bookHref = `/talk-to-a-lawyer?category=${encodeURIComponent(
    serviceSlug || lawyer.specialization
  )}`;

  const availabilityBadge =
    lawyer.availability_status === "Available"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : lawyer.availability_status === "Busy"
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : "bg-neutral-100 text-neutral-600 border-neutral-200";

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-all hover:border-[#F5BD36] hover:shadow-lg">
      <div>
        <div className="relative flex items-center gap-4 border-b border-neutral-100 bg-[#050505] p-5 text-white">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#F5BD36] bg-[#141414]">
            {lawyer.profile_image_url ? (
              <Image
                src={lawyer.profile_image_url}
                alt={lawyer.full_name}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#F5BD36]">
                <UserRound className="h-8 w-8" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate text-base font-bold text-white">
                {lawyer.full_name}
              </h3>
            </div>
            <p className="mt-0.5 truncate text-xs font-medium text-[#F5BD36]">
              {lawyer.qualification}
            </p>
            <span
              className={`mt-2 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${availabilityBadge}`}
            >
              {lawyer.availability_status}
            </span>
          </div>
        </div>

        <div className="space-y-3 p-5 text-sm">
          <div className="flex items-start gap-2.5 text-neutral-700">
            <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-[#d9a01c]" />
            <span>
              <strong className="text-[#050505]">Specialization:</strong>{" "}
              {lawyer.specialization}
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-neutral-700">
            <Award className="h-4 w-4 shrink-0 text-[#d9a01c]" />
            <span>
              <strong className="text-[#050505]">Experience:</strong>{" "}
              {lawyer.experience_years}+ Years
            </span>
          </div>
          <div className="flex items-start gap-2.5 text-neutral-700">
            <Languages className="mt-0.5 h-4 w-4 shrink-0 text-[#d9a01c]" />
            <span>
              <strong className="text-[#050505]">Languages:</strong>{" "}
              {lawyer.languages.join(", ")}
            </span>
          </div>
          {(lawyer.city || lawyer.state) && (
            <div className="flex items-center gap-2.5 text-neutral-600">
              <MapPin className="h-4 w-4 shrink-0 text-[#d9a01c]" />
              <span>
                {[lawyer.city, lawyer.state].filter(Boolean).join(", ")}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-neutral-100 bg-[#F8F8F8] p-5">
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href={`/lawyers/${lawyer.slug}`}
            className="inline-flex items-center justify-center rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-xs font-bold text-[#050505] transition-colors hover:border-[#050505]"
          >
            View Profile
          </Link>
          <Link
            href={bookHref}
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#050505] px-3 py-2.5 text-xs font-bold text-[#F5BD36] transition-colors hover:bg-[#1a1a1a]"
          >
            Book Now
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
