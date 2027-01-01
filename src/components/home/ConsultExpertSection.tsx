import Link from "next/link";
import { ArrowRight, Briefcase, Building2, Calculator, Scale, ShieldCheck } from "lucide-react";

const EXPERT_CATEGORIES = [
  {
    title: "Talk to a Lawyer",
    href: "/talk-to-a-lawyer",
    badge: "₹99 Online Consultation",
    active: true,
    icon: Scale,
    description:
      "Connect with legal professionals across Criminal, Property, Civil, Family, Cheque Bounce & Cyber matters.",
    cta: "Consult Now",
  },
  {
    title: "Talk to a Chartered Accountant",
    href: "/consult-expert/chartered-accountant",
    badge: "Sample Preview",
    active: false,
    icon: Calculator,
    description:
      "Tax planning, GST compliance, income tax notices, audit guidance, and business accounting enquiries.",
    cta: "Explore / Request Callback",
  },
  {
    title: "Talk to a Trademark Lawyer",
    href: "/consult-expert/trademark-lawyer",
    badge: "Sample Preview",
    active: false,
    icon: ShieldCheck,
    description:
      "Brand name search, trademark filing, objection replies, copyright, and IP protection assistance.",
    cta: "Explore / Request Callback",
  },
  {
    title: "Talk to a Company Secretary",
    href: "/consult-expert/company-secretary",
    badge: "Sample Preview",
    active: false,
    icon: Building2,
    description:
      "ROC filings, company incorporation, board resolutions, and corporate secretarial compliance.",
    cta: "Explore / Request Callback",
  },
];

export function ConsultExpertSection() {
  return (
    <section
      id="consult-an-expert"
      className="border-y border-neutral-200 bg-[#FFFDF5] py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#050505] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F5BD36]">
              <Briefcase className="h-3.5 w-3.5" />
              Consult an Expert
            </span>
            <h2 className="mt-3 font-serif text-3xl font-bold text-[#050505] sm:text-4xl">
              Professional Consultation Portals
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-neutral-600">
              Start an instant ₹99 lawyer consultation or submit a callback enquiry for CA, Trademark, and Company Secretary support.
            </p>
          </div>
          <Link
            href="/talk-to-a-lawyer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#050505] px-5 py-2.5 text-xs font-bold text-[#F5BD36] transition hover:bg-[#1a1a1a]"
          >
            Book Lawyer Consultation
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EXPERT_CATEGORIES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className={`group flex flex-col justify-between rounded-2xl border p-6 transition hover:-translate-y-0.5 hover:shadow-lg ${
                  item.active
                    ? "border-[#F5BD36] bg-[#050505] text-white"
                    : "border-neutral-200 bg-white text-[#050505] hover:border-[#F5BD36]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        item.active
                          ? "bg-[#F5BD36] text-[#050505]"
                          : "bg-[#092B50] text-[#F5BD36]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        item.active
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-[#F5F8FB] text-[#092B50]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-bold">
                    {item.title}
                  </h3>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      item.active ? "text-neutral-300" : "text-neutral-600"
                    }`}
                  >
                    {item.description}
                  </p>
                </div>

                <span
                  className={`mt-5 inline-flex items-center gap-1.5 text-xs font-bold ${
                    item.active
                      ? "text-[#F5BD36]"
                      : "text-[#092B50] group-hover:text-[#d9a01c]"
                  }`}
                >
                  {item.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
