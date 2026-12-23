import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  logoUrl?: string;
  brandName?: string;
  tagline?: string;
  href?: string;
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light";
  showText?: boolean;
}

export function BrandLogo({
  logoUrl = "/images/vakilforyou-logo.jpg",
  brandName = "VakilforYou",
  tagline = "All Problem One Solution",
  href = "/",
  size = "md",
  variant = "dark",
  showText = true,
}: BrandLogoProps) {
  const dimensions =
    size === "sm" ? 40 : size === "lg" ? 64 : 48;

  const content = (
    <span className="inline-flex items-center gap-3 group">
      <span
        className="relative overflow-hidden rounded-full border border-[#F5BD36]/60 bg-[#050505] shadow-sm shrink-0"
        style={{ width: dimensions, height: dimensions }}
      >
        <Image
          src={logoUrl || "/images/vakilforyou-logo.jpg"}
          alt={`${brandName} — ${tagline}`}
          fill
          sizes={`${dimensions}px`}
          className="object-cover"
          priority
        />
      </span>
      {showText && (
        <span className="flex flex-col leading-tight">
          <span
            className={`text-lg font-extrabold tracking-tight ${
              variant === "dark" ? "text-white" : "text-[#050505]"
            }`}
          >
            Vakil<span className="text-[#F5BD36]">for</span>You
          </span>
          <span
            className={`text-[11px] font-medium tracking-wide ${
              variant === "dark" ? "text-neutral-300" : "text-neutral-600"
            }`}
          >
            {tagline}
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
