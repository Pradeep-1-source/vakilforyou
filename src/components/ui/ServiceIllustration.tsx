import React from "react";

interface ServiceIllustrationProps {
  slug: string;
  name?: string;
  className?: string;
}

/**
 * Renders an individual editorial duotone SVG illustration (Navy #092B50, Gold #F5BD36, Soft Blue #DCEAFE)
 * tailored to each legal category/service so every card has a distinct visual identity.
 */
export function ServiceIllustration({
  slug,
  name = "",
  className = "h-16 w-16",
}: ServiceIllustrationProps) {
  const key = `${slug} ${name}`.toLowerCase();

  // 1. Legal Notices
  if (key.includes("notice")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <rect x="12" y="14" width="44" height="52" rx="6" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" />
        <path d="M22 26H46M22 35H46M22 44H36" stroke="#092B50" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="54" cy="52" r="14" fill="#F5BD36" stroke="#092B50" strokeWidth="2.5" />
        <path d="M54 45V53M54 57V58" stroke="#092B50" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  // 2. NRI Legal
  if (key.includes("nri")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <circle cx="38" cy="42" r="24" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" />
        <ellipse cx="38" cy="42" rx="11" ry="24" stroke="#092B50" strokeWidth="2" />
        <path d="M15 42H61M19 30H57M19 54H57" stroke="#092B50" strokeWidth="2" />
        <path d="M48 24L66 14L58 32L54 26L48 24Z" fill="#F5BD36" stroke="#092B50" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }

  // 3. Property Lawyer / Property Disputes
  if (key.includes("property") || key.includes("land") || key.includes("rera") || key.includes("builder")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <path d="M12 38L40 16L68 38V64H12V38Z" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M8 40L40 14L72 40" stroke="#F5BD36" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="32" y="44" width="16" height="20" rx="2" fill="#F5BD36" stroke="#092B50" strokeWidth="2.2" />
        <circle cx="44" cy="54" r="1.8" fill="#092B50" />
      </svg>
    );
  }

  // 4. Civil Lawyer
  if (key.includes("civil") || key.includes("recovery") || key.includes("injunction")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <path d="M40 16V62M26 62H54" stroke="#092B50" strokeWidth="3" strokeLinecap="round" />
        <path d="M18 26H62" stroke="#092B50" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M18 26L11 44H25L18 26Z" fill="#F5BD36" stroke="#092B50" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M62 26L55 44H69L62 26Z" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="40" cy="16" r="4" fill="#F5BD36" stroke="#092B50" strokeWidth="2" />
      </svg>
    );
  }

  // 5. Company Law Matters / Corporate / Startup / Business / NCLT
  if (key.includes("company") || key.includes("corporate") || key.includes("startup") || key.includes("business") || key.includes("nclt")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <rect x="16" y="16" width="30" height="48" rx="4" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" />
        <rect x="46" y="28" width="18" height="36" rx="3" fill="#F5BD36" stroke="#092B50" strokeWidth="2.5" />
        <path d="M24 26H38M24 34H38M24 42H38M24 50H32" stroke="#092B50" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M52 38H58M52 46H58M12 64H68" stroke="#092B50" strokeWidth="2.3" strokeLinecap="round" />
      </svg>
    );
  }

  // 6. Criminal Lawyer / Bail / FIR / POCSO
  if (key.includes("criminal") || key.includes("bail") || key.includes("fir") || key.includes("pocso")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <path d="M40 12L62 20V38C62 52 52 62 40 68C28 62 18 52 18 38V20L40 12Z" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="28" y="34" width="22" height="10" rx="2" transform="rotate(-35 28 34)" fill="#F5BD36" stroke="#092B50" strokeWidth="2.2" />
        <path d="M40 36L52 48" stroke="#092B50" strokeWidth="3" strokeLinecap="round" />
        <path d="M27 52H45" stroke="#092B50" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  // 7. Consumer Lawyer / Consumer Protection
  if (key.includes("consumer")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <path d="M20 28H60L56 62H24L20 28Z" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M30 28V22C30 16.5 34.5 13 40 13C45.5 13 50 16.5 50 22V28" stroke="#092B50" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="40" cy="45" r="10" fill="#F5BD36" stroke="#092B50" strokeWidth="2.2" />
        <path d="M35.5 45L38.5 48L44.5 42" stroke="#092B50" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // 8. Family Lawyer / Female Lawyers
  if (key.includes("family") || key.includes("female")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <circle cx="28" cy="28" r="7" fill="#F5BD36" stroke="#092B50" strokeWidth="2.3" />
        <circle cx="52" cy="28" r="7" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.3" />
        <circle cx="40" cy="36" r="5.5" fill="#F5BD36" stroke="#092B50" strokeWidth="2.2" />
        <path d="M16 58C16 48 22 43 28 43C32 43 35 45 37 48" stroke="#092B50" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M64 58C64 48 58 43 52 43C48 43 45 45 43 48" stroke="#092B50" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M30 62C30 53 34.5 48 40 48C45.5 48 50 53 50 62" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  // 9. Constitutional / High Court / Supreme Court / Writ / Administrative / SLP
  if (key.includes("constitutional") || key.includes("writ") || key.includes("high-court") || key.includes("supreme") || key.includes("administrative") || key.includes("leave-petition")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <path d="M14 28L40 14L66 28H14Z" fill="#F5BD36" stroke="#092B50" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="20" y="28" width="8" height="28" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.2" />
        <rect x="36" y="28" width="8" height="28" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.2" />
        <rect x="52" y="28" width="8" height="28" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.2" />
        <rect x="14" y="56" width="52" height="8" rx="2" fill="#092B50" />
      </svg>
    );
  }

  // 10. Legal Documentation
  if (key.includes("documentation") || key.includes("deed")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <rect x="16" y="14" width="40" height="52" rx="5" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" />
        <path d="M25 26H47M25 35H47M25 44H40" stroke="#092B50" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M46 58L64 40L69 45L51 63L44 65L46 58Z" fill="#F5BD36" stroke="#092B50" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    );
  }

  // 11. Labour Lawyer / Employment
  if (key.includes("labour") || key.includes("employment")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <rect x="14" y="28" width="52" height="36" rx="6" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" />
        <path d="M30 28V21C30 18.8 31.8 17 34 17H46C48.2 17 50 18.8 50 21V28" stroke="#092B50" strokeWidth="2.5" />
        <path d="M14 42H66" stroke="#092B50" strokeWidth="2.3" />
        <rect x="35" y="38" width="10" height="8" rx="2" fill="#F5BD36" stroke="#092B50" strokeWidth="2" />
      </svg>
    );
  }

  // 12. Trademark / Intellectual Property
  if (key.includes("trademark") || key.includes("intellectual") || key.includes("patent") || key.includes("copyright")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <circle cx="40" cy="34" r="18" fill="#F5BD36" stroke="#092B50" strokeWidth="2.5" />
        <path d="M33 52H47M35 59H45" stroke="#092B50" strokeWidth="2.8" strokeLinecap="round" />
        <text x="40" y="40" textAnchor="middle" fill="#092B50" fontSize="14" fontWeight="800" fontFamily="sans-serif">
          TM
        </text>
      </svg>
    );
  }

  // 13. Divorce Lawyer
  if (key.includes("divorce")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <circle cx="29" cy="40" r="14" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" />
        <circle cx="51" cy="40" r="14" fill="#F5BD36" fillOpacity="0.6" stroke="#092B50" strokeWidth="2.5" />
        <path d="M40 20V60" stroke="#092B50" strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />
      </svg>
    );
  }

  // 14. Cyber Crime Lawyer
  if (key.includes("cyber") || key.includes("hack") || key.includes("upi") || key.includes("online")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <rect x="14" y="18" width="52" height="36" rx="5" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" />
        <path d="M8 58H72" stroke="#092B50" strokeWidth="3" strokeLinecap="round" />
        <rect x="31" y="32" width="18" height="14" rx="3" fill="#F5BD36" stroke="#092B50" strokeWidth="2.2" />
        <path d="M35 32V28C35 25.2 37.2 23 40 23C42.8 23 45 25.2 45 28V32" stroke="#092B50" strokeWidth="2.2" />
      </svg>
    );
  }

  // 15. Cheque Bounce Lawyer
  if (key.includes("cheque")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <rect x="10" y="22" width="60" height="36" rx="5" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" />
        <path d="M18 33H42M18 42H34" stroke="#092B50" strokeWidth="2.3" strokeLinecap="round" />
        <rect x="46" y="34" width="17" height="12" rx="2" fill="#F5BD36" stroke="#092B50" strokeWidth="2" />
        <text x="54.5" y="43.5" textAnchor="middle" fill="#092B50" fontSize="9" fontWeight="800">
          ₹
        </text>
      </svg>
    );
  }

  // 16. Tax Lawyer
  if (key.includes("tax") || key.includes("gst")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <rect x="18" y="14" width="44" height="52" rx="6" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" />
        <rect x="26" y="22" width="28" height="10" rx="2" fill="#F5BD36" stroke="#092B50" strokeWidth="2" />
        <circle cx="29" cy="41" r="2.5" fill="#092B50" />
        <circle cx="40" cy="41" r="2.5" fill="#092B50" />
        <circle cx="51" cy="41" r="2.5" fill="#092B50" />
        <circle cx="29" cy="52" r="2.5" fill="#092B50" />
        <circle cx="40" cy="52" r="2.5" fill="#092B50" />
        <rect x="48" y="49" width="6" height="6" rx="1" fill="#F5BD36" stroke="#092B50" strokeWidth="1.5" />
      </svg>
    );
  }

  // 17. Immigration Lawyer
  if (key.includes("immigration") || key.includes("visa") || key.includes("oci")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <rect x="20" y="14" width="40" height="52" rx="5" fill="#092B50" stroke="#092B50" strokeWidth="2.5" />
        <circle cx="40" cy="36" r="11" fill="#F5BD36" />
        <path d="M30 55H50" stroke="#F5BD36" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  // 18. Insurance Lawyer
  if (key.includes("insurance")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <path d="M16 40C16 25 27 16 40 16C53 16 64 25 64 40H16Z" fill="#F5BD36" stroke="#092B50" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M40 40V58C40 61.5 43 64 46.5 64C49 64 51 62 51 59.5" stroke="#092B50" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  // 19. Environmental Lawyer
  if (key.includes("environment")) {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <path d="M20 56C20 32 36 18 60 18C60 42 46 58 20 56Z" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M20 58L46 32" stroke="#F5BD36" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  // Default Legal Justice Scales
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="26" fill="#EBF3FF" stroke="#092B50" strokeWidth="2.5" />
      <path d="M40 22V56M29 56H51M24 30H56" stroke="#092B50" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="40" cy="22" r="4" fill="#F5BD36" stroke="#092B50" strokeWidth="2" />
    </svg>
  );
}
