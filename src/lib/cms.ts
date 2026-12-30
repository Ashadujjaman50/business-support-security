import { query, queryOne } from "./db";

export interface I18nText {
  en: string;
  bn?: string;
  ar?: string;
  hi?: string;
  ur?: string;
}

export interface I18nArray {
  en: string[];
  bn?: string[];
  ar?: string[];
  hi?: string[];
  ur?: string[];
}

export interface DbService {
  id: string;
  slug: string;
  number_label: string;
  category: "setup" | "tax" | "compliance";
  sort_order: number;
  is_published: boolean;
  authorities: string[];
  timeline_i18n: I18nText;
  title_i18n: I18nText;
  short_desc_i18n: I18nText;
  full_desc_i18n: I18nText;
  bullets_i18n: I18nArray;
  seo_meta: { title?: string; description?: string };
}

export interface DbPost {
  id: string;
  slug: string;
  category: string;
  cover_image: string;
  is_published: boolean;
  published_at: string;
  title_i18n: I18nText;
  excerpt_i18n: I18nText;
  content_i18n: I18nText;
  seo_meta: { title?: string; description?: string };
}

export interface LandingBlock {
  id: string;
  type: "hero" | "features" | "content" | "quote_form" | "faq" | "testimonials" | "cta";
  title?: string;
  subtitle?: string;
  body?: string;
  image?: string;
  buttonLabel?: string;
  buttonHref?: string;
  items?: { title: string; desc: string }[];
}

export interface DbTeamUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN" | "MODERATOR";
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  is_env_admin?: boolean;
}

export interface DbPage {
  id: string;
  slug: string;
  template: string;
  is_published: boolean;
  title_i18n: I18nText;
  subtitle_i18n: I18nText;
  hero_image: string;
  cta_label_i18n: I18nText;
  cta_href: string;
  sections_i18n: {
    blocks?: LandingBlock[];
    en?: { heading: string; body: string }[];
    hi?: { heading: string; body: string }[];
    ur?: { heading: string; body: string }[];
  };
  seo_meta: { title?: string; description?: string };
}

export interface DbFaq {
  id: string;
  category: string;
  sort_order: number;
  is_published: boolean;
  question_i18n: I18nText;
  answer_i18n: I18nText;
}

export interface DbTestimonial {
  id: string;
  client_name: string;
  company_or_country: string;
  rating: number;
  avatar_url: string;
  is_featured: boolean;
  is_published: boolean;
  quote_i18n: I18nText;
}

export interface DbLead {
  id: string;
  name: string;
  phone: string;
  email: string;
  nationality: string;
  service: string;
  message: string;
  source_page: string;
  utm_params: Record<string, string>;
  status: string;
  assigned_to: string;
  notes: string;
  created_at: string;
}

export interface DbAppointment {
  id: string;
  client_name: string;
  phone: string;
  email: string;
  nationality: string;
  service: string;
  preferred_date: string;
  preferred_slot: string;
  timezone: string;
  meeting_type: string;
  notes: string;
  status: string;
  assigned_to: string;
  created_at: string;
}

