import { createSupabasePublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type {
  FAQ,
  Lawyer,
  Service,
  ServiceCategory,
  Testimonial,
  WebsiteSettings,
} from "@/types/database";

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  id: "default",
  site_key: "main",
  brand_name: "VakilforYou",
  tagline: "All Problem One Solution",
  logo_url: "/images/vakilforyou-logo.jpg",
  hero_headline: "Expert Legal Solutions. Just One Step Away.",
  hero_subheading:
    "Connect with experienced legal professionals and get the right guidance for your legal matters.",
  about_title: "Trusted Site Blueprint, Built for Modern India",
  about_content:
    "VakilforYou connects individuals, families, and businesses with experienced legal professionals across practice areas through transparent consultation pricing, streamlined booking, and dedicated support.",
  contact_phone: "+91 90000 00000",
  contact_email: "support@vakilforyou.com",
  office_address: "New Delhi, India",
  whatsapp_number: null,
  social_links: {
    facebook: "",
    instagram: "",
    linkedin: "",
    twitter: "",
    youtube: "",
  },
  footer_text:
    "VakilforYou — All Problem One Solution. Connecting clients with experienced legal professionals across India.",
  default_consultation_fee: 99,
  created_at: "",
  updated_at: "",
};

export interface PublicSiteData {
  configured: boolean;
  settings: WebsiteSettings;
  categories: ServiceCategory[];
  services: Service[];
  lawyers: Lawyer[];
  testimonials: Testimonial[];
  generalFaqs: FAQ[];
}

export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_WEBSITE_SETTINGS;
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) return DEFAULT_WEBSITE_SETTINGS;

  const { data, error } = await supabase
    .from("website_settings")
    .select("*")
    .eq("site_key", "main")
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_WEBSITE_SETTINGS;
  }

  return data as WebsiteSettings;
}

export async function getPublicHomeData(): Promise<PublicSiteData> {
  const configured = isSupabaseConfigured();
  if (!configured) {
    return {
      configured: false,
      settings: DEFAULT_WEBSITE_SETTINGS,
      categories: [],
      services: [],
      lawyers: [],
      testimonials: [],
      generalFaqs: [],
    };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return {
      configured: false,
      settings: DEFAULT_WEBSITE_SETTINGS,
      categories: [],
      services: [],
      lawyers: [],
      testimonials: [],
      generalFaqs: [],
    };
  }

  const [
    settingsRes,
    categoriesRes,
    servicesRes,
    lawyersRes,
    testimonialsRes,
    faqsRes,
  ] = await Promise.all([
    supabase.from("website_settings").select("*").eq("site_key", "main").maybeSingle(),
    supabase
      .from("service_categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("services")
      .select("*, category:service_categories(*)")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("lawyers")
      .select("*")
      .eq("is_active", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("testimonials")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("faqs")
      .select("*")
      .is("service_id", null)
      .is("category_id", null)
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
  ]);

  return {
    configured: true,
    settings: (settingsRes.data as WebsiteSettings | null) ?? DEFAULT_WEBSITE_SETTINGS,
    categories: (categoriesRes.data as ServiceCategory[] | null) ?? [],
    services: (servicesRes.data as Service[] | null) ?? [],
    lawyers: (lawyersRes.data as Lawyer[] | null) ?? [],
    testimonials: (testimonialsRes.data as Testimonial[] | null) ?? [],
    generalFaqs: (faqsRes.data as FAQ[] | null) ?? [],
  };
}

export async function getCategoryDetailBySlug(slug: string): Promise<{
  configured: boolean;
  category: ServiceCategory | null;
  subcategories: Service[];
  faqs: FAQ[];
  lawyers: Lawyer[];
  otherCategories: ServiceCategory[];
}> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      category: null,
      subcategories: [],
      faqs: [],
      lawyers: [],
      otherCategories: [],
    };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return {
      configured: false,
      category: null,
      subcategories: [],
      faqs: [],
      lawyers: [],
      otherCategories: [],
    };
  }

  const { data: catData } = await supabase
    .from("service_categories")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!catData) {
    return {
      configured: true,
      category: null,
      subcategories: [],
      faqs: [],
      lawyers: [],
      otherCategories: [],
    };
  }

  const category = catData as ServiceCategory;

  const [servicesRes, faqsRes, lawyersRes, otherCatsRes] = await Promise.all([
    supabase
      .from("services")
      .select("*, category:service_categories(*)")
      .eq("category_id", category.id)
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("faqs")
      .select("*")
      .eq("category_id", category.id)
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("lawyers")
      .select("*")
      .eq("is_active", true)
      .order("is_featured", { ascending: false }),
    supabase
      .from("service_categories")
      .select("*")
      .eq("is_active", true)
      .neq("id", category.id)
      .order("display_order", { ascending: true })
      .limit(8),
  ]);

  const allLawyers = (lawyersRes.data as Lawyer[] | null) ?? [];
  const matchingLawyers = allLawyers.filter(
    (l) =>
      l.service_category_ids?.includes(category.id) ||
      l.specialization.toLowerCase().includes(category.name.toLowerCase())
  );

  return {
    configured: true,
    category,
    subcategories: (servicesRes.data as Service[] | null) ?? [],
    faqs: (faqsRes.data as FAQ[] | null) ?? [],
    lawyers: matchingLawyers,
    otherCategories: (otherCatsRes.data as ServiceCategory[] | null) ?? [],
  };
}

