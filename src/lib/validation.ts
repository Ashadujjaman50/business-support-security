import { z } from "zod";

export const i18nStringSchema = z.object({
  en: z.string().min(1),
  bn: z.string().optional().default(""),
  ar: z.string().optional().default(""),
  hi: z.string().optional().default(""),
  ur: z.string().optional().default(""),
});

export const optionalI18nStringSchema = z.object({
  en: z.string().optional().default(""),
  bn: z.string().optional().default(""),
  ar: z.string().optional().default(""),
  hi: z.string().optional().default(""),
  ur: z.string().optional().default(""),
});

export const i18nStringArraySchema = z.object({
  en: z.array(z.string()).default([]),
  bn: z.array(z.string()).default([]),
  ar: z.array(z.string()).default([]),
  hi: z.array(z.string()).default([]),
  ur: z.array(z.string()).default([]),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const serviceInputSchema = z.object({
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  numberLabel: z.string().min(1).max(10).default("01"),
  category: z.enum(["setup", "tax", "compliance"]).default("setup"),
  sortOrder: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
  authorities: z.array(z.string()).default([]),
  timeline: i18nStringSchema,
  title: i18nStringSchema,
  shortDesc: i18nStringSchema,
  fullDesc: i18nStringSchema.optional(),
  bullets: i18nStringArraySchema,
});

export const landingBlockSchema = z.object({
  id: z.string(),
  type: z.enum([
    "hero",
    "features",
    "content",
    "quote_form",
    "faq",
    "testimonials",
    "cta",
  ]),
  title: z.string().optional().default(""),
  subtitle: z.string().optional().default(""),
  body: z.string().optional().default(""),
  image: z.string().optional().default(""),
  buttonLabel: z.string().optional().default(""),
  buttonHref: z.string().optional().default(""),
  items: z
    .array(z.object({ title: z.string(), desc: z.string() }))
    .optional()
    .default([]),
});

export const pageInputSchema = z.object({
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  template: z.string().default("landing"),
  isPublished: z.boolean().default(true),
  title: i18nStringSchema,
  subtitle: optionalI18nStringSchema.optional().default({ en: "", hi: "", ur: "" }),
  heroImage: z.string().default("/images/hero-riyadh.jpg"),
  ctaLabel: optionalI18nStringSchema.optional().default({ en: "Free Consultation", hi: "", ur: "" }),
  ctaHref: z.string().default("/book"),
  sections: z
    .object({
      blocks: z.array(landingBlockSchema).optional(),
      en: z.array(z.object({ heading: z.string(), body: z.string() })).optional().default([]),
      hi: z.array(z.object({ heading: z.string(), body: z.string() })).optional().default([]),
      ur: z.array(z.object({ heading: z.string(), body: z.string() })).optional().default([]),
    })
    .default({ blocks: [], en: [], hi: [], ur: [] }),
});

export const postInputSchema = z.object({
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  category: z.string().min(2).default("Company Setup"),
  coverImage: z.string().default(""),
  isPublished: z.boolean().default(true),
  title: i18nStringSchema,
  excerpt: i18nStringSchema,
  content: i18nStringSchema,
});

export const faqInputSchema = z.object({
  category: z.string().min(1).default("General"),
  sortOrder: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
  question: i18nStringSchema,
  answer: i18nStringSchema,
});

export const testimonialInputSchema = z.object({
  clientName: z.string().min(2),
  companyOrCountry: z.string().default(""),
  rating: z.number().int().min(1).max(5).default(5),
  isFeatured: z.boolean().default(true),
  isPublished: z.boolean().default(true),
  quote: i18nStringSchema,
});

export const successStoryInputSchema = z.object({
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  clientName: z.string().min(2),
  companyName: z.string().default(""),
  sector: z.string().default("Business Setup"),
  location: z.string().default("Riyadh, KSA"),
  coverImage: z.string().default(""),
  timeline: z.string().default(""),
  sortOrder: z.number().int().min(0).default(0),
  isFeatured: z.boolean().default(true),
  isPublished: z.boolean().default(true),
  title: i18nStringSchema,
  challenge: optionalI18nStringSchema.optional().default({ en: "", bn: "", ar: "", hi: "", ur: "" }),
  solution: optionalI18nStringSchema.optional().default({ en: "", bn: "", ar: "", hi: "", ur: "" }),
  outcome: optionalI18nStringSchema.optional().default({ en: "", bn: "", ar: "", hi: "", ur: "" }),
  metrics: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
      })
    )
    .default([]),
});

export const teamMemberInputSchema = z.object({
  name: z.string().min(2),
  department: z.string().min(2).default("Leadership"),
  photoUrl: z.string().default(""),
  email: z.string().default(""),
  phone: z.string().default(""),
  linkedinUrl: z.string().default(""),
  sortOrder: z.number().int().min(0).default(0),
  isFeatured: z.boolean().default(true),
  isPublished: z.boolean().default(true),
  role: i18nStringSchema,
  bio: optionalI18nStringSchema.optional().default({ en: "", bn: "", ar: "", hi: "", ur: "" }),
});

export const leadInputSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(6, "Valid phone/WhatsApp number is required"),
  email: z.string().email().optional().or(z.literal("")),
  nationality: z.string().optional().default(""),
  service: z.string().optional().default(""),
  message: z.string().optional().default(""),
  sourcePage: z.string().optional().default("/"),
  utmParams: z.record(z.string(), z.string()).optional().default({}),
});

export const leadUpdateSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "IN_PROGRESS", "QUALIFIED", "CLOSED"]),
  notes: z.string().optional().default(""),
  assignedTo: z.string().optional(),
});

export const appointmentInputSchema = z.object({
  clientName: z.string().min(2, "Name is required"),
  phone: z.string().min(6, "Phone / WhatsApp is required"),
  email: z.string().email().optional().or(z.literal("")),
  nationality: z.string().optional().default(""),
  service: z.string().min(2, "Please select a service"),
  preferredDate: z.string().min(8, "Please select a preferred date"),
  preferredSlot: z.string().min(2, "Please select a time slot"),
  timezone: z.string().default("Asia/Riyadh (AST, UTC+3)"),
  meetingType: z.string().default("WhatsApp Video / Call"),
  notes: z.string().optional().default(""),
});

export const appointmentUpdateSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]),
  notes: z.string().optional().default(""),
  assignedTo: z.string().optional(),
});