export interface DbMediaAsset {
  id: string;
  filename: string;
  url: string;
  alt_text: string;
  folder: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

export interface AllSiteSettings {
  contact: {
    companyName: string;
    phoneDisplay: string;
    whatsappDisplay: string;
    whatsappNumber: string;
    email: string;
    address: string;
    hours: string;
    copyrightText?: string;
    socials: {
      facebook: string;
      instagram: string;
      tiktok: string;
      youtube: string;
    };
  };
  appearance: {
    heroImage: string;
    advisoryImage: string;
    logoUrl: string;
    heroHeadlineEn: string;
    heroSubtitleEn: string;
    servicesBanner?: string;
    processBanner?: string;
    aboutBanner?: string;
    blogBanner?: string;
    contactBanner?: string;
    bookBanner?: string;
    successStoryBanner?: string;
    ourTeamBanner?: string;
    heroImagePosition?: string;
    servicesBannerPosition?: string;
    processBannerPosition?: string;
    aboutBannerPosition?: string;
    blogBannerPosition?: string;
    contactBannerPosition?: string;
    bookBannerPosition?: string;
    successStoryBannerPosition?: string;
    ourTeamBannerPosition?: string;
    heroBlur?: number;
  };
  marketing: {
    ga4Id: string;
    gtmId: string;
    metaPixelId: string;
    googleAdsId: string;
    googleAdsConversionLabel: string;
    searchConsoleVerification: string;
  };
  liveChat: {
    enabled: boolean;
    whatsappEnabled?: boolean;
    provider: "builtin" | "tawk" | "crisp";
    tawkPropertyId: string;
    tawkWidgetId: string;
    crispWebsiteId: string;
    welcomeMessage: string;
  };
}

export async function getPublishedServices(): Promise<DbService[]> {
  return query<DbService>(
    "SELECT * FROM services WHERE is_published = TRUE ORDER BY sort_order ASC, created_at ASC"
  );
}

export async function getAllServices(): Promise<DbService[]> {
  return query<DbService>(
    "SELECT * FROM services ORDER BY sort_order ASC, created_at ASC"
  );
}

export async function getPublishedPosts(): Promise<DbPost[]> {
  return query<DbPost>(
    "SELECT * FROM posts WHERE is_published = TRUE ORDER BY published_at DESC"
  );
}

export async function getAllPosts(): Promise<DbPost[]> {
  return query<DbPost>("SELECT * FROM posts ORDER BY published_at DESC");
}

export async function getPostBySlug(slug: string): Promise<DbPost | null> {
  return queryOne<DbPost>("SELECT * FROM posts WHERE slug = $1", [slug]);
}

export async function getPublishedPages(): Promise<DbPage[]> {
  return query<DbPage>(
    "SELECT * FROM pages WHERE is_published = TRUE ORDER BY created_at DESC"
  );
}

export async function getAllPages(): Promise<DbPage[]> {
  return query<DbPage>("SELECT * FROM pages ORDER BY created_at DESC");
}

export async function getPageBySlug(slug: string): Promise<DbPage | null> {
  return queryOne<DbPage>("SELECT * FROM pages WHERE slug = $1", [slug]);
}

export async function getPublishedFaqs(): Promise<DbFaq[]> {
  return query<DbFaq>(
    "SELECT * FROM faqs WHERE is_published = TRUE ORDER BY sort_order ASC, created_at ASC"
  );
}

export async function getAllFaqs(): Promise<DbFaq[]> {
  return query<DbFaq>(
    "SELECT * FROM faqs ORDER BY sort_order ASC, created_at ASC"
  );
}

export async function getPublishedTestimonials(): Promise<DbTestimonial[]> {
  return query<DbTestimonial>(
    "SELECT * FROM testimonials WHERE is_published = TRUE ORDER BY is_featured DESC, created_at DESC"
  );
}

export async function getAllTestimonials(): Promise<DbTestimonial[]> {
  return query<DbTestimonial>(
    "SELECT * FROM testimonials ORDER BY created_at DESC"
  );
}

export interface SuccessStoryMetric {
  label: string;
  value: string;
}

export interface DbSuccessStory {
  id: string;
  slug: string;
  client_name: string;
  company_name: string;
  sector: string;
  location: string;
  cover_image: string;
  timeline: string;
  sort_order: number;
  is_featured: boolean;
  is_published: boolean;
  title_i18n: I18nText;
  challenge_i18n: I18nText;
  solution_i18n: I18nText;
  outcome_i18n: I18nText;
  metrics_json: SuccessStoryMetric[];
  created_at?: string;
}

export interface DbTeamMember {
  id: string;
  name: string;
  department: string;
  photo_url: string;
  email: string;
  phone: string;
  linkedin_url: string;
  sort_order: number;
  is_featured: boolean;
  is_published: boolean;
  role_i18n: I18nText;
  bio_i18n: I18nText;
  created_at?: string;
}

export async function getPublishedSuccessStories(): Promise<DbSuccessStory[]> {
  return query<DbSuccessStory>(
    "SELECT * FROM success_stories WHERE is_published = TRUE ORDER BY sort_order ASC, is_featured DESC, created_at DESC"
  );
}

export async function getAllSuccessStories(): Promise<DbSuccessStory[]> {
  return query<DbSuccessStory>(
    "SELECT * FROM success_stories ORDER BY sort_order ASC, created_at DESC"
  );
}

export async function getPublishedTeamMembers(): Promise<DbTeamMember[]> {
  return query<DbTeamMember>(
    "SELECT * FROM team_members WHERE is_published = TRUE ORDER BY sort_order ASC, is_featured DESC, created_at ASC"
  );
}

export async function getAllTeamMembers(): Promise<DbTeamMember[]> {
  return query<DbTeamMember>(
    "SELECT * FROM team_members ORDER BY sort_order ASC, created_at ASC"
  );
}

export async function getSiteSettings(): Promise<AllSiteSettings> {
  const rows = await query<{ key: string; value: unknown }>(
    "SELECT key, value FROM site_settings"
  );
  const map: Record<string, unknown> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }

