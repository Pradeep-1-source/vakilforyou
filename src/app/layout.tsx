import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { DisclaimerModal } from "@/components/layout/DisclaimerModal";
import { getExtendedWebsiteSettings } from "@/lib/data/upgrade";
import { getAppUrl } from "@/lib/env";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const appUrl = getAppUrl();

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "VakilforYou — All Problem One Solution | Expert Legal Assistance",
    template: "%s | VakilforYou",
  },
  description:
    "All Problems, One Solution – VAKIL FOR YOU. Your unpaid personal assistant for all your difficult times. Confidential legal assistance, appointments, advocate empanelment & legal aid.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: appUrl,
    siteName: "VakilforYou",
    title: "VakilforYou — All Problem One Solution",
    description:
      "Your Unpaid Personal Assistant for All Your Difficult Times. Connect with experienced legal professionals across India.",
    images: [
      {
        url: "/images/vakilforyou-logo.jpg",
        width: 800,
        height: 800,
        alt: "VakilforYou — All Problem One Solution",
      },
    ],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getExtendedWebsiteSettings().catch(() => null);

  return (
    <html lang="en" className={`${plusJakarta.variable} ${cormorant.variable} h-full`}>
      <body className="min-h-full flex flex-col overflow-x-hidden bg-white text-[#050505]">
        <LanguageProvider>
          <ToastProvider>
            {children}
            <DisclaimerModal />
            <FloatingActions
              whatsappNumber={settings?.whatsapp_number}
              contactPhone={settings?.contact_phone}
            />
          </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