export async function getServiceDetailBySlug(slug: string): Promise<{
  configured: boolean;
  service: Service | null;
  faqs: FAQ[];
  lawyers: Lawyer[];
  siblingServices: Service[];
  relatedServices: Service[];
  matchingCategorySlug: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      service: null,
      faqs: [],
      lawyers: [],
      siblingServices: [],
      relatedServices: [],
      matchingCategorySlug: null,
    };
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return {
      configured: false,
      service: null,
      faqs: [],
      lawyers: [],
      siblingServices: [],
      relatedServices: [],
      matchingCategorySlug: null,
    };
  }

  const { data: serviceData } = await supabase
    .from("services")
    .select("*, category:service_categories(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!serviceData) {
    // Check if slug belongs to an active category so links like /services/property-law resolve cleanly
    const { data: catMatch } = await supabase
      .from("service_categories")
      .select("slug")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    return {
      configured: true,
      service: null,
      faqs: [],
      lawyers: [],
      siblingServices: [],
      relatedServices: [],
      matchingCategorySlug: (catMatch as { slug: string } | null)?.slug ?? null,
    };
  }

  const service = serviceData as Service;

  const faqFilter = service.category_id
    ? `service_id.eq.${service.id},category_id.eq.${service.category_id},and(service_id.is.null,category_id.is.null)`
    : `service_id.eq.${service.id},and(service_id.is.null,category_id.is.null)`;

  const [faqsRes, lawyersRes, siblingsRes, relatedRes] = await Promise.all([
    supabase
      .from("faqs")
      .select("*")
      .or(faqFilter)
      .eq("is_active", true)
      .order("service_id", { ascending: false, nullsFirst: false })
      .order("category_id", { ascending: false, nullsFirst: false })
      .order("display_order", { ascending: true })
      .limit(10),
    supabase
      .from("lawyers")
      .select("*")
      .eq("is_active", true)
      .order("is_featured", { ascending: false }),
    service.category_id
      ? supabase
          .from("services")
          .select("*, category:service_categories(*)")
          .eq("category_id", service.category_id)
          .eq("is_active", true)
          .neq("id", service.id)
          .order("display_order", { ascending: true })
          .limit(12)
      : Promise.resolve({ data: [] }),
    supabase
      .from("services")
      .select("*, category:service_categories(*)")
      .eq("is_active", true)
      .neq("id", service.id)
      .order("display_order", { ascending: true })
      .limit(4),
  ]);

  const allLawyers = (lawyersRes.data as Lawyer[] | null) ?? [];
  const matchingLawyers = service.category_id
    ? allLawyers.filter(
        (l) =>
          l.service_category_ids?.includes(service.category_id!) ||
          l.specialization.toLowerCase().includes(service.title.toLowerCase())
      )
    : allLawyers.filter((l) =>
        l.specialization.toLowerCase().includes(service.title.toLowerCase())
      );

  return {
    configured: true,
    service,
    faqs: (faqsRes.data as FAQ[] | null) ?? [],
    lawyers: matchingLawyers,
    siblingServices: (siblingsRes.data as Service[] | null) ?? [],
    relatedServices: (relatedRes.data as Service[] | null) ?? [],
    matchingCategorySlug: null,
  };
}

export async function getLawyerBySlug(slug: string): Promise<Lawyer | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("lawyers")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  return (data as Lawyer | null) ?? null;
}

export async function getAllActiveServiceSlugs(): Promise<string[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createSupabasePublicClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("services")
    .select("slug")
    .eq("is_active", true);

  return (data ?? []).map((item: { slug: string }) => item.slug);
}
