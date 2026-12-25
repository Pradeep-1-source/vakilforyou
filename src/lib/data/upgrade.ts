import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getWebsiteSettings } from "@/lib/data/public";
import type {
  AppointmentSlot,
  AssociateProfile,
  DisclaimerRecord,
  ExtendedWebsiteSettings,
  FounderProfile,
  ImportantLinkItem,
  LegalResource,
} from "@/types/upgrade";

export async function getExtendedWebsiteSettings(): Promise<ExtendedWebsiteSettings> {
  const base = await getWebsiteSettings();
  return {
    ...base,
    contact_phone: base.contact_phone || "8122570684",
    whatsapp_number: base.whatsapp_number || "8122570684",
    office_address:
      base.office_address ||
      "9C Nelson Square, Nelson Manickam Road, Aminjikarai, Chennai, Near Sangeetha Hotel",
  };
}

export async function getPublicAssociates(): Promise<AssociateProfile[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("associates")
      .select("*")
      .eq("is_active", true)
      .eq("is_verified", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) return [];
    return (data as AssociateProfile[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublicImportantLinks(): Promise<ImportantLinkItem[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("important_links")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("title", { ascending: true });
    if (error) return [];
    return (data as ImportantLinkItem[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublicLegalResources(): Promise<LegalResource[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("legal_resources")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) return [];
    return (data as LegalResource[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublicAppointmentSlots(): Promise<AppointmentSlot[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("appointment_slots")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });
    if (error) return [];
    return (data as AppointmentSlot[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublishedFounderProfile(): Promise<FounderProfile | null> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("founder_profiles")
      .select("*")
      .eq("is_published", true)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error || !data) return null;
    return data as FounderProfile;
  } catch {
    return null;
  }
}

export async function getPublishedDisclaimer(): Promise<DisclaimerRecord | null> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("disclaimers")
      .select("*")
      .eq("is_published", true)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error || !data) return null;
    return data as DisclaimerRecord;
  } catch {
    return null;
  }
}