  return {
    contact: (map.contact as AllSiteSettings["contact"]) ?? {
      companyName: "Business Support and Security",
      phoneDisplay: "+966 56 721 2193",
      whatsappDisplay: "+966 55 036 6874",
      whatsappNumber: "966550366874",
      email: "businesssupportsecu@gmail.com",
      address: "JPQ4+R83 Al Futah, Riyadh, Saudi Arabia",
      hours: "Always Open · Riyadh Advisory Desk",
      socials: {
        facebook: "https://www.facebook.com/BusinessSupportsecu",
        instagram: "https://www.instagram.com/businesssupportsecu",
        tiktok: "https://www.tiktok.com/@businesssupportsecu",
        youtube: "https://www.youtube.com/@BusinessSupportandSecurity",
      },
    },
    appearance: {
      heroImage: "/images/hero-riyadh.jpg",
      advisoryImage: "/images/advisory-office.jpg",
      logoUrl: "/images/logo.jpg",
      heroHeadlineEn: "Start Your Business in Saudi Arabia",
      heroSubtitleEn:
        "Your trusted partner for end-to-end company formation in Saudi Arabia.",
      servicesBanner: "/images/hero-services.jpg",
      processBanner: "/images/hero-process.jpg",
      aboutBanner: "/images/hero-about.jpg",
      blogBanner: "/images/hero-blog.jpg",
      contactBanner: "/images/hero-contact.jpg",
      bookBanner: "/images/hero-book.jpg",
      successStoryBanner: "/images/hero-about.jpg",
      ourTeamBanner: "/images/hero-about.jpg",
      heroImagePosition: "center center",
      servicesBannerPosition: "center 25%",
      processBannerPosition: "center center",
      aboutBannerPosition: "center 22%",
      blogBannerPosition: "center center",
      contactBannerPosition: "center 25%",
      bookBannerPosition: "center 25%",
      successStoryBannerPosition: "center 22%",
      ourTeamBannerPosition: "center 22%",
      heroBlur: 1.5,
      ...((map.appearance as AllSiteSettings["appearance"]) ?? {}),
    },
    marketing: (map.marketing as AllSiteSettings["marketing"]) ?? {
      ga4Id: "",
      gtmId: "",
      metaPixelId: "",
      googleAdsId: "",
      googleAdsConversionLabel: "",
      searchConsoleVerification: "",
    },
    liveChat: {
      enabled: true,
      whatsappEnabled: true,
      provider: "builtin",
      tawkPropertyId: "",
      tawkWidgetId: "",
      crispWebsiteId: "",
      welcomeMessage:
        "Welcome to Business Support & Security (Riyadh). Ask us anything!",
      ...((map.liveChat as Partial<AllSiteSettings["liveChat"]>) ?? {}),
    },
  };
}
