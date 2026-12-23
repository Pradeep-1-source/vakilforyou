import Link from "next/link";
import { Mail, MapPin, Phone, Globe, MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { Service, WebsiteSettings } from "@/types/database";

interface FooterProps {
  settings: WebsiteSettings;
  services: Service[];
}

export function Footer({ settings, services }: FooterProps) {
  const socialEntries = Object.entries(settings.social_links || {}).filter(
    ([, url]) => typeof url === "string" && url.trim().length > 0
  );

  const displayedServices = services.slice(0, 6);
  const phone = settings.contact_phone?.trim() || "8122570684";
  const whatsappRaw = (settings.whatsapp_number?.trim() || "8122570684").replace(/\D/g, "");
  const whatsappDigits = whatsappRaw.length === 10 ? `91${whatsappRaw}` : whatsappRaw;

  return (
    <footer className="border-t border-[#F5BD36]/30 bg-gradient-to-b from-[#092B50] to-[#050505] text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & About */}
          <div className="space-y-4">
            <BrandLogo
              logoUrl={settings.logo_url}
              brandName={settings.brand_name}
              tagline={settings.tagline}
              size="md"
              variant="dark"
            />
            <p className="text-sm leading-relaxed text-neutral-300">
              {settings.footer_text}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F5BD36] px-3 py-1.5 text-xs font-bold text-[#050505] transition hover:bg-[#e5ae26]"
              >
                <Phone className="h-3.5 w-3.5" />
                {phone}
              </a>
              <a
                href={`https://wa.me/${whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#1ebe5d]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
            {socialEntries.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {socialEntries.map(([network, url]) => (
                  <a
                    key={network}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-xs font-medium capitalize text-neutral-200 transition-colors hover:border-[#F5BD36] hover:text-[#F5BD36]"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    {network}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Platform Portals */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#F5BD36]">
              Platform Portals
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-[#F5BD36]">
                  About Vakil For You
                </Link>
              </li>
              <li>
                <Link href="/enquiry" className="hover:text-[#F5BD36]">
                  Looking for an Advocate
                </Link>
              </li>
              <li>
                <Link href="/appointments" className="hover:text-[#F5BD36]">
                  Online Appointment Booking
                </Link>
              </li>
              <li>
                <Link href="/talk-to-a-lawyer" className="hover:text-[#F5BD36]">
                  Talk to a Lawyer
                </Link>
              </li>
              <li>
                <Link href="/associates" className="hover:text-[#F5BD36]">
                  Our Associates
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#F5BD36]">
                  Login / Create Account
                </Link>
              </li>
              <li>
                <Link href="/login?mode=create&type=advocate" className="hover:text-[#F5BD36]">
                  Join as an Advocate
                </Link>
              </li>
              <li>
                <Link href="/login?mode=create&type=junior_advocate" className="hover:text-[#F5BD36]">
                  Junior Advocate Portal
                </Link>
              </li>
              <li>
                <Link href="/login?mode=create&type=law_student" className="hover:text-[#F5BD36]">
                  Law Student Internships
                </Link>
              </li>
            </ul>
          </div>

          {/* Specialized Assistance & Services */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#F5BD36]">
              Assistance &amp; Services
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/free-legal-aid" className="hover:text-[#F5BD36]">
                  Free Legal Aid
                </Link>
              </li>
              <li>
                <Link href="/legal-notice" className="hover:text-[#F5BD36]">
                  Legal Notice Assistance
                </Link>
              </li>
              <li>
                <Link href="/legal-opinion" className="hover:text-[#F5BD36]">
                  Property Legal Opinion
                </Link>
              </li>
              <li>
                <Link href="/work-from-home" className="hover:text-[#F5BD36]">
                  Work From Home
                </Link>
              </li>
              <li>
                <Link href="/important-links" className="hover:text-[#F5BD36]">
                  Important Links
                </Link>
              </li>
              {displayedServices.slice(0, 3).map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="hover:text-[#F5BD36]"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Policies */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#F5BD36]">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#F5BD36]" />
                <a href={`tel:${phone}`} className="hover:text-[#F5BD36]">
                  {phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#F5BD36]" />
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="hover:text-[#F5BD36]"
                >
                  {settings.contact_email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5BD36]" />
                <span>{settings.office_address}</span>
              </li>
            </ul>

            <h4 className="mt-6 text-xs font-bold uppercase tracking-wider text-neutral-300">
              Policies &amp; Language
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs">
              <li>
                <Link href="/language" className="hover:text-[#F5BD36]">
                  Language Selection
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-[#F5BD36]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-[#F5BD36]">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-[#F5BD36]">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.brand_name} — {settings.tagline}. All
            rights reserved.
          </p>
          <p>
            9C Nelson Square, Nelson Manickam Road, Aminjikarai, Chennai • Call/WhatsApp: {phone}
          </p>
        </div>
      </div>
    </footer>
  );
}
