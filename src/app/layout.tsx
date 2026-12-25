import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Noto_Sans_Bengali,
  Noto_Sans_Devanagari,
  Noto_Sans_Arabic,
} from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import { SiteDataProvider } from "@/lib/site-data";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LiveChatWidget } from "@/components/LiveChatWidget";
import { MarketingScripts } from "@/components/MarketingScripts";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const notoBengali = Noto_Sans_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Business Support and Security | Company Formation in Saudi Arabia",
  description:
    "Your trusted partner for company formation in Saudi Arabia. Parent Company & MISA, Name Clearance, CR, VAT/ZATCA, Qiwa, Muqeem, GOSI, Mudad & SPL — Al Futah, Riyadh.",
  icons: {
    icon: "/images/logo-mark.png",
    apple: "/images/logo-mark.png",
  },
  openGraph: {
    title: "Business Support and Security | Company Formation in Saudi Arabia",
    description:
      "End-to-end Saudi company formation: Parent Company & MISA, Name Clearance, CR, VAT, Qiwa, Muqeem, GOSI, Mudad & SPL.",
    images: ["/images/logo.png"],
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Business Support and Security",
  url: siteUrl,
  telephone: "+966567212193",
  email: "businesssupportsecu@gmail.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "JPQ4+R83 Al Futah",
    addressLocality: "Riyadh",
    addressCountry: "SA",
  },
  areaServed: "Saudi Arabia",
  sameAs: [
    "https://www.facebook.com/BusinessSupportsecu",
    "https://www.instagram.com/businesssupportsecu",
    "https://www.tiktok.com/@businesssupportsecu",
    "https://www.youtube.com/@BusinessSupportandSecurity",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${plusJakarta.variable} ${notoBengali.variable} ${notoDevanagari.variable} ${notoArabic.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#0D1B36]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SiteDataProvider>
          <LanguageProvider>
            <MarketingScripts />
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <LiveChatWidget />
          </LanguageProvider>
        </SiteDataProvider>
      </body>
    </html>
  );
}
