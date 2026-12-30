"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type {
  AllSiteSettings,
  DbFaq,
  DbPage,
  DbPost,
  DbService,
  DbSuccessStory,
  DbTeamMember,
  DbTestimonial,
} from "./cms";

export interface PublicBootstrapData {
  services: DbService[];
  posts: DbPost[];
  faqs: DbFaq[];
  testimonials: DbTestimonial[];
  pages: DbPage[];
  successStories?: DbSuccessStory[];
  teamMembers?: DbTeamMember[];
  settings: AllSiteSettings;
}

const DEFAULT_SETTINGS: AllSiteSettings = {
  contact: {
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
    logoUrl: "/images/logo-mark.png",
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
  },
  marketing: {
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
      "Welcome to Business Support & Security (Riyadh). Ask us about MISA, CR, VAT, Qiwa, or book a consultation!",
  },
};

const SiteDataContext = createContext<PublicBootstrapData>({
  services: [],
  posts: [],
  faqs: [],
  testimonials: [],
  pages: [],
  successStories: [],
  teamMembers: [],
  settings: DEFAULT_SETTINGS,
});

export function SiteDataProvider({
  initialData,
  children,
}: {
  initialData?: PublicBootstrapData;
  children: React.ReactNode;
}) {
  const [data, setData] = useState<PublicBootstrapData>(
    initialData ?? {
      services: [],
      posts: [],
      faqs: [],
      testimonials: [],
      pages: [],
      successStories: [],
      teamMembers: [],
      settings: DEFAULT_SETTINGS,
    }
  );

  useEffect(() => {
    let active = true;
    const fetchBootstrap = () => {
      fetch("/api/v1/public/bootstrap", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (active && json && json.settings) {
            setData(json as PublicBootstrapData);
          }
        })
        .catch(() => {
          // Keep initial SSR data on network error
        });
    };

    fetchBootstrap();
    window.addEventListener("bs-site-data-refresh", fetchBootstrap);
    return () => {
      active = false;
      window.removeEventListener("bs-site-data-refresh", fetchBootstrap);
    };
  }, []);

  return (
    <SiteDataContext.Provider value={data}>{children}</SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
