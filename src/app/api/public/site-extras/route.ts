import { NextResponse } from "next/server";
import {
  getExtendedWebsiteSettings,
  getPublishedDisclaimer,
  getPublishedFounderProfile,
} from "@/lib/data/upgrade";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [settings, founderProfile, disclaimer] = await Promise.all([
      getExtendedWebsiteSettings(),
      getPublishedFounderProfile(),
      getPublishedDisclaimer(),
    ]);

    return NextResponse.json(
      {
        whatsapp_number: settings.whatsapp_number || settings.contact_phone || "8122570684",
        contact_phone: settings.contact_phone || "8122570684",
        founderProfile,
        disclaimer,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        whatsapp_number: "8122570684",
        contact_phone: "8122570684",
        founderProfile: null,
        disclaimer: null,
      },
      { status: 200 }
    );
  }
}
