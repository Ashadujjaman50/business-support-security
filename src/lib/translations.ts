export type Lang = "en" | "bn" | "ar" | "hi" | "ur";

export const COMPANY = {
  name: "Business Support and Security",
  shortName: "BS Security",
  phoneDisplay: "+966 56 721 2193",
  phoneHref: "tel:+966567212193",
  whatsappDisplay: "+966 55 036 6874",
  whatsappNumber: "966550366874",
  whatsappHref: "https://wa.me/966550366874",
  email: "businesssupportsecu@gmail.com",
  address: "JPQ4+R83 Al Futah, Riyadh, Saudi Arabia",
  city: "Riyadh, Saudi Arabia",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=JPQ4%2BR83+Al+Futah,+Riyadh,+Saudi+Arabia",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=JPQ4%2BR83%20Al%20Futah,%20Riyadh,%20Saudi%20Arabia&t=&z=15&ie=UTF8&iwloc=&output=embed",
  socials: {
    facebook: "https://www.facebook.com/BusinessSupportsecu",
    instagram: "https://www.instagram.com/businesssupportsecu",
    tiktok: "https://www.tiktok.com/@businesssupportsecu",
    youtube: "https://www.youtube.com/@BusinessSupportandSecurity",
  },
};

export interface ServiceItem {
  id: string;
  number: string;
  category: "setup" | "tax" | "compliance";
  title: string;
  shortDesc: string;
  bullets: string[];
  authorities: string[];
  timeline: string;
}

export interface StepItem {
  number: string;
  title: string;
  desc: string;
  deliverable: string;
}

export interface ComparisonRow {
  label: string;
  alone: string;
  withUs: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface TranslationContent {
  dir: "ltr" | "rtl";
  langLabel: string;
  topbar: {
    location: string;
    hours: string;
    deskActive: string;
  };
  nav: {
    home: string;
    services: string;
    process: string;
    about: string;
    contact: string;
    cta: string;
  };
  hero: {
    badge: string;
    titleStart: string;
    titleHighlight: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trust1: string;
    trust2: string;
    journeyTitle: string;
    journeyStatus: string;
    journeySteps: { label: string; sub: string; done?: boolean }[];
    issuedTitle: string;
    issuedSub: string;
    transparentBadge: string;
  };
  authorities: {
    label: string;
    items: string[];
  };
  metrics: {
    items: { value: string; label: string }[];
  };
  servicesSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    viewAll: string;
    explore: string;
    inquireWhatsapp: string;
    filterAll: string;
    filterSetup: string;
    filterTax: string;
    filterCompliance: string;
    timelineLabel: string;
    items: ServiceItem[];
  };
  aboutSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    imageBadgeTitle: string;
    imageBadgeSub: string;
    points: string[];
    ctaPrimary: string;
    ctaSecondary: string;
  };
  comparison: {
    eyebrow: string;
    title: string;
    subtitle: string;
    colFeature: string;
    colAlone: string;
    colWithUs: string;
    rows: ComparisonRow[];
  };
  processSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    deliverableLabel: string;
    steps: StepItem[];
    pitfallsTitle: string;
    pitfallsSubtitle: string;
    pitfalls: { title: string; desc: string }[];
  };
  audience: {
    eyebrow: string;
    title: string;
    cards: { title: string; desc: string }[];
  };
  quoteSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    callLabel: string;
    whatsappLabel: string;
    emailLabel: string;
    officeLabel: string;
    hoursLabel: string;
    hoursValue: string;
    formTitle: string;
    fields: {
      name: string;
      phone: string;
      email: string;
      nationality: string;
      service: string;
      message: string;
      namePlaceholder: string;
      phonePlaceholder: string;
      emailPlaceholder: string;
      nationalityPlaceholder: string;
      messagePlaceholder: string;
    };
    submitBtn: string;
    whatsappSubmitNote: string;
    successTitle: string;
    successDesc: string;
    openWhatsappBtn: string;
    resetBtn: string;
  };
  aboutPage: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    missionTitle: string;
    missionDesc: string;
    valuesTitle: string;
    values: { title: string; desc: string }[];
    multilingualTitle: string;
    multilingualDesc: string;
  };
  contactPage: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    faqTitle: string;
    faqs: FaqItem[];
  };
  footer: {
    bio: string;
    quickLinks: string;
    coreServices: string;
    advisoryDesk: string;
    advisoryTitle: string;
    advisoryDesc: string;
    requestConsult: string;
    chatWhatsapp: string;
    rights: string;
  };
}

export const translations: Record<Lang, TranslationContent> = {
  en: {
    dir: "ltr",
    langLabel: "EN",
    topbar: {
      location: "Al Futah, Riyadh, Saudi Arabia",
      hours: "Always Open · Riyadh Advisory Desk",
      deskActive: "KSA Licensing Desk Active",
    },
    nav: {
      home: "Home",
      services: "Services",
      process: "Process",
      about: "About Us",
      contact: "Contact",
      cta: "Get Free Quote",
    },
    hero: {
      badge: "RIYADH, SAUDI ARABIA · COMPANY FORMATION & COMPLIANCE",
      titleStart: "Start Your Business in ",
      titleHighlight: "Saudi Arabia",
      subtitle:
        "Your trusted partner for end-to-end company formation in Saudi Arabia. From Parent Company & MISA to Name Clearance, CR, VAT, Qiwa, Muqeem, GOSI, Mudad & SPL — all procedures, handled with us.",
      primaryCta: "Get a Free Quote",
      secondaryCta: "Explore Services",
      trust1: "100% Foreign Ownership Setup",
      trust2: "Direct Riyadh Office Support",
      journeyTitle: "Your KSA Setup Journey",
      journeyStatus: "On track",
      journeySteps: [
        { label: "Free Consultation & Structure", sub: "Activity & parent company check", done: true },
        { label: "MISA Investor License", sub: "Ministry of Investment approval", done: true },
        { label: "Name Clearance & CR", sub: "Ministry of Commerce issuance", done: true },
        { label: "VAT, Qiwa, Muqeem & GOSI", sub: "Full government portal setup", done: false },
        { label: "Mudad, SPL & Ready to Operate", sub: "Compliant launch in Riyadh", done: false },
      ],
      issuedTitle: "Company Registered",
      issuedSub: "MISA + CR Issued · Riyadh",
      transparentBadge: "Clear steps · No hidden surprises",
    },
    authorities: {
      label: "We handle your registrations across key Saudi government portals",
      items: ["MISA", "Ministry of Commerce", "ZATCA (VAT)", "Qiwa", "Muqeem", "GOSI", "Mudad", "SPL", "Balady"],
    },
    metrics: {
      items: [
        { value: "100%", label: "Foreign Ownership Eligibility" },
        { value: "10+", label: "Government Portals Handled" },
        { value: "5 Steps", label: "Structured Setup Roadmap" },
        { value: "24/7", label: "Direct WhatsApp Advisory" },
      ],
    },
    servicesSection: {
      eyebrow: "OUR SERVICES",
      title: "All Saudi Business Procedures, Under One Roof",
      subtitle:
        "From initial parent company documentation to active payroll and tax compliance, our Riyadh team manages every filing accurately.",
      viewAll: "View All Services",
      explore: "Explore service",
      inquireWhatsapp: "Inquire on WhatsApp",
      filterAll: "All Services",
      filterSetup: "Company Setup",
      filterTax: "Tax & VAT",
      filterCompliance: "Labor & Portals",
      timelineLabel: "Typical handling",
      items: [
        {
          id: "misa-parent",
          number: "01",
          category: "setup",
          title: "Parent Company & MISA License",
          shortDesc:
            "Complete foreign investor licensing with the Ministry of Investment (MISA), including parent company attestation and eligibility review.",
          bullets: [
            "Parent company document verification & attestation guidance",
            "MISA Investor License application & activity mapping",
            "100% foreign ownership structuring & renewals",
          ],
          authorities: ["MISA", "Ministry of Investment"],
          timeline: "3–7 Business Days",
        },
        {
          id: "name-cr",
          number: "02",
          category: "setup",
          title: "Name Clearance & Commercial Registration (CR)",
          shortDesc:
            "Trade name reservation, Articles of Association (AoA), and official Commercial Registration (CR) issuance with the Ministry of Commerce.",
          bullets: [
            "Compliant trade name reservation & approval",
            "Commercial Registration (CR) & business activity setup",
            "Chamber of Commerce activation & CR amendments",
          ],
          authorities: ["Ministry of Commerce", "Chamber of Commerce"],
          timeline: "2–5 Business Days",
        },
        {
          id: "vat-zatca",
          number: "03",
          category: "tax",
          title: "VAT & ZATCA Tax Compliance",
          shortDesc:
            "End-to-end ZATCA registration, VAT certificate issuance, and ongoing Zakat and tax filing guidance to keep your entity penalty-free.",
          bullets: [
            "ZATCA taxpayer profile & VAT registration",
            "Zakat & VAT return filing readiness",
            "Phase-2 e-invoicing compliance guidance",
          ],
          authorities: ["ZATCA"],
          timeline: "1–3 Business Days",
        },
        {
          id: "qiwa-muqeem",
          number: "04",
          category: "compliance",
          title: "Qiwa & Muqeem Portal Setup",
          shortDesc:
            "Official labor and residency portal registration so you can legally hire staff, issue contracts, and manage investor/employee visas.",
          bullets: [
            "Qiwa establishment registration & digital contracts",
            "Muqeem account activation for Iqama & visa services",
            "Nitaqat / Saudization compliance monitoring",
          ],
          authorities: ["Qiwa", "Muqeem"],
          timeline: "2–4 Business Days",
        },
        {
          id: "gosi-mudad",
          number: "05",
          category: "compliance",
          title: "GOSI & Mudad Payroll (WPS)",
          shortDesc:
            "Social insurance registration and Wage Protection System (Mudad) configuration for smooth, compliant monthly payroll.",
          bullets: [
            "GOSI company & employee registration",
            "Mudad WPS payroll setup & bank linkage",
            "Monthly compliance & contribution tracking",
          ],
          authorities: ["GOSI", "Mudad"],
          timeline: "1–3 Business Days",
        },
        {
          id: "spl-pro",
          number: "06",
          category: "setup",
          title: "SPL National Address, Balady License & PRO",
          shortDesc:
            "Official Saudi Post (SPL) National Address registration, Balady municipal licensing, and hands-on PRO support in Riyadh.",
          bullets: [
            "Saudi Post (SPL) business National Address certificate",
            "Balady license & commercial office compliance",
            "Dedicated Riyadh PRO follow-up & document handovers",
          ],
          authorities: ["SPL", "Balady"],
          timeline: "1–3 Business Days",
        },
      ],
    },
    aboutSection: {
      eyebrow: "WHY BUSINESS SUPPORT & SECURITY",
      title: "One Accountable Team in Riyadh — From First Document to Active Operations",
      subtitle:
        "Setting up a company in Saudi Arabia involves multiple interconnected government portals. A single mistake in CR activities or licensing can delay your business for months. We protect your investment with verified procedures and honest guidance.",
      imageBadgeTitle: "All Procedures, With Us",
      imageBadgeSub: "Al Futah, Riyadh · Dedicated Setup Desk",
      points: [
        "Direct on-ground office in Al Futah, Riyadh — real people, real handovers",
        "Clear step-by-step guidance in English, Hindi, and Urdu",
        "Strict protection against licensing errors, wrong CR activities, and compliance penalties",
        "Single point of contact from MISA & CR to VAT, Qiwa, Muqeem, GOSI, Mudad & SPL",
      ],
      ctaPrimary: "About Our Team",
      ctaSecondary: "See Setup Process",
    },
    comparison: {
      eyebrow: "CLEAR COMPARISON",
      title: "Doing It Alone vs. With Business Support & Security",
      subtitle: "Avoid rejected applications, wrong CR activities, and costly compliance delays.",
      colFeature: "Key Area",
      colAlone: "Doing It Alone",
      colWithUs: "With Business Support & Security",
      rows: [
        {
          label: "Government Portals",
          alone: "Navigating 8+ portals (MISA, MC, ZATCA, Qiwa, GOSI, Mudad, SPL) separately",
          withUs: "All portals registered and linked in the right sequence by one team",
        },
        {
          label: "CR Activities & Licensing",
          alone: "High risk of picking wrong activity codes or missing parent company attestations",
          withUs: "Pre-verified business activities aligned with MISA & Ministry of Commerce",
        },
        {
          label: "Compliance & Penalties",
          alone: "Missed ZATCA, GOSI, or Mudad deadlines leading to fines or account blocks",
          withUs: "Complete post-CR compliance setup so your company launches cleanly",
        },
        {
          label: "Timeline & Follow-up",
          alone: "Weeks lost on repeated rejections and unclear Arabic portal notices",
          withUs: "Structured 5-step execution with live WhatsApp updates at every milestone",
        },
        {
          label: "Communication & Clarity",
          alone: "Language barriers and confusing agency promises",
          withUs: "Transparent scope and support in English, Hindi, and Urdu",
        },
      ],
    },
    processSection: {
      eyebrow: "HOW IT WORKS",
      title: "Your 5-Step Saudi Company Formation Roadmap",
      subtitle: "A predictable, transparent workflow designed to take you from idea to fully compliant Saudi operations.",
      deliverableLabel: "Deliverable",
      steps: [
        {
          number: "01",
          title: "Free Consultation & Structure",
          desc: "We review your business model, parent company status, nationality requirements, and exact Saudi CR activities.",
          deliverable: "Custom Setup Plan & Checklist",
        },
        {
          number: "02",
          title: "Parent Company & Documentation",
          desc: "We guide you through required corporate documents, attestations, and Arabic translations so nothing gets rejected.",
          deliverable: "Verified Application Dossier",
        },
        {
          number: "03",
          title: "MISA License & Name Clearance",
          desc: "We submit your Ministry of Investment (MISA) application and reserve your approved trade name.",
          deliverable: "MISA Investor License & Trade Name",
        },
        {
          number: "04",
          title: "CR & Chamber of Commerce",
          desc: "We issue your Commercial Registration (CR), Articles of Association, and Chamber of Commerce membership.",
          deliverable: "Official Saudi CR & Chamber Account",
        },
        {
          number: "05",
          title: "VAT, Qiwa, Muqeem, GOSI, Mudad & SPL",
          desc: "We activate all mandatory government, tax, labor, payroll, and National Address portals so you can operate immediately.",
          deliverable: "Fully Operational KSA Company",
        },
      ],
      pitfallsTitle: "3 Costly Mistakes We Help Founders Avoid",
      pitfallsSubtitle: "Based on real cases we resolve at our Riyadh advisory desk.",
      pitfalls: [
        {
          title: "Choosing Wrong CR Activities",
          desc: "Selecting mismatched ISIC activity codes can block bank accounts, Balady permits, or future visa quotas. We map your exact activities upfront.",
        },
        {
          title: "Unverified Middlemen & Fake Promises",
          desc: "Many investors lose money to unofficial agents promising shortcuts. Every license we process is 100% verifiable directly on official Saudi portals.",
        },
        {
          title: "Ignoring Post-CR Portal Registrations",
          desc: "Getting a CR is only half the job. Missing ZATCA, GOSI, Mudad, or SPL activation triggers automatic fines — we complete every portal for you.",
        },
      ],
    },
    audience: {
      eyebrow: "WHO WE HELP",
      title: "Built for Ambitious Entrepreneurs Entering Saudi Arabia",
      cards: [
        {
          title: "Foreign Investors & Parent Companies",
          desc: "Establish a 100% foreign-owned LLC or branch in Saudi Arabia with MISA licensing and full legal compliance.",
        },
        {
          title: "Expat & South Asian Founders",
          desc: "Clear, scam-free guidance in English, Hindi, and Urdu for entrepreneurs launching trading, contracting, tech, or service businesses in KSA.",
        },
        {
          title: "Growing KSA Companies",
          desc: "Already have a CR? We handle VAT/ZATCA, Qiwa, Muqeem, GOSI, Mudad payroll, CR amendments, and renewals smoothly.",
        },
      ],
    },
    quoteSection: {
      eyebrow: "LET'S GET STARTED",
      title: "Request Your Free Saudi Setup Consultation",
      subtitle:
        "Share your business goals and our Riyadh advisors will reply with exact requirements, timeline, and transparent costs.",
      callLabel: "Call Direct",
      whatsappLabel: "WhatsApp Advisory",
      emailLabel: "Email Us",
      officeLabel: "Riyadh Office",
      hoursLabel: "Availability",
      hoursValue: "Always Open · Fast WhatsApp Response",
      formTitle: "Get My Free Quote",
      fields: {
        name: "Full Name",
        phone: "Phone / WhatsApp Number",
        email: "Email Address",
        nationality: "Nationality / Country",
        service: "Primary Service Needed",
        message: "Tell us about your business plan",
        namePlaceholder: "e.g., Muhammad Tariq",
        phonePlaceholder: "+966 5X XXX XXXX",
        emailPlaceholder: "you@company.com",
        nationalityPlaceholder: "e.g., Pakistan, India, Bangladesh, UK",
        messagePlaceholder: "Share your planned business activity, whether you have a parent company, and your target timeline...",
      },
      submitBtn: "Request Free Quote",
      whatsappSubmitNote: "Instant confirmation + direct WhatsApp option",
      successTitle: "Consultation Request Ready!",
      successDesc: "Thank you. Our Riyadh advisory desk has prepared your inquiry. Click below to send it directly on WhatsApp for an immediate reply.",
      openWhatsappBtn: "Send Directly on WhatsApp",
      resetBtn: "Submit another request",
    },
    aboutPage: {
      heroEyebrow: "ABOUT BUSINESS SUPPORT & SECURITY",
      heroTitle: "Your Trusted Partner for Business Success in Saudi Arabia",
      heroSubtitle:
        "Based in Al Futah, Riyadh, Business Support and Security helps international and resident entrepreneurs establish, register, and protect their companies across every Saudi government authority.",
      missionTitle: "Built on Trust, Accuracy & Security",
      missionDesc:
        "We saw too many hardworking entrepreneurs struggle with unclear regulations, language barriers, and unreliable middlemen when trying to start a business in Saudi Arabia. Business Support and Security was founded to provide one dependable, transparent Riyadh desk where every single procedure — from Parent Company & MISA to CR, VAT, Qiwa, Muqeem, GOSI, Mudad, and SPL — is handled properly.",
      valuesTitle: "What Guides Our Work",
      values: [
        {
          title: "100% Official Compliance",
          desc: "Every license, registration, and portal account is processed through official Saudi government channels with full transparency.",
        },
        {
          title: "Protective Advisory",
          desc: "We proactively warn clients about common setup mistakes, wrong CR activities, and compliance fines before they happen.",
        },
        {
          title: "End-to-End Ownership",
          desc: "No hand-offs between disconnected agencies. One accountable team sees your setup through from first call to active operations.",
        },
        {
          title: "Accessible Communication",
          desc: "Direct WhatsApp access and clear explanations in English, Hindi, and Urdu so you always understand every step.",
        },
      ],
      multilingualTitle: "Multilingual Support for Global Founders",
      multilingualDesc:
        "Whether you prefer communicating in English, Hindi, or Urdu, our Riyadh consultants explain every legal requirement, fee, and government portal clearly — no jargon, no guesswork.",
    },
    contactPage: {
      heroEyebrow: "CONTACT OUR RIYADH DESK",
      heroTitle: "Start Your Saudi Business Conversation Today",
      heroSubtitle:
        "Reach us directly on WhatsApp, call our Riyadh office, or send your project details using the form below.",
      faqTitle: "Frequently Asked Questions",
      faqs: [
        {
          q: "Can a foreign investor own 100% of a company in Saudi Arabia?",
          a: "Yes. Under Saudi Arabia's Ministry of Investment (MISA) regulations, foreign investors can own 100% of their Saudi company across most commercial, service, industrial, and technology activities.",
        },
        {
          q: "Do I need a parent company to get a MISA Investor License?",
          a: "For standard commercial and service MISA licenses, an active foreign parent company (typically 1+ year old with audited financials) is usually required. During our free consultation, we verify your eligibility and best legal structure.",
        },
        {
          q: "What portals do you set up after the Commercial Registration (CR)?",
          a: "We handle the full post-CR suite: Chamber of Commerce, ZATCA (VAT & Zakat), Qiwa, Muqeem, GOSI, Mudad (WPS payroll), and Saudi Post (SPL) National Address.",
        },
        {
          q: "How quickly can I start the process?",
          a: "You can start immediately via WhatsApp (+966 55 036 6874) or by visiting our desk in Al Futah, Riyadh. We review your documents the same day.",
        },
      ],
    },
    footer: {
      bio: "Your trusted partner for company formation and compliance in Saudi Arabia. From Parent Company & MISA to Name Clearance, CR, VAT, Qiwa, Muqeem, GOSI, Mudad & SPL — all procedures, with us.",
      quickLinks: "Quick Links",
      coreServices: "Core Services",
      advisoryDesk: "RIYADH ADVISORY DESK ACTIVE",
      advisoryTitle: "Start Your Saudi Business",
      advisoryDesc: "Get exact requirements, timeline, and a transparent quote from our Riyadh team.",
      requestConsult: "Request Consultation",
      chatWhatsapp: "Chat on WhatsApp",
      rights: "Business Support and Security. All rights reserved.",
    },
  },

  hi: {
    dir: "ltr",
    langLabel: "हिन्दी",
    topbar: {
      location: "अल फुताह, रियाद, सऊदी अरब",
      hours: "हमेशा उपलब्ध · रियाद एडवाइजरी डेस्क",
      deskActive: "सऊदी लाइसेंसिंग डेस्क सक्रिय",
    },
    nav: {
      home: "होम",
      services: "सेवाएं",
      process: "प्रक्रिया",
      about: "हमारे बारे में",
      contact: "संपर्क करें",
      cta: "फ्री कोट पाएं",
    },
    hero: {
      badge: "रियाद, सऊदी अरब · कंपनी फॉर्मेशन और कम्प्लायंस",
      titleStart: "सऊदी अरब में अपना ",
      titleHighlight: "बिज़नेस शुरू करें",
      subtitle:
        "सऊदी अरब में कंपनी बनाने के लिए आपका विश्वसनीय पार्टनर। Parent Company और MISA से लेकर Name Clearance, CR, VAT, Qiwa, Muqeem, GOSI, Mudad और SPL तक — हर प्रक्रिया हमारे साथ।",
      primaryCta: "फ्री कोट प्राप्त करें",
      secondaryCta: "सेवाएं देखें",
      trust1: "100% विदेशी स्वामित्व सेटअप",
      trust2: "रियाद ऑफिस से सीधा सहयोग",
      journeyTitle: "आपका सऊदी सेटअप सफ़र",
      journeyStatus: "प्रगति पर",
      journeySteps: [
        { label: "फ्री कंसल्टेशन और स्ट्रक्चर", sub: "बिज़नेस एक्टिविटी व पैरेंट कंपनी जांच", done: true },
        { label: "MISA इन्वेस्टर लाइसेंस", sub: "निवेश मंत्रालय से मंजूरी", done: true },
        { label: "Name Clearance और CR", sub: "वाणिज्य मंत्रालय से रजिस्ट्रेशन", done: true },
        { label: "VAT, Qiwa, Muqeem और GOSI", sub: "सभी सरकारी पोर्टल सेटअप", done: false },
        { label: "Mudad, SPL और बिज़नेस लॉन्च", sub: "रियाद में पूर्ण कम्प्लायंट शुरुआत", done: false },
      ],
      issuedTitle: "कंपनी रजिस्टर्ड",
      issuedSub: "MISA + CR जारी · रियाद",
      transparentBadge: "स्पष्ट प्रक्रिया · कोई छिपा शुल्क नहीं",
    },
    authorities: {
      label: "हम सऊदी अरब के सभी प्रमुख सरकारी पोर्टल्स पर आपका रजिस्ट्रेशन संभालते हैं",
      items: ["MISA", "Ministry of Commerce", "ZATCA (VAT)", "Qiwa", "Muqeem", "GOSI", "Mudad", "SPL", "Balady"],
    },
    metrics: {
      items: [
        { value: "100%", label: "विदेशी स्वामित्व पात्रता" },
        { value: "10+", label: "सरकारी पोर्टल्स का प्रबंधन" },
        { value: "5 चरण", label: "व्यवस्थित सेटअप रोडमैप" },
        { value: "24/7", label: "सीधा WhatsApp मार्गदर्शन" },
      ],
    },
    servicesSection: {
      eyebrow: "हमारी सेवाएं",
      title: "सऊदी बिज़नेस की सभी प्रक्रियाएं, एक ही छत के नीचे",
      subtitle:
        "पैरेंट कंपनी के दस्तावेजों से लेकर टैक्स, लेबर और पेरोल कम्प्लायंस तक — हमारी रियाद टीम हर फाइलिंग सटीकता से पूरा करती है।",
      viewAll: "सभी सेवाएं देखें",
      explore: "विस्तार से देखें",
      inquireWhatsapp: "WhatsApp पर पूछें",
      filterAll: "सभी सेवाएं",
      filterSetup: "कंपनी सेटअप",
      filterTax: "टैक्स और VAT",
      filterCompliance: "लेबर और पोर्टल्स",
      timelineLabel: "अनुमानित समय",
      items: [
        {
          id: "misa-parent",
          number: "01",
          category: "setup",
          title: "Parent Company और MISA लाइसेंस",
          shortDesc:
            "निवेश मंत्रालय (MISA) से विदेशी निवेशक लाइसेंस, पैरेंट कंपनी अटेस्टेशन और पात्रता जांच का पूरा समाधान।",
          bullets: [
            "पैरेंट कंपनी दस्तावेज़ सत्यापन व अटेस्टेशन मार्गदर्शन",
            "MISA इन्वेस्टर लाइसेंस आवेदन और एक्टिविटी मैपिंग",
            "100% विदेशी स्वामित्व संरचना व नवीनीकरण",
          ],
          authorities: ["MISA", "Ministry of Investment"],
          timeline: "3–7 कार्यदिवस",
        },
        {
          id: "name-cr",
          number: "02",
          category: "setup",
          title: "Name Clearance और Commercial Registration (CR)",
          shortDesc:
            "ट्रेड नेम रिज़र्वेशन, Articles of Association (AoA) और वाणिज्य मंत्रालय से आधिकारिक CR जारी कराना।",
          bullets: [
            "नियमानुसार ट्रेड नेम रिज़र्वेशन व स्वीकृति",
            "Commercial Registration (CR) और बिज़नेस एक्टिविटी सेटअप",
            "चैंबर ऑफ कॉमर्स एक्टिवेशन और CR संशोधन",
          ],
          authorities: ["Ministry of Commerce", "Chamber of Commerce"],
          timeline: "2–5 कार्यदिवस",
        },
        {
          id: "vat-zatca",
          number: "03",
          category: "tax",
          title: "VAT और ZATCA टैक्स कम्प्लायंस",
          shortDesc:
            "ZATCA रजिस्ट्रेशन, VAT सर्टिफिकेट और समय पर ज़कात व टैक्स फाइलिंग मार्गदर्शन ताकि कोई जुर्माना न लगे।",
          bullets: [
            "ZATCA टैक्सपेयर प्रोफाइल और VAT रजिस्ट्रेशन",
            "ज़कात और VAT रिटर्न फाइलिंग तैयारी",
            "फेज़-2 ई-इनवॉइसिंग कम्प्लायंस सहायता",
          ],
          authorities: ["ZATCA"],
          timeline: "1–3 कार्यदिवस",
        },
        {
          id: "qiwa-muqeem",
          number: "04",
          category: "compliance",
          title: "Qiwa और Muqeem पोर्टल सेटअप",
          shortDesc:
            "कर्मचारियों की भर्ती, डिजिटल कॉन्ट्रैक्ट और इकामा/वीज़ा प्रबंधन के लिए आधिकारिक लेबर पोर्टल सेटअप।",
          bullets: [
            "Qiwa कंपनी रजिस्ट्रेशन और डिजिटल एम्प्लॉयमेंट कॉन्ट्रैक्ट",
            "इकामा और वीज़ा सेवाओं के लिए Muqeem एक्टिवेशन",
            "निताक़ात / सऊदीकरण कम्प्लायंस मॉनिटरिंग",
          ],
          authorities: ["Qiwa", "Muqeem"],
          timeline: "2–4 कार्यदिवस",
        },
        {
          id: "gosi-mudad",
          number: "05",
          category: "compliance",
          title: "GOSI और Mudad पेरोल (WPS)",
          shortDesc:
            "सुचारू और नियमबद्ध मासिक वेतन भुगतान के लिए GOSI सोशल इंश्योरेंस और Mudad WPS सेटअप।",
          bullets: [
            "GOSI कंपनी और कर्मचारी रजिस्ट्रेशन",
            "Mudad WPS पेरोल सेटअप और बैंक लिंकेज",
            "मासिक कम्प्लायंस व योगदान ट्रैकिंग",
          ],
          authorities: ["GOSI", "Mudad"],
          timeline: "1–3 कार्यदिवस",
        },
        {
          id: "spl-pro",
          number: "06",
          category: "setup",
          title: "SPL नेशनल एड्रेस, Balady लाइसेंस और PRO",
          shortDesc:
            "आधिकारिक Saudi Post (SPL) नेशनल एड्रेस, Balady म्युनिसिपल लाइसेंस और रियाद में प्रत्यक्ष PRO सहायता।",
          bullets: [
            "Saudi Post (SPL) बिज़नेस नेशनल एड्रेस सर्टिफिकेट",
            "Balady लाइसेंस और कमर्शियल ऑफिस कम्प्लायंस",
            "रियाद में समर्पित PRO फॉलो-अप व दस्तावेज़ हैंडओवर",
          ],
          authorities: ["SPL", "Balady"],
          timeline: "1–3 कार्यदिवस",
        },
      ],
    },
    aboutSection: {
      eyebrow: "हमें क्यों चुनें",
      title: "रियाद में एक जिम्मेदार टीम — पहले दस्तावेज़ से बिज़नेस शुरू होने तक",
      subtitle:
        "सऊदी अरब में कंपनी खोलने में कई सरकारी पोर्टल्स जुड़े होते हैं। CR एक्टिविटी या लाइसेंस में एक छोटी गलती महीनों की देरी करा सकती है। हम सही और प्रमाणित प्रक्रिया से आपके निवेश की सुरक्षा करते हैं।",
      imageBadgeTitle: "सभी प्रक्रियाएं, हमारे साथ",
      imageBadgeSub: "अल फुताह, रियाद · समर्पित सेटअप डेस्क",
      points: [
        "अल फुताह, रियाद में प्रत्यक्ष ऑफिस — असली टीम और सुरक्षित हैंडओवर",
        "English, हिन्दी और اردو में स्पष्ट चरण-दर-चरण मार्गदर्शन",
        "लाइसेंसिंग त्रुटियों, गलत CR एक्टिविटी और जुर्माने से पूरी सुरक्षा",
        "MISA व CR से लेकर VAT, Qiwa, Muqeem, GOSI, Mudad व SPL तक एक ही संपर्क बिंदु",
      ],
      ctaPrimary: "हमारी टीम के बारे में",
      ctaSecondary: "सेटअप प्रक्रिया देखें",
    },
    comparison: {
      eyebrow: "स्पष्ट तुलना",
      title: "अकेले करने बनाम Business Support & Security के साथ",
      subtitle: "आवेदन रिजेक्ट होने, गलत CR एक्टिविटी और महंगी देरी से बचें।",
      colFeature: "मुख्य क्षेत्र",
      colAlone: "अकेले करने पर",
      colWithUs: "Business Support & Security के साथ",
      rows: [
        {
          label: "सरकारी पोर्टल्स",
          alone: "8+ पोर्टल्स (MISA, MC, ZATCA, Qiwa, GOSI, Mudad, SPL) अलग-अलग संभालना",
          withUs: "एक ही टीम द्वारा सही क्रम में सभी पोर्टल्स का रजिस्ट्रेशन और लिंकेज",
        },
        {
          label: "CR एक्टिविटी व लाइसेंस",
          alone: "गलत एक्टिविटी कोड चुनने या दस्तावेज़ कमी से रिजेक्शन का बड़ा जोखिम",
          withUs: "MISA और वाणिज्य मंत्रालय के अनुरूप पहले से सत्यापित बिज़नेस एक्टिविटी",
        },
        {
          label: "कम्प्लायंस और जुर्माना",
          alone: "ZATCA, GOSI या Mudad की समयसीमा चूकने पर भारी जुर्माना या अकाउंट ब्लॉक",
          withUs: "CR के बाद सभी अनिवार्य पोर्टल्स का पूर्ण सेटअप",
        },
        {
          label: "समय और फॉलो-अप",
          alone: "बार-बार रिजेक्शन और अरबी नोटिस समझने में हफ्तों की बर्बादी",
          withUs: "5-चरणीय व्यवस्थित प्रक्रिया और WhatsApp पर हर अपडेट",
        },
        {
          label: "भाषा व पारदर्शिता",
          alone: "भाषा की बाधा और अस्पष्ट एजेंसी वादे",
          withUs: "English, हिन्दी और اردو में पारदर्शी सहायता",
        },
      ],
    },
    processSection: {
      eyebrow: "यह कैसे काम करता है",
      title: "सऊदी कंपनी फॉर्मेशन का 5-चरणीय रोडमैप",
      subtitle: "एक पारदर्शी और व्यवस्थित प्रक्रिया जो आपको विचार से सफल सऊदी कंपनी तक ले जाती है।",
      deliverableLabel: "परिणाम",
      steps: [
        {
          number: "01",
          title: "फ्री कंसल्टेशन और स्ट्रक्चर",
          desc: "हम आपके बिज़नेस मॉडल, पैरेंट कंपनी की स्थिति और सही सऊदी CR एक्टिविटी की जांच करते हैं।",
          deliverable: "कस्टम सेटअप प्लान व चेकलिस्ट",
        },
        {
          number: "02",
          title: "पैरेंट कंपनी व दस्तावेज़ तैयारी",
          desc: "हम आवश्यक कॉर्पोरेट दस्तावेजों, अटेस्टेशन और अरबी अनुवाद में आपका मार्गदर्शन करते हैं।",
          deliverable: "सत्यापित एप्लिकेशन फाइल",
        },
        {
          number: "03",
          title: "MISA लाइसेंस और Name Clearance",
          desc: "हम आपका MISA आवेदन जमा करते हैं और आपका स्वीकृत ट्रेड नेम रिज़र्व करते हैं।",
          deliverable: "MISA इन्वेस्टर लाइसेंस व ट्रेड नेम",
        },
        {
          number: "04",
          title: "CR और चैंबर ऑफ कॉमर्स",
          desc: "हम आपका Commercial Registration (CR), AoA और चैंबर ऑफ कॉमर्स सदस्यता जारी कराते हैं।",
          deliverable: "आधिकारिक सऊदी CR और चैंबर अकाउंट",
        },
        {
          number: "05",
          title: "VAT, Qiwa, Muqeem, GOSI, Mudad व SPL",
          desc: "हम सभी अनिवार्य टैक्स, लेबर, पेरोल और नेशनल एड्रेस पोर्टल्स सक्रिय करते हैं।",
          deliverable: "पूर्ण रूप से तैयार सऊदी कंपनी",
        },
      ],
      pitfallsTitle: "3 महंगी गलतियां जिनसे हम उद्यमियों को बचाते हैं",
      pitfallsSubtitle: "हमारे रियाद डेस्क पर हल किए गए वास्तविक अनुभवों पर आधारित।",
      pitfalls: [
        {
          title: "गलत CR एक्टिविटी चुनना",
          desc: "गलत ISIC एक्टिविटी कोड से बैंक अकाउंट, Balady परमिट या वीज़ा कोटा रुक सकता है। हम शुरुआत में ही सही कोड चुनते हैं।",
        },
        {
          title: "असत्यापित एजेंट और झूठे वादे",
          desc: "कई निवेशक शॉर्टकट का वादा करने वाले अनधिकृत एजेंटों से नुकसान उठाते हैं। हमारे सभी लाइसेंस सरकारी पोर्टल पर 100% सत्यापन योग्य हैं।",
        },
        {
          title: "CR के बाद पोर्टल सेटअप न करना",
          desc: "सिर्फ CR लेना पर्याप्त नहीं है। ZATCA, GOSI, Mudad या SPL सक्रिय न होने पर जुर्माना लगता है — हम सब पूरा करते हैं।",
        },
      ],
    },
    audience: {
      eyebrow: "हम किसकी मदद करते हैं",
      title: "सऊदी अरब में प्रवेश करने वाले महत्वाकांक्षी उद्यमियों के लिए",
      cards: [
        {
          title: "विदेशी निवेशक और पैरेंट कंपनियां",
          desc: "MISA लाइसेंसिंग और पूर्ण कानूनी कम्प्लायंस के साथ सऊदी अरब में 100% विदेशी स्वामित्व वाली कंपनी स्थापित करें।",
        },
        {
          title: "प्रवासी और दक्षिण एशियाई संस्थापक",
          desc: "ट्रेडिंग, कॉन्ट्रैक्टिंग, टेक या सर्विस बिज़नेस शुरू करने वालों के लिए English, हिन्दी और اردو में भरोसेमंद मार्गदर्शन।",
        },
        {
          title: "बढ़ती सऊदी कंपनियां",
          desc: "पहले से CR है? हम VAT/ZATCA, Qiwa, Muqeem, GOSI, Mudad पेरोल, CR संशोधन और नवीनीकरण संभालते हैं।",
        },
      ],
    },
    quoteSection: {
      eyebrow: "आइए शुरू करें",
      title: "अपना फ्री सऊदी सेटअप कंसल्टेशन बुक करें",
      subtitle:
        "अपनी बिज़नेस योजना साझा करें और हमारे रियाद सलाहकार आपको सटीक आवश्यकताएं, समय और पारदर्शी खर्च बताएंगे।",
      callLabel: "सीधा कॉल करें",
      whatsappLabel: "WhatsApp एडवाइजरी",
      emailLabel: "ईमेल करें",
      officeLabel: "रियाद ऑफिस",
      hoursLabel: "उपलब्धता",
      hoursValue: "हमेशा उपलब्ध · तेज़ WhatsApp उत्तर",
      formTitle: "फ्री कोट प्राप्त करें",
      fields: {
        name: "पूरा नाम",
        phone: "फोन / WhatsApp नंबर",
        email: "ईमेल पता",
        nationality: "राष्ट्रीयता / देश",
        service: "आवश्यक प्रमुख सेवा",
        message: "अपने बिज़नेस प्लान के बारे में बताएं",
        namePlaceholder: "जैसे: राहुल शर्मा / मुहम्मद तारिक",
        phonePlaceholder: "+966 5X XXX XXXX",
        emailPlaceholder: "you@company.com",
        nationalityPlaceholder: "जैसे: भारत, पाकिस्तान, बांग्लादेश",
        messagePlaceholder: "अपनी बिज़नेस एक्टिविटी, पैरेंट कंपनी की स्थिति और समयसीमा बताएं...",
      },
      submitBtn: "फ्री कोट का अनुरोध करें",
      whatsappSubmitNote: "तुरंत पुष्टि + सीधा WhatsApp विकल्प",
      successTitle: "आपका अनुरोध तैयार है!",
      successDesc: "धन्यवाद। तुरंत उत्तर के लिए नीचे क्लिक करके अपना संदेश सीधे हमारे WhatsApp पर भेजें।",
      openWhatsappBtn: "सीधे WhatsApp पर भेजें",
      resetBtn: "नया अनुरोध भेजें",
    },
    aboutPage: {
      heroEyebrow: "BUSINESS SUPPORT & SECURITY के बारे में",
      heroTitle: "सऊदी अरब में बिज़नेस सफलता के लिए आपका भरोसेमंद पार्टनर",
      heroSubtitle:
        "अल फुताह, रियाद में स्थित Business Support and Security अंतरराष्ट्रीय और प्रवासी उद्यमियों को सऊदी अरब की हर सरकारी प्रक्रिया में सुरक्षित और पारदर्शी सहायता देता है।",
      missionTitle: "विश्वास, सटीकता और सुरक्षा पर आधारित",
      missionDesc:
        "हमने देखा कि बहुत से मेहनती उद्यमी अस्पष्ट नियमों, भाषा की बाधा और अविश्वसनीय बिचौलियों के कारण परेशान होते हैं। Business Support and Security की स्थापना एक ऐसे भरोसेमंद रियाद डेस्क के रूप में हुई है जहाँ Parent Company और MISA से लेकर CR, VAT, Qiwa, Muqeem, GOSI, Mudad और SPL तक हर काम सही तरीके से पूरा होता है।",
      valuesTitle: "हमारे कार्य के सिद्धांत",
      values: [
        {
          title: "100% आधिकारिक कम्प्लायंस",
          desc: "हर लाइसेंस और रजिस्ट्रेशन पूरी पारदर्शिता के साथ आधिकारिक सऊदी सरकारी पोर्टल्स के माध्यम से किया जाता है।",
        },
        {
          title: "सुरक्षात्मक मार्गदर्शन",
          desc: "हम गलत CR एक्टिविटी, फ्रॉड और कम्प्लायंस जुर्माने से पहले ही आपको सतर्क और सुरक्षित रखते हैं।",
        },
        {
          title: "एंड-टू-एंड जिम्मेदारी",
          desc: "पहली कॉल से लेकर कंपनी के सक्रिय संचालन तक एक ही जिम्मेदार टीम आपके साथ रहती है।",
        },
        {
          title: "सरल और स्पष्ट संवाद",
          desc: "सीधा WhatsApp सपोर्ट और English, हिन्दी व اردو में स्पष्ट जानकारी।",
        },
      ],
      multilingualTitle: "वैश्विक उद्यमियों के लिए बहुभाषी सहायता",
      multilingualDesc:
        "चाहे आप English, हिन्दी या اردو में बात करना पसंद करें, हमारे रियाद सलाहकार हर कानूनी नियम और शुल्क को सरल भाषा में समझाते हैं।",
    },
    contactPage: {
      heroEyebrow: "हमारे रियाद डेस्क से संपर्क करें",
      heroTitle: "आज ही अपने सऊदी बिज़नेस की शुरुआत करें",
      heroSubtitle:
        "सीधे WhatsApp पर संदेश भेजें, हमारे रियाद ऑफिस में कॉल करें या नीचे फॉर्म भरें।",
      faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
      faqs: [
        {
          q: "क्या विदेशी निवेशक सऊदी अरब में 100% स्वामित्व वाली कंपनी बना सकते हैं?",
          a: "हाँ। सऊदी निवेश मंत्रालय (MISA) के नियमों के तहत अधिकांश कमर्शियल, सर्विस, इंडस्ट्रियल और टेक क्षेत्रों में 100% विदेशी स्वामित्व संभव है।",
        },
        {
          q: "क्या MISA इन्वेस्टर लाइसेंस के लिए पैरेंट कंपनी ज़रूरी है?",
          a: "सामान्य कमर्शियल व सर्विस MISA लाइसेंस के लिए सक्रिय विदेशी पैरेंट कंपनी (आमतौर पर 1+ वर्ष पुरानी) आवश्यक होती है। फ्री कंसल्टेशन में हम आपकी सही पात्रता जांचते हैं।",
        },
        {
          q: "CR मिलने के बाद आप कौन-से पोर्टल्स सेटअप करते हैं?",
          a: "हम चैंबर ऑफ कॉमर्स, ZATCA (VAT व ज़कात), Qiwa, Muqeem, GOSI, Mudad (WPS पेरोल) और Saudi Post (SPL) नेशनल एड्रेस सब कुछ सेटअप करते हैं।",
        },
        {
          q: "मैं प्रक्रिया कितनी जल्दी शुरू कर सकता हूँ?",
          a: "आप अभी WhatsApp (+966 55 036 6874) पर संपर्क करके या हमारे अल फुताह, रियाद ऑफिस आकर उसी दिन शुरुआत कर सकते हैं।",
        },
      ],
    },
    footer: {
      bio: "सऊदी अरब में कंपनी फॉर्मेशन और कम्प्लायंस के लिए आपका भरोसेमंद पार्टनर। Parent Company व MISA से लेकर Name Clearance, CR, VAT, Qiwa, Muqeem, GOSI, Mudad और SPL तक — हर प्रक्रिया हमारे साथ।",
      quickLinks: "त्वरित लिंक",
      coreServices: "प्रमुख सेवाएं",
      advisoryDesk: "रियाद एडवाइजरी डेस्क सक्रिय",
      advisoryTitle: "अपना सऊदी बिज़नेस शुरू करें",
      advisoryDesc: "हमारी रियाद टीम से सटीक आवश्यकताएं, समयसीमा और पारदर्शी कोट प्राप्त करें।",
      requestConsult: "कंसल्टेशन बुक करें",
      chatWhatsapp: "WhatsApp पर चैट करें",
      rights: "Business Support and Security. सर्वाधिकार सुरक्षित।",
    },
  },

  ur: {
    dir: "rtl",
    langLabel: "اردو",
    topbar: {
      location: "الفوطہ، ریاض، سعودی عرب",
      hours: "ہمیشہ دستیاب · ریاض ایڈوائزری ڈیسک",
      deskActive: "سعودی لائسنسنگ ڈیسک فعال ہے",
    },
    nav: {
      home: "ہوم",
      services: "سروسز",
      process: "طریقہ کار",
      about: "ہمارے بارے میں",
      contact: "رابطہ کریں",
      cta: "مفت کوٹ لیں",
    },
    hero: {
      badge: "ریاض، سعودی عرب · کمپنی فارمیشن اور کمپلائنس",
      titleStart: "سعودی عرب میں اپنا ",
      titleHighlight: "کاروبار شروع کریں",
      subtitle:
        "سعودی عرب میں کمپنی بنانے کے لیے آپ کا قابلِ اعتماد پارٹنر۔ Parent Company اور MISA سے لے کر Name Clearance، CR، VAT، Qiwa، Muqeem، GOSI، Mudad اور SPL تک — تمام مراحل ہمارے ساتھ۔",
      primaryCta: "مفت کوٹ حاصل کریں",
      secondaryCta: "سروسز دیکھیں",
      trust1: "100% غیر ملکی ملکیت سیٹ اپ",
      trust2: "ریاض آفس سے براہِ راست سپورٹ",
      journeyTitle: "آپ کا سعودی سیٹ اپ سفر",
      journeyStatus: "جاری ہے",
      journeySteps: [
        { label: "مفت مشاورت اور اسٹرکچر", sub: "کاروباری سرگرمی اور پیرنٹ کمپنی چیک", done: true },
        { label: "MISA انویسٹر لائسنس", sub: "وزارتِ سرمایہ کاری سے منظوری", done: true },
        { label: "Name Clearance اور CR", sub: "وزارتِ تجارت سے رجسٹریشن", done: true },
        { label: "VAT، Qiwa، Muqeem اور GOSI", sub: "تمام سرکاری پورٹلز کا سیٹ اپ", done: false },
        { label: "Mudad، SPL اور کاروبار کا آغاز", sub: "ریاض میں مکمل قانونی آغاز", done: false },
      ],
      issuedTitle: "کمپنی رجسٹرڈ",
      issuedSub: "MISA + CR جاری · ریاض",
      transparentBadge: "واضح مراحل · کوئی پوشیدہ چارجز نہیں",
    },
    authorities: {
      label: "ہم سعودی عرب کے تمام اہم سرکاری پورٹلز پر آپ کی رجسٹریشن مکمل کرتے ہیں",
      items: ["MISA", "Ministry of Commerce", "ZATCA (VAT)", "Qiwa", "Muqeem", "GOSI", "Mudad", "SPL", "Balady"],
    },
    metrics: {
      items: [
        { value: "100%", label: "غیر ملکی ملکیت کی اہلیت" },
        { value: "10+", label: "سرکاری پورٹلز کا انتظام" },
        { value: "5 مراحل", label: "منظم سیٹ اپ روڈ میپ" },
        { value: "24/7", label: "براہِ راست واٹس ایپ رہنمائی" },
      ],
    },
    servicesSection: {
      eyebrow: "ہماری سروسز",
      title: "سعودی کاروبار کے تمام مراحل، ایک ہی چھت کے نیچے",
      subtitle:
        "پیرنٹ کمپنی کی دستاویزات سے لے کر ٹیکس، لیبر اور پے رول کمپلائنس تک — ہماری ریاض ٹیم ہر مرحلہ درستگی سے مکمل کرتی ہے۔",
      viewAll: "تمام سروسز دیکھیں",
      explore: "تفصیل دیکھیں",
      inquireWhatsapp: "واٹس ایپ پر پوچھیں",
      filterAll: "تمام سروسز",
      filterSetup: "کمپنی سیٹ اپ",
      filterTax: "ٹیکس اور VAT",
      filterCompliance: "لیبر اور پورٹلز",
      timelineLabel: "متوقع وقت",
      items: [
        {
          id: "misa-parent",
          number: "01",
          category: "setup",
          title: "Parent Company اور MISA لائسنس",
          shortDesc:
            "وزارتِ سرمایہ کاری (MISA) سے غیر ملکی انویسٹر لائسنس، پیرنٹ کمپنی اٹیسٹیشن اور اہلیت کی مکمل جانچ۔",
          bullets: [
            "پیرنٹ کمپنی دستاویزات کی تصدیق اور اٹیسٹیشن رہنمائی",
            "MISA انویسٹر لائسنس درخواست اور ایکٹیویٹی میپنگ",
            "100% غیر ملکی ملکیت اسٹرکچر اور تجدید",
          ],
          authorities: ["MISA", "Ministry of Investment"],
          timeline: "3–7 کاروباری دن",
        },
        {
          id: "name-cr",
          number: "02",
          category: "setup",
          title: "Name Clearance اور Commercial Registration (CR)",
          shortDesc:
            "ٹریڈ نیم ریزرویشن، Articles of Association اور وزارتِ تجارت سے آفیشل CR کا اجرا۔",
          bullets: [
            "قواعد کے مطابق ٹریڈ نیم ریزرویشن اور منظوری",
            "Commercial Registration (CR) اور کاروباری سرگرمیوں کا اندراج",
            "چیمبر آف کامرس ایکٹیویشن اور CR ترامیم",
          ],
          authorities: ["Ministry of Commerce", "Chamber of Commerce"],
          timeline: "2–5 کاروباری دن",
        },
        {
          id: "vat-zatca",
          number: "03",
          category: "tax",
          title: "VAT اور ZATCA ٹیکس کمپلائنس",
          shortDesc:
            "ZATCA رجسٹریشن، VAT سرٹیفکیٹ اور زکوٰۃ و ٹیکس فائلنگ کی مکمل رہنمائی تاکہ کسی جرمانے سے بچا جا سکے۔",
          bullets: [
            "ZATCA ٹیکس پیئر پروفائل اور VAT رجسٹریشن",
            "زکوٰۃ اور VAT ریٹرن فائلنگ کی تیاری",
            "فیز-2 ای-انوائسنگ کمپلائنس سپورٹ",
          ],
          authorities: ["ZATCA"],
          timeline: "1–3 کاروباری دن",
        },
        {
          id: "qiwa-muqeem",
          number: "04",
          category: "compliance",
          title: "Qiwa اور Muqeem پورٹل سیٹ اپ",
          shortDesc:
            "ملازمین کی بھرتی، ڈیجیٹل کانٹریکٹس اور اقامہ/ویزا مینجمنٹ کے لیے آفیشل لیبر پورٹلز کا سیٹ اپ۔",
          bullets: [
            "Qiwa کمپنی رجسٹریشن اور ڈیجیٹل ایمپلائمنٹ کانٹریکٹس",
            "اقامہ اور ویزا سروسز کے لیے Muqeem اکاؤنٹ ایکٹیویشن",
            "نطاقات / سعودائزیشن کمپلائنس مانیٹرنگ",
          ],
          authorities: ["Qiwa", "Muqeem"],
          timeline: "2–4 کاروباری دن",
        },
        {
          id: "gosi-mudad",
          number: "05",
          category: "compliance",
          title: "GOSI اور Mudad پے رول (WPS)",
          shortDesc:
            "قانونی اور بروقت ماہانہ تنخواہوں کے لیے GOSI سوشل انشورنس اور Mudad WPS سیٹ اپ۔",
          bullets: [
            "GOSI کمپنی اور ملازمین کی رجسٹریشن",
            "Mudad WPS پے رول سیٹ اپ اور بینک لنکج",
            "ماہانہ کمپلائنس اور کنٹری بیوشن ٹریکنگ",
          ],
          authorities: ["GOSI", "Mudad"],
          timeline: "1–3 کاروباری دن",
        },
        {
          id: "spl-pro",
          number: "06",
          category: "setup",
          title: "SPL نیشنل ایڈریس، Balady لائسنس اور PRO سپورٹ",
          shortDesc:
            "آفیشل Saudi Post (SPL) نیشنل ایڈریس، بلدیہ (Balady) لائسنس اور ریاض میں براہِ راست PRO سپورٹ۔",
          bullets: [
            "Saudi Post (SPL) بزنس نیشنل ایڈریس سرٹیفکیٹ",
            "Balady لائسنس اور کمرشل آفس کمپلائنس",
            "ریاض میں وقف شدہ PRO فالو اپ اور دستاویزات کی حوالگی",
          ],
          authorities: ["SPL", "Balady"],
          timeline: "1–3 کاروباری دن",
        },
      ],
    },
    aboutSection: {
      eyebrow: "ہمیں کیوں منتخب کریں",
      title: "ریاض میں ایک ذمہ دار ٹیم — پہلی دستاویز سے کاروبار کے آغاز تک",
      subtitle:
        "سعودی عرب میں کمپنی کھولنے میں متعدد سرکاری پورٹلز شامل ہوتے ہیں۔ CR ایکٹیویٹی یا لائسنس میں ایک چھوٹی سی غلطی مہینوں کی تاخیر کا باعث بن سکتی ہے۔ ہم تصدیق شدہ طریقہ کار سے آپ کی سرمایہ کاری کو محفوظ بناتے ہیں۔",
      imageBadgeTitle: "تمام مراحل، ہمارے ساتھ",
      imageBadgeSub: "الفوطہ، ریاض · وقف شدہ سیٹ اپ ڈیسک",
      points: [
        "الفوطہ، ریاض میں براہِ راست آفس — حقیقی ٹیم اور محفوظ ہینڈ اوور",
        "English، हिन्दी اور اردو میں واضح مرحلہ وار رہنمائی",
        "لائسنسنگ غلطیوں، غلط CR ایکٹیویٹی اور جرمانوں سے مکمل تحفظ",
        "MISA اور CR سے لے کر VAT، Qiwa، Muqeem، GOSI، Mudad اور SPL تک ایک ہی ٹیم",
      ],
      ctaPrimary: "ہماری ٹیم کے بارے میں",
      ctaSecondary: "طریقہ کار دیکھیں",
    },
    comparison: {
      eyebrow: "واضح موازنہ",
      title: "خود کرنے بمقابلہ Business Support & Security کے ساتھ",
      subtitle: "درخواست مسترد ہونے، غلط CR ایکٹیویٹی اور مہنگی تاخیر سے بچیں۔",
      colFeature: "اہم پہلو",
      colAlone: "خود کرنے پر",
      colWithUs: "Business Support & Security کے ساتھ",
      rows: [
        {
          label: "سرکاری پورٹلز",
          alone: "8+ پورٹلز (MISA، MC، ZATCA، Qiwa، GOSI، Mudad، SPL) الگ الگ سنبھالنا",
          withUs: "ایک ہی ٹیم کی جانب سے درست ترتیب میں تمام پورٹلز کی رجسٹریشن",
        },
        {
          label: "CR ایکٹیویٹی اور لائسنس",
          alone: "غلط ایکٹیویٹی کوڈ یا دستاویزات کی کمی سے ریجیکشن کا بڑا خطرہ",
          withUs: "MISA اور وزارتِ تجارت کے مطابق پہلے سے تصدیق شدہ کاروباری سرگرمیاں",
        },
        {
          label: "کمپلائنس اور جرمانے",
          alone: "ZATCA، GOSI یا Mudad کی تاریخ نکلنے پر جرمانے یا اکاؤنٹ بلاک ہونا",
          withUs: "CR کے بعد تمام لازمی پورٹلز کا مکمل سیٹ اپ",
        },
        {
          label: "وقت اور فالو اپ",
          alone: "بار بار ریجیکشن اور عربی نوٹس سمجھنے میں ہفتوں کا ضیاع",
          withUs: "5 مراحل پر مشتمل منظم عمل اور واٹس ایپ پر ہر اپ ڈیٹ",
        },
        {
          label: "زبان اور شفافیت",
          alone: "زبان کی رکاوٹ اور غیر واضح ایجنٹ وعدے",
          withUs: "English، हिन्दी اور اردو میں شفاف اور واضح سپورٹ",
        },
      ],
    },
    processSection: {
      eyebrow: "طریقہ کار",
      title: "سعودی کمپنی فارمیشن کا 5 مرحلہ وار روڈ میپ",
      subtitle: "ایک شفاف اور منظم طریقہ کار جو آپ کو آئیڈیا سے مکمل قانونی سعودی کمپنی تک پہنچاتا ہے۔",
      deliverableLabel: "نتیجہ",
      steps: [
        {
          number: "01",
          title: "مفت مشاورت اور اسٹرکچر",
          desc: "ہم آپ کے بزنس ماڈل، پیرنٹ کمپنی کی حیثیت اور درست سعودی CR ایکٹیویٹیز کا جائزہ لیتے ہیں۔",
          deliverable: "مکمل سیٹ اپ پلان اور چیک لسٹ",
        },
        {
          number: "02",
          title: "پیرنٹ کمپنی اور دستاویزات",
          desc: "ہم ضروری کارپوریٹ دستاویزات، اٹیسٹیشن اور عربی ترجمے میں آپ کی مکمل رہنمائی کرتے ہیں۔",
          deliverable: "تصدیق شدہ ایپلیکیشن فائل",
        },
        {
          number: "03",
          title: "MISA لائسنس اور Name Clearance",
          desc: "ہم آپ کی MISA درخواست جمع کراتے ہیں اور آپ کا منظور شدہ ٹریڈ نیم ریزرو کرتے ہیں۔",
          deliverable: "MISA انویسٹر لائسنس اور ٹریڈ نیم",
        },
        {
          number: "04",
          title: "CR اور چیمبر آف کامرس",
          desc: "ہم آپ کا Commercial Registration (CR)، AoA اور چیمبر آف کامرس ممبرشپ جاری کراتے ہیں۔",
          deliverable: "آفیشل سعودی CR اور چیمبر اکاؤنٹ",
        },
        {
          number: "05",
          title: "VAT، Qiwa، Muqeem، GOSI، Mudad اور SPL",
          desc: "ہم تمام لازمی ٹیکس، لیبر، پے رول اور نیشنل ایڈریس پورٹلز فعال کرتے ہیں۔",
          deliverable: "مکمل طور پر فعال سعودی کمپنی",
        },
      ],
      pitfallsTitle: "3 مہنگی غلطیاں جن سے ہم کاروباری حضرات کو بچاتے ہیں",
      pitfallsSubtitle: "ہمارے ریاض ایڈوائزری ڈیسک کے حقیقی تجربات کی روشنی میں۔",
      pitfalls: [
        {
          title: "غلط CR ایکٹیویٹی کا انتخاب",
          desc: "غلط ISIC ایکٹیویٹی کوڈ سے بینک اکاؤنٹ، بلدیہ پرمٹ یا ویزا کوٹہ رک سکتا ہے۔ ہم ابتدا میں ہی درست کوڈ منتخب کرتے ہیں۔",
        },
        {
          title: "غیر تصدیق شدہ ایجنٹس اور جھوٹے وعدے",
          desc: "بہت سے سرمایہ کار شارٹ کٹ کا وعدہ کرنے والے غیر قانونی ایجنٹس سے نقصان اٹھاتے ہیں۔ ہمارے تمام لائسنس سرکاری پورٹل پر 100% قابلِ تصدیق ہیں۔",
        },
        {
          title: "CR کے بعد پورٹلز نظر انداز کرنا",
          desc: "صرف CR لینا کافی نہیں۔ ZATCA، GOSI، Mudad یا SPL ایکٹیویٹ نہ کرنے پر جرمانے لگتے ہیں — ہم تمام پورٹلز مکمل کرتے ہیں۔",
        },
      ],
    },
    audience: {
      eyebrow: "ہم کس کی مدد کرتے ہیں",
      title: "سعودی عرب میں کاروبار کرنے والے باہمت انٹرپرینیورز کے لیے",
      cards: [
        {
          title: "غیر ملکی سرمایہ کار اور پیرنٹ کمپنیاں",
          desc: "MISA لائسنسنگ اور مکمل قانونی کمپلائنس کے ساتھ سعودی عرب میں 100% غیر ملکی ملکیت والی کمپنی قائم کریں۔",
        },
        {
          title: "تارکینِ وطن اور جنوبی ایشیائی کاروباری حضرات",
          desc: "ٹریڈنگ، کنٹریکٹنگ، ٹیک یا سروس کمپنی شروع کرنے والوں کے لیے English، हिन्दी اور اردو میں محفوظ اور سچی رہنمائی۔",
        },
        {
          title: "موجودہ سعودی کمپنیاں",
          desc: "پہلے سے CR موجود ہے؟ ہم VAT/ZATCA، Qiwa، Muqeem، GOSI، Mudad پے رول، CR ترامیم اور تجدید سنبھالتے ہیں۔",
        },
      ],
    },
    quoteSection: {
      eyebrow: "آغاز کریں",
      title: "اپنی مفت سعودی سیٹ اپ مشاورت حاصل کریں",
      subtitle:
        "اپنا کاروباری منصوبہ شیئر کریں اور ہمارے ریاض ماہرین آپ کو درست دستاویزات، وقت اور شفاف اخراجات بتائیں گے۔",
      callLabel: "براہِ راست کال",
      whatsappLabel: "واٹس ایپ ایڈوائزری",
      emailLabel: "ای میل کریں",
      officeLabel: "ریاض آفس",
      hoursLabel: "دستیابی",
      hoursValue: "ہمیشہ دستیاب · فوری واٹس ایپ جواب",
      formTitle: "مفت کوٹ حاصل کریں",
      fields: {
        name: "مکمل نام",
        phone: "فون / واٹس ایپ نمبر",
        email: "ای میل ایڈریس",
        nationality: "قومیت / ملک",
        service: "مطلوبہ بنیادی سروس",
        message: "اپنے کاروباری منصوبے کے بارے میں بتائیں",
        namePlaceholder: "مثلاً: محمد طارق",
        phonePlaceholder: "+966 5X XXX XXXX",
        emailPlaceholder: "you@company.com",
        nationalityPlaceholder: "مثلاً: پاکستان، بھارت، بنگلہ دیش",
        messagePlaceholder: "اپنی کاروباری سرگرمی، پیرنٹ کمپنی کی تفصیل اور مطلوبہ وقت لکھیں...",
      },
      submitBtn: "مفت کوٹ کی درخواست بھیجیں",
      whatsappSubmitNote: "فوری تصدیق + براہِ راست واٹس ایپ آپشن",
      successTitle: "آپ کی درخواست تیار ہے!",
      successDesc: "شکریہ۔ فوری جواب کے لیے نیچے کلک کر کے اپنا پیغام براہِ راست ہمارے واٹس ایپ پر بھیجیں۔",
      openWhatsappBtn: "براہِ راست واٹس ایپ پر بھیجیں",
      resetBtn: "نئی درخواست بھیجیں",
    },
    aboutPage: {
      heroEyebrow: "BUSINESS SUPPORT & SECURITY کے بارے میں",
      heroTitle: "سعودی عرب میں کاروباری کامیابی کے لیے آپ کا قابلِ اعتماد پارٹنر",
      heroSubtitle:
        "الفوطہ، ریاض میں قائم Business Support and Security بین الاقوامی اور مقیم کاروباری حضرات کو سعودی عرب کی ہر سرکاری کارروائی میں محفوظ اور شفاف مدد فراہم کرتا ہے۔",
      missionTitle: "اعتماد، درستگی اور تحفظ پر مبنی",
      missionDesc:
        "ہم نے دیکھا کہ بہت سے محنتی انٹرپرینیورز غیر واضح قوانین، زبان کی رکاوٹ اور غیر ذمہ دار ایجنٹس کی وجہ سے مشکلات کا شکار ہوتے ہیں۔ Business Support and Security کو ریاض میں ایک ایسے قابلِ اعتماد ڈیسک کے طور پر قائم کیا گیا ہے جہاں Parent Company اور MISA سے لے کر CR، VAT، Qiwa، Muqeem، GOSI، Mudad اور SPL تک ہر کام درست طریقے سے مکمل ہوتا ہے۔",
      valuesTitle: "ہمارے کام کے اصول",
      values: [
        {
          title: "100% آفیشل کمپلائنس",
          desc: "ہر لائسنس اور رجسٹریشن مکمل شفافیت کے ساتھ آفیشل سعودی سرکاری پورٹلز کے ذریعے کی جاتی ہے۔",
        },
        {
          title: "محفوظ اور سچی رہنمائی",
          desc: "ہم غلط CR ایکٹیویٹی، فراڈ اور کمپلائنس جرمانوں سے پہلے ہی آپ کو آگاہ اور محفوظ رکھتے ہیں۔",
        },
        {
          title: "مکمل ذمہ داری",
          desc: "پہلی کال سے لے کر کاروبار کے مکمل آغاز تک ایک ہی ذمہ دار ٹیم آپ کے ساتھ رہتی ہے۔",
        },
        {
          title: "آسان اور واضح رابطہ",
          desc: "براہِ راست واٹس ایپ سپورٹ اور English، हिन्दी و اردو میں واضح وضاحت۔",
        },
      ],
      multilingualTitle: "عالمی کاروباری حضرات کے لیے کثیر لسانی سپورٹ",
      multilingualDesc:
        "چاہے آپ English، हिन्दी یا اردو میں بات کرنا چاہیں، ہمارے ریاض ماہرین ہر قانونی مرحلے اور فیس کو سادہ الفاظ میں سمجھاتے ہیں۔",
    },
    contactPage: {
      heroEyebrow: "ہمارے ریاض ڈیسک سے رابطہ کریں",
      heroTitle: "آج ہی اپنے سعودی کاروبار کا آغاز کریں",
      heroSubtitle:
        "براہِ راست واٹس ایپ پر پیغام بھیجیں، ہمارے ریاض آفس میں کال کریں یا نیچے فارم پُر کریں۔",
      faqTitle: "اکثر پوچھے جانے والے سوالات",
      faqs: [
        {
          q: "کیا غیر ملکی سرمایہ کار سعودی عرب میں 100% ملکیت والی کمپنی بنا سکتے ہیں؟",
          a: "جی ہاں۔ سعودی وزارتِ سرمایہ کاری (MISA) کے قوانین کے تحت زیادہ تر کمرشل، سروس، انڈسٹریل اور ٹیک شعبوں میں 100% غیر ملکی ملکیت ممکن ہے۔",
        },
        {
          q: "کیا MISA انویسٹر لائسنس کے لیے پیرنٹ کمپنی ضروری ہے؟",
          a: "عام کمرشل اور سروس MISA لائسنس کے لیے فعال غیر ملکی پیرنٹ کمپنی (عام طور پر 1+ سال پرانی) درکار ہوتی ہے۔ مفت مشاورت میں ہم آپ کی درست اہلیت چیک کرتے ہیں۔",
        },
        {
          q: "CR ملنے کے بعد آپ کون سے پورٹلز سیٹ اپ کرتے ہیں؟",
          a: "ہم چیمبر آف کامرس، ZATCA (VAT اور زکوٰۃ)، Qiwa، Muqeem، GOSI، Mudad (WPS پے رول) اور Saudi Post (SPL) نیشنل ایڈریس سب مکمل کرتے ہیں۔",
        },
        {
          q: "میں یہ عمل کتنی جلدی شروع کر سکتا ہوں؟",
          a: "آپ ابھی واٹس ایپ (+966 55 036 6874) پر رابطہ کر کے یا ہمارے الفوطہ، ریاض آفس آ کر اسی دن آغاز کر سکتے ہیں۔",
        },
      ],
    },
    footer: {
      bio: "سعودی عرب میں کمپنی فارمیشن اور کمپلائنس کے لیے آپ کا قابلِ اعتماد پارٹنر۔ Parent Company اور MISA سے لے کر Name Clearance، CR، VAT، Qiwa، Muqeem، GOSI، Mudad اور SPL تک — تمام مراحل ہمارے ساتھ۔",
      quickLinks: "فوری لنکس",
      coreServices: "بنیادی سروسز",
      advisoryDesk: "ریاض ایڈوائزری ڈیسک فعال ہے",
      advisoryTitle: "اپنا سعودی کاروبار شروع کریں",
      advisoryDesc: "ہماری ریاض ٹیم سے درست دستاویزات، وقت اور شفاف کوٹ حاصل کریں۔",
      requestConsult: "مشاورت بک کریں",
      chatWhatsapp: "واٹس ایپ پر چیٹ کریں",
      rights: "Business Support and Security۔ جملہ حقوق محفوظ ہیں۔",
    },
  },

  bn: {
    dir: "ltr",
    langLabel: "বাংলা",
    topbar: {
      location: "আল ফুতাহ, রিয়াদ, সৌদি আরব",
      hours: "সবসময় খোলা · রিয়াদ অ্যাডভাইজরি ডেস্ক",
      deskActive: "সৌদি লাইসেন্সিং ডেস্ক সক্রিয়",
    },
    nav: {
      home: "হোম",
      services: "সার্ভিস",
      process: "প্রক্রিয়া",
      about: "আমাদের সম্পর্কে",
      contact: "যোগাযোগ",
      cta: "ফ্রি কোট নিন",
    },
    hero: {
      badge: "রিয়াদ, সৌদি আরব · কোম্পানি ফরমেশন ও কমপ্লায়েন্স",
      titleStart: "সৌদি আরবে আপনার ",
      titleHighlight: "ব্যবসা শুরু করুন",
      subtitle:
        "সৌদি আরবে কোম্পানি গঠনের জন্য আপনার বিশ্বস্ত পার্টনার। Parent Company ও MISA থেকে শুরু করে Name Clearance, CR, VAT, Qiwa, Muqeem, GOSI, Mudad, SPL এবং Balady License — সব প্রক্রিয়া আমাদের সাথেই।",
      primaryCta: "ফ্রি কোট নিন",
      secondaryCta: "সার্ভিস দেখুন",
      trust1: "১০০% বিদেশি মালিকানা সেটআপ",
      trust2: "রিয়াদ অফিস থেকে সরাসরি সাপোর্ট",
      journeyTitle: "আপনার সৌদি সেটআপ যাত্রা",
      journeyStatus: "চলমান",
      journeySteps: [
        { label: "ফ্রি কনসালটেশন ও স্ট্রাকচার", sub: "বিজনেস অ্যাক্টিভিটি ও প্যারেন্ট কোম্পানি যাচাই", done: true },
        { label: "MISA ইনভেস্টর লাইসেন্স", sub: "বিনিয়োগ মন্ত্রণালয়ের অনুমোদন", done: true },
        { label: "Name Clearance ও CR", sub: "বাণিজ্য মন্ত্রণালয় থেকে রেজিস্ট্রেশন", done: true },
        { label: "VAT, Qiwa, Muqeem ও GOSI", sub: "সকল সরকারি পোর্টাল সেটআপ", done: false },
        { label: "Mudad, SPL, Balady ও ব্যবসা শুরু", sub: "রিয়াদে সম্পূর্ণ বৈধভাবে যাত্রা", done: false },
      ],
      issuedTitle: "কোম্পানি রেজিস্টার্ড",
      issuedSub: "MISA + CR ইস্যু সম্পন্ন · রিয়াদ",
      transparentBadge: "স্বচ্ছ ধাপ · কোনো লুকানো চার্জ নেই",
    },
    authorities: {
      label: "আমরা সৌদি আরবের সকল প্রধান সরকারি পোর্টালে আপনার রেজিস্ট্রেশন সম্পন্ন করি",
      items: ["MISA", "Ministry of Commerce", "ZATCA (VAT)", "Qiwa", "Muqeem", "GOSI", "Mudad", "SPL", "Balady"],
    },
    metrics: {
      items: [
        { value: "১০০%", label: "বিদেশি মালিকানার যোগ্যতা" },
        { value: "১০+", label: "সরকারি পোর্টাল পরিচালনা" },
        { value: "৫ ধাপ", label: "সুশৃঙ্খল সেটআপ রোডম্যাপ" },
        { value: "২৪/৭", label: "সরাসরি WhatsApp পরামর্শ" },
      ],
    },
    servicesSection: {
      eyebrow: "আমাদের সার্ভিসসমূহ",
      title: "সৌদি ব্যবসার সকল প্রক্রিয়া, এক ছাদের নিচে",
      subtitle:
        "প্যারেন্ট কোম্পানির ডকুমেন্টেশন থেকে শুরু করে ট্যাক্স, লেবার, Balady ও পে-রোল কমপ্লায়েন্স পর্যন্ত রিয়াদ টিম প্রতিটি ধাপ নির্ভুলভাবে সম্পন্ন করে।",
      viewAll: "সব সার্ভিস দেখুন",
      explore: "বিস্তারিত দেখুন",
      inquireWhatsapp: "WhatsApp-এ জানুন",
      filterAll: "সব সার্ভিস",
      filterSetup: "কোম্পানি সেটআপ",
      filterTax: "ট্যাক্স ও VAT",
      filterCompliance: "লেবার ও পোর্টাল",
      timelineLabel: "সাধারণ সময়",
      items: [
        {
          id: "misa-parent",
          number: "01",
          category: "setup",
          title: "Parent Company ও MISA লাইসেন্স",
          shortDesc:
            "বিনিয়োগ মন্ত্রণালয় (MISA) থেকে বিদেশি বিনিয়োগকারীর লাইসেন্স, প্যারেন্ট কোম্পানি অ্যাটেস্টেশন ও যোগ্যতা যাচাইয়ের সম্পূর্ণ সমাধান।",
          bullets: [
            "প্যারেন্ট কোম্পানির ডকুমেন্ট যাচাই ও অ্যাটেস্টেশন গাইডেন্স",
            "MISA ইনভেস্টর লাইসেন্স আবেদন ও অ্যাক্টিভিটি ম্যাপিং",
            "১০০% বিদেশি মালিকানার স্ট্রাকচার ও রিনিউয়াল",
          ],
          authorities: ["MISA", "Ministry of Investment"],
          timeline: "৩–৭ কর্মদিবস",
        },
        {
          id: "name-cr",
          number: "02",
          category: "setup",
          title: "Name Clearance ও Commercial Registration (CR)",
          shortDesc:
            "ট্রেড নেম রিজার্ভেশন, Articles of Association (AoA) এবং বাণিজ্য মন্ত্রণালয় থেকে অফিশিয়াল CR ইস্যু।",
          bullets: [
            "নিয়মানুযায়ী ট্রেড নেম রিজার্ভেশন ও অনুমোদন",
            "Commercial Registration (CR) ও বিজনেস অ্যাক্টিভিটি সেটআপ",
            "চেম্বার অফ কমার্স অ্যাক্টিভেশন ও CR সংশোধন",
          ],
          authorities: ["Ministry of Commerce", "Chamber of Commerce"],
          timeline: "২–৫ কর্মদিবস",
        },
        {
          id: "vat-zatca",
          number: "03",
          category: "tax",
          title: "VAT ও ZATCA ট্যাক্স কমপ্লায়েন্স",
          shortDesc:
            "ZATCA রেজিস্ট্রেশন, VAT সার্টিফিকেট ইস্যু এবং জরিমানা এড়াতে সময়মতো যাকাত ও ট্যাক্স রিটার্ন গাইডেন্স।",
          bullets: [
            "ZATCA ট্যাক্সপেয়ার প্রোফাইল ও VAT রেজিস্ট্রেশন",
            "যাকাত ও VAT রিটার্ন দাখিলের প্রস্তুতি",
            "ফেজ-২ ই-ইনভয়েসিং কমপ্লায়েন্স সহায়তা",
          ],
          authorities: ["ZATCA"],
          timeline: "১–৩ কর্মদিবস",
        },
        {
          id: "qiwa-muqeem",
          number: "04",
          category: "compliance",
          title: "Qiwa ও Muqeem পোর্টাল সেটআপ",
          shortDesc:
            "কর্মী নিয়োগ, ডিজিটাল চুক্তি এবং ইকামা/ভিসা পরিচালনার জন্য অফিশিয়াল লেবার ও রেসিডেন্সি পোর্টাল সেটআপ।",
          bullets: [
            "Qiwa কোম্পানি রেজিস্ট্রেশন ও ডিজিটাল এমপ্লয়মেন্ট কনট্র্যাক্ট",
            "ইকামা ও ভিসা সেবার জন্য Muqeem অ্যাকাউন্ট অ্যাক্টিভেশন",
            "নিতাকাত / সৌদিকরণ কমপ্লায়েন্স মনিটরিং",
          ],
          authorities: ["Qiwa", "Muqeem"],
          timeline: "২–৪ কর্মদিবস",
        },
        {
          id: "gosi-mudad",
          number: "05",
          category: "compliance",
          title: "GOSI ও Mudad পে-রোল (WPS)",
          shortDesc:
            "নিয়মমাফিক মাসিক বেতন পরিচালনার জন্য GOSI সোশ্যাল ইন্স্যুরেন্স ও Mudad WPS পে-রোল সেটআপ।",
          bullets: [
            "GOSI কোম্পানি ও কর্মী রেজিস্ট্রেশন",
            "Mudad WPS পে-রোল সেটআপ ও ব্যাংক লিংকেজ",
            "মাসিক কমপ্লায়েন্স ও কন্ট্রিবিউশন ট্র্যাকিং",
          ],
          authorities: ["GOSI", "Mudad"],
          timeline: "১–৩ কর্মদিবস",
        },
        {
          id: "spl-pro",
          number: "06",
          category: "setup",
          title: "SPL ন্যাশনাল অ্যাড্রেস, Balady লাইসেন্স ও PRO",
          shortDesc:
            "অফিশিয়াল Saudi Post (SPL) ন্যাশনাল অ্যাড্রেস, Balady মিউনিসিপ্যাল লাইসেন্স এবং রিয়াদে সরাসরি PRO সাপোর্ট।",
          bullets: [
            "Saudi Post (SPL) বিজনেস ন্যাশনাল অ্যাড্রেস সার্টিফিকেট",
            "Balady লাইসেন্স ও কমার্শিয়াল অফিস কমপ্লায়েন্স",
            "রিয়াদে ডেডিকেটেড PRO ফলো-আপ ও ডকুমেন্ট হ্যান্ডওভার",
          ],
          authorities: ["SPL", "Balady"],
          timeline: "১–৩ কর্মদিবস",
        },
      ],
    },
    aboutSection: {
      eyebrow: "কেন BUSINESS SUPPORT & SECURITY",
      title: "রিয়াদে এক বিশ্বস্ত টিম — প্রথম ডকুমেন্ট থেকে ব্যবসা চালু পর্যন্ত",
      subtitle:
        "সৌদি আরবে কোম্পানি খুলতে একাধিক সরকারি পোর্টাল যুক্ত থাকে। CR অ্যাক্টিভিটি বা লাইসেন্সে একটি ভুল মাসের পর মাস দেরি করাতে পারে। আমরা সঠিক ও যাচাইকৃত প্রক্রিয়ায় আপনার বিনিয়োগ সুরক্ষিত রাখি।",
      imageBadgeTitle: "সকল প্রক্রিয়া, আমাদের সাথেই",
      imageBadgeSub: "আল ফুতাহ, রিয়াদ · ডেডিকেটেড সেটআপ ডেস্ক",
      points: [
        "আল ফুতাহ, রিয়াদে সরাসরি অফিস — বাস্তব টিম ও নিরাপদ ডকুমেন্ট হ্যান্ডওভার",
        "English, বাংলা, العربية, हिन्दी ও اردو ভাষায় স্পষ্ট ধাপে ধাপে পরামর্শ",
        "লাইসেন্সিং ভুল, ভুল CR অ্যাক্টিভিটি ও সরকারি জরিমানা থেকে সুরক্ষা",
        "MISA ও CR থেকে VAT, Qiwa, Muqeem, GOSI, Mudad, SPL ও Balady পর্যন্ত একক সাপোর্ট",
      ],
      ctaPrimary: "আমাদের টিম সম্পর্কে",
      ctaSecondary: "সেটআপ প্রক্রিয়া দেখুন",
    },
    comparison: {
      eyebrow: "স্বচ্ছ তুলনা",
      title: "নিজে একা করা বনাম Business Support & Security-এর সাথে",
      subtitle: "আবেদন বাতিল, ভুল CR অ্যাক্টিভিটি এবং অহেতুক জরিমানা এড়িয়ে চলুন।",
      colFeature: "মূল ক্ষেত্র",
      colAlone: "নিজে একা করলে",
      colWithUs: "Business Support & Security-এর সাথে",
      rows: [
        {
          label: "সরকারি পোর্টাল",
          alone: "৯+ পোর্টাল (MISA, MC, ZATCA, Qiwa, GOSI, Mudad, SPL, Balady) আলাদাভাবে সামলানো",
          withUs: "একই টিমের মাধ্যমে সঠিক ক্রমে সকল পোর্টাল রেজিস্ট্রেশন ও লিংক করা",
        },
        {
          label: "CR অ্যাক্টিভিটি ও লাইসেন্স",
          alone: "ভুল অ্যাক্টিভিটি কোড বা ডকুমেন্ট ঘাটতিতে বাতিল হওয়ার বড় ঝুঁকি",
          withUs: "MISA ও বাণিজ্য মন্ত্রণালয়ের নিয়ম অনুযায়ী পূর্ব-যাচাইকৃত অ্যাক্টিভিটি",
        },
        {
          label: "কমপ্লায়েন্স ও জরিমানা",
          alone: "ZATCA, GOSI বা Mudad সময়সীমা মিস হলে জরিমানা বা অ্যাকাউন্ট ব্লক",
          withUs: "CR-এর পর সব বাধ্যতামূলক পোর্টাল সেটআপ করে নিরাপদ যাত্রা",
        },
        {
          label: "সময় ও ফলো-আপ",
          alone: "বারবার রিজেকশন এবং আরবি নোটিশ বুঝতে সপ্তাহের পর সপ্তাহ নষ্ট",
          withUs: "৫-ধাপের গোছানো কাজ ও প্রতিটি মাইলফলকে WhatsApp আপডেট",
        },
        {
          label: "যোগাযোগ ও স্বচ্ছতা",
          alone: "ভাষার বাধা ও অস্পষ্ট এজেন্সি প্রতিশ্রুতি",
          withUs: "English, বাংলা, العربية, हिन्दी ও اردو-তে পরিষ্কার পরামর্শ",
        },
      ],
    },
    processSection: {
      eyebrow: "কাজের প্রক্রিয়া",
      title: "সৌদি কোম্পানি গঠনের ৫-ধাপের রোডম্যাপ",
      subtitle: "ধারণা থেকে শুরু করে সম্পূর্ণ বৈধ সৌদি ব্যবসা পরিচালনার স্বচ্ছ কর্মপরিকল্পনা।",
      deliverableLabel: "ফলাফল",
      steps: [
        {
          number: "01",
          title: "ফ্রি কনসালটেশন ও স্ট্রাকচার",
          desc: "আমরা আপনার বিজনেস মডেল, প্যারেন্ট কোম্পানির অবস্থা ও সঠিক সৌদি CR অ্যাক্টিভিটি যাচাই করি।",
          deliverable: "কাস্টম সেটআপ প্ল্যান ও চেকলিস্ট",
        },
        {
          number: "02",
          title: "প্যারেন্ট কোম্পানি ও ডকুমেন্টেশন",
          desc: "প্রয়োজনীয় কর্পোরেট ডকুমেন্ট, অ্যাটেস্টেশন ও আরবি অনুবাদে সম্পূর্ণ সহায়তা করি।",
          deliverable: "যাচাইকৃত আবেদন ফাইল",
        },
        {
          number: "03",
          title: "MISA লাইসেন্স ও Name Clearance",
          desc: "MISA আবেদন জমা দিয়ে আপনার অনুমোদিত ট্রেড নেম রিজার্ভ করি।",
          deliverable: "MISA ইনভেস্টর লাইসেন্স ও ট্রেড নেম",
        },
        {
          number: "04",
          title: "CR ও চেম্বার অফ কমার্স",
          desc: "Commercial Registration (CR), AoA এবং চেম্বার অফ কমার্স সদস্যপদ ইস্যু সম্পন্ন করি।",
          deliverable: "অফিশিয়াল সৌদি CR ও চেম্বার অ্যাকাউন্ট",
        },
        {
          number: "05",
          title: "VAT, Qiwa, Muqeem, GOSI, Mudad, SPL ও Balady",
          desc: "সকল বাধ্যতামূলক ট্যাক্স, লেবার, পে-রোল, ন্যাশনাল অ্যাড্রেস ও Balady পোর্টাল সক্রিয় করি।",
          deliverable: "সম্পূর্ণ প্রস্তুত সৌদি কোম্পানি",
        },
      ],
      pitfallsTitle: "৩টি ব্যয়বহুল ভুল যা থেকে আমরা উদ্যোক্তাদের রক্ষা করি",
      pitfallsSubtitle: "আমাদের রিয়াদ ডেস্কে সমাধান করা বাস্তব অভিজ্ঞতার ভিত্তিতে।",
      pitfalls: [
        {
          title: "ভুল CR অ্যাক্টিভিটি নির্বাচন",
          desc: "ভুল ISIC অ্যাক্টিভিটি কোডের কারণে ব্যাংক অ্যাকাউন্ট, Balady পারমিট বা ভিসা কোটা আটকে যেতে পারে। আমরা শুরুতেই সঠিক কোড নির্ধারণ করি।",
        },
        {
          title: "অযাচাইকৃত দালাল ও ভুয়া প্রতিশ্রুতি",
          desc: "অনেক বিনিয়োগকারী শর্টকাটের প্রলোভনে প্রতারিত হন। আমাদের প্রতিটি লাইসেন্স সরকারি পোর্টালে ১০০% যাচাইযোগ্য।",
        },
        {
          title: "CR-এর পর পোর্টাল সেটআপ না করা",
          desc: "শুধু CR পাওয়াই শেষ নয়। ZATCA, GOSI, Mudad, SPL বা Balady সক্রিয় না করলে জরিমানা আসে — আমরা সবগুলোই সম্পন্ন করি।",
        },
      ],
    },
    audience: {
      eyebrow: "আমরা কাদের সাহায্য করি",
      title: "সৌদি আরবে ব্যবসা শুরু করতে চাওয়া উচ্চাকাঙ্ক্ষী উদ্যোক্তাদের জন্য",
      cards: [
        {
          title: "বিদেশি বিনিয়োগকারী ও প্যারেন্ট কোম্পানি",
          desc: "MISA লাইসেন্স ও পূর্ণ আইনি কমপ্লায়েন্সসহ সৌদি আরবে ১০০% বিদেশি মালিকানাধীন কোম্পানি প্রতিষ্ঠা করুন।",
        },
        {
          title: "প্রবাসী ও দক্ষিণ এশীয় উদ্যোক্তা",
          desc: "ট্রেডিং, কন্ট্র্যাক্টিং, টেক বা সার্ভিস ব্যবসার জন্য বাংলা, English, العربية, हिन्दी ও اردو-তে নিরাপদ গাইডেন্স।",
        },
        {
          title: "চলমান সৌদি কোম্পানি",
          desc: "আগে থেকেই CR আছে? আমরা VAT/ZATCA, Qiwa, Muqeem, GOSI, Mudad পে-রোল, Balady ও রিনিউয়াল সামলাই।",
        },
      ],
    },
    quoteSection: {
      eyebrow: "শুরু করুন",
      title: "আপনার ফ্রি সৌদি সেটআপ কনসালটেশন নিন",
      subtitle:
        "আপনার ব্যবসার পরিকল্পনা জানান, আমাদের রিয়াদ উপদেষ্টারা সঠিক ডকুমেন্ট, সময়সীমা ও স্বচ্ছ খরচ জানিয়ে দেবেন।",
      callLabel: "সরাসরি কল করুন",
      whatsappLabel: "WhatsApp পরামর্শ",
      emailLabel: "ইমেইল করুন",
      officeLabel: "রিয়াদ অফিস",
      hoursLabel: "সময়",
      hoursValue: "সবসময় খোলা · দ্রুত WhatsApp রেসপন্স",
      formTitle: "ফ্রি কোট পান",
      fields: {
        name: "পুরো নাম",
        phone: "ফোন / WhatsApp নম্বর",
        email: "ইমেইল ঠিকানা",
        nationality: "জাতীয়তা / দেশ",
        service: "প্রয়োজনীয় প্রধান সার্ভিস",
        message: "আপনার ব্যবসার পরিকল্পনা সম্পর্কে লিখুন",
        namePlaceholder: "যেমন: আসাদুজ্জামান / মুহাম্মদ তারিক",
        phonePlaceholder: "+966 5X XXX XXXX",
        emailPlaceholder: "you@company.com",
        nationalityPlaceholder: "যেমন: বাংলাদেশ, ভারত, পাকিস্তান",
        messagePlaceholder: "আপনার পরিকল্পিত ব্যবসা, প্যারেন্ট কোম্পানি আছে কিনা এবং সময়সীমা লিখুন...",
      },
      submitBtn: "ফ্রি কোট অনুরোধ পাঠান",
      whatsappSubmitNote: "তাৎক্ষণিক নিশ্চিতকরণ + সরাসরি WhatsApp অপশন",
      successTitle: "আপনার অনুরোধ প্রস্তুত!",
      successDesc: "ধন্যবাদ। দ্রুত উত্তরের জন্য নিচে ক্লিক করে সরাসরি আমাদের WhatsApp-এ পাঠান।",
      openWhatsappBtn: "সরাসরি WhatsApp-এ পাঠান",
      resetBtn: "আরেকটি অনুরোধ পাঠান",
    },
    aboutPage: {
      heroEyebrow: "BUSINESS SUPPORT & SECURITY সম্পর্কে",
      heroTitle: "সৌদি আরবে ব্যবসার সাফল্যে আপনার বিশ্বস্ত পার্টনার",
      heroSubtitle:
        "আল ফুতাহ, রিয়াদে অবস্থিত Business Support and Security আন্তর্জাতিক ও প্রবাসী উদ্যোক্তাদের সৌদি আরবের প্রতিটি সরকারি প্রক্রিয়ায় নিরাপদ ও স্বচ্ছ সহায়তা দেয়।",
      missionTitle: "বিশ্বাস, নির্ভুলতা ও নিরাপত্তার ওপর প্রতিষ্ঠিত",
      missionDesc:
        "আমরা দেখেছি অনেক পরিশ্রমী উদ্যোক্তা অস্পষ্ট নিয়ম, ভাষার বাধা ও অসাধু দালালদের কারণে সমস্যায় পড়েন। Business Support and Security রিয়াদে একটি নির্ভরযোগ্য ডেস্ক হিসেবে কাজ করে যেখানে Parent Company ও MISA থেকে শুরু করে CR, VAT, Qiwa, Muqeem, GOSI, Mudad, SPL ও Balady পর্যন্ত সব কাজ সঠিকভাবে সম্পন্ন হয়।",
      valuesTitle: "আমাদের কাজের মূলনীতি",
      values: [
        {
          title: "১০০% অফিশিয়াল কমপ্লায়েন্স",
          desc: "প্রতিটি লাইসেন্স ও রেজিস্ট্রেশন সম্পূর্ণ স্বচ্ছতার সাথে সৌদি সরকারি পোর্টালের মাধ্যমে সম্পন্ন হয়।",
        },
        {
          title: "সুরক্ষামূলক পরামর্শ",
          desc: "ভুল CR অ্যাক্টিভিটি, প্রতারণা ও জরিমানা হওয়ার আগেই আমরা ক্লায়েন্টকে সতর্ক ও সুরক্ষিত রাখি।",
        },
        {
          title: "শুরু থেকে শেষ পর্যন্ত দায়িত্ব",
          desc: "প্রথম কল থেকে ব্যবসা চালু হওয়া পর্যন্ত একটিই দায়িত্বশীল টিম আপনার সাথে থাকে।",
        },
        {
          title: "সহজ ও স্পষ্ট যোগাযোগ",
          desc: "সরাসরি WhatsApp সাপোর্ট এবং বাংলা, English, العربية, हिन्दी ও اردو-তে পরিষ্কার ব্যাখ্যা।",
        },
      ],
      multilingualTitle: "বিশ্বব্যাপী উদ্যোক্তাদের জন্য বহুভাষী সহায়তা",
      multilingualDesc:
        "আপনি বাংলা, English, العربية, हिन्दी বা اردو যেকোনো ভাষায় কথা বলতে স্বাচ্ছন্দ্যবোধ করুন না কেন, আমাদের রিয়াদ কনসালটেন্টরা প্রতিটি নিয়ম সহজভাবে বুঝিয়ে দেন।",
    },
    contactPage: {
      heroEyebrow: "আমাদের রিয়াদ ডেস্কে যোগাযোগ করুন",
      heroTitle: "আজই আপনার সৌদি ব্যবসার যাত্রা শুরু করুন",
      heroSubtitle:
        "সরাসরি WhatsApp-এ মেসেজ দিন, রিয়াদ অফিসে কল করুন বা নিচের ফর্মটি পূরণ করুন।",
      faqTitle: "সচরাচর জিজ্ঞাসিত প্রশ্ন",
      faqs: [
        {
          q: "বিদেশি বিনিয়োগকারীরা কি সৌদি আরবে ১০০% মালিকানায় কোম্পানি খুলতে পারেন?",
          a: "হ্যাঁ। সৌদি বিনিয়োগ মন্ত্রণালয়ের (MISA) নিয়মে অধিকাংশ কমার্শিয়াল, সার্ভিস, ইন্ডাস্ট্রিয়াল ও টেক খাতে ১০০% বিদেশি মালিকানা সম্ভব।",
        },
        {
          q: "MISA ইনভেস্টর লাইসেন্সের জন্য কি প্যারেন্ট কোম্পানি লাগে?",
          a: "সাধারণ কমার্শিয়াল ও সার্ভিস MISA লাইসেন্সের জন্য সক্রিয় বিদেশি প্যারেন্ট কোম্পানি (সাধারণত ১+ বছর পুরনো) প্রয়োজন হয়। ফ্রি কনসালটেশনে আমরা আপনার যোগ্যতা যাচাই করি।",
        },
        {
          q: "CR পাওয়ার পর আপনারা কোন কোন পোর্টাল সেটআপ করেন?",
          a: "আমরা চেম্বার অফ কমার্স, ZATCA (VAT ও যাকাত), Qiwa, Muqeem, GOSI, Mudad (WPS), SPL ন্যাশনাল অ্যাড্রেস এবং Balady লাইসেন্স সম্পন্ন করি।",
        },
        {
          q: "কত দ্রুত প্রক্রিয়া শুরু করা যায়?",
          a: "আপনি এখনই WhatsApp (+966 55 036 6874)-এ যোগাযোগ করে বা আল ফুতাহ, রিয়াদ অফিসে এসে একই দিনে শুরু করতে পারেন।",
        },
      ],
    },
    footer: {
      bio: "সৌদি আরবে কোম্পানি ফরমেশন ও কমপ্লায়েন্সের জন্য আপনার বিশ্বস্ত পার্টনার। Parent Company ও MISA থেকে Name Clearance, CR, VAT, Qiwa, Muqeem, GOSI, Mudad, SPL ও Balady — সব প্রক্রিয়া আমাদের সাথেই।",
      quickLinks: "কুইক লিংক",
      coreServices: "মূল সার্ভিস",
      advisoryDesk: "রিয়াদ অ্যাডভাইজরি ডেস্ক সক্রিয়",
      advisoryTitle: "আপনার সৌদি ব্যবসা শুরু করুন",
      advisoryDesc: "আমাদের রিয়াদ টিম থেকে সঠিক ডকুমেন্ট, সময়সীমা ও স্বচ্ছ কোট নিন।",
      requestConsult: "ফ্রি কনসালটেশন",
      chatWhatsapp: "WhatsApp-এ চ্যাট করুন",
      rights: "Business Support and Security. সর্বস্বত্ব সংরক্ষিত।",
    },
  },

  ar: {
    dir: "rtl",
    langLabel: "العربية",
    topbar: {
      location: "الفوطة، الرياض، المملكة العربية السعودية",
      hours: "متاح دائماً · مكتب استشارات الرياض",
      deskActive: "مكتب التراخيص السعودي نشط",
    },
    nav: {
      home: "الرئيسية",
      services: "الخدمات",
      process: "آلية العمل",
      about: "من نحن",
      contact: "اتصل بنا",
      cta: "اطلب عرض سعر",
    },
    hero: {
      badge: "الرياض، المملكة العربية السعودية · تأسيس الشركات والامتثال",
      titleStart: "ابدأ مشروعك في ",
      titleHighlight: "المملكة العربية السعودية",
      subtitle:
        "شريكك الموثوق لتأسيس الشركات في السعودية من البداية للنهاية. من الشركة الأم ورخصة الاستثمار (MISA) إلى حجز الاسم، السجل التجاري (CR)، ضريبة القيمة المضافة، قوى، مقيم، التأمينات (GOSI)، مدد، العنوان الوطني (SPL) ورخصة بلدي — جميع الإجراءات معنا.",
      primaryCta: "اطلب استشارة مجانية",
      secondaryCta: "استكشف الخدمات",
      trust1: "تأسيس بملكية أجنبية ١٠٠٪",
      trust2: "دعم مباشر من مكتبنا بالرياض",
      journeyTitle: "رحلة تأسيس شركتك بالسعودية",
      journeyStatus: "قيد التنفيذ",
      journeySteps: [
        { label: "استشارة مجانية وهيكلة النشاط", sub: "فحص النشاط والشركة الأم", done: true },
        { label: "رخصة الاستثمار (MISA)", sub: "موافقة وزارة الاستثمار", done: true },
        { label: "حجز الاسم والسجل التجاري (CR)", sub: "إصدار السجل من وزارة التجارة", done: true },
        { label: "الضريبة، قوى، مقيم والتأمينات", sub: "تفعيل كافة البوابات الحكومية", done: false },
        { label: "مدد، العنوان الوطني وبلدي", sub: "انطلاقة نظامية كاملة في الرياض", done: false },
      ],
      issuedTitle: "تم تسجيل الشركة",
      issuedSub: "إصدار MISA + CR · الرياض",
      transparentBadge: "خطوات واضحة · بدون رسوم خفية",
    },
    authorities: {
      label: "نتولى جميع تسجيلاتك لدى الجهات الحكومية السعودية الرئيسية",
      items: ["MISA", "وزارة التجارة", "ZATCA (الضريبة)", "قوى", "مقيم", "GOSI", "مدد", "SPL", "بلدي (Balady)"],
    },
    metrics: {
      items: [
        { value: "١٠٠٪", label: "أهلية الملكية الأجنبية" },
        { value: "+١٠", label: "بوابات حكومية نديرها" },
        { value: "٥ خطوات", label: "خارطة طريق واضحة" },
        { value: "٢٤/٧", label: "استشارات واتساب مباشرة" },
      ],
    },
    servicesSection: {
      eyebrow: "خدماتنا",
      title: "جميع إجراءات تأسيس الأعمال بالسعودية تحت سقف واحد",
      subtitle:
        "من تجهيز مستندات الشركة الأم حتى الرواتب والامتثال الضريبي ورخصة بلدي، يدير فريقنا بالرياض كل معاملة بدقة.",
      viewAll: "عرض جميع الخدمات",
      explore: "تفاصيل الخدمة",
      inquireWhatsapp: "استفسر عبر واتساب",
      filterAll: "جميع الخدمات",
      filterSetup: "تأسيس الشركات",
      filterTax: "الضريبة والزكاة",
      filterCompliance: "العمل والبوابات",
      timelineLabel: "المدة المتوقعة",
      items: [
        {
          id: "misa-parent",
          number: "01",
          category: "setup",
          title: "الشركة الأم ورخصة الاستثمار (MISA)",
          shortDesc:
            "استخراج رخصة المستثمر الأجنبي من وزارة الاستثمار (MISA) مع مراجعة وتصديق مستندات الشركة الأم.",
          bullets: [
            "التحقق من مستندات الشركة الأم وإرشادات التصديق",
            "تقديم طلب رخصة MISA وتحديد الأنشطة التجارية",
            "هيكلة الملكية الأجنبية ١٠٠٪ وتجديد التراخيص",
          ],
          authorities: ["MISA", "وزارة الاستثمار"],
          timeline: "٣–٧ أيام عمل",
        },
        {
          id: "name-cr",
          number: "02",
          category: "setup",
          title: "حجز الاسم والسجل التجاري (CR)",
          shortDesc:
            "حجز الاسم التجاري، إعداد عقد التأسيس، وإصدار السجل التجاري الرسمي من وزارة التجارة.",
          bullets: [
            "حجز واعتماد الاسم التجاري وفق الأنظمة",
            "إصدار السجل التجاري وتحديد أنشطة ISIC بدقة",
            "تفعيل الغرفة التجارية وتعديلات السجل",
          ],
          authorities: ["وزارة التجارة", "الغرفة التجارية"],
          timeline: "٢–٥ أيام عمل",
        },
        {
          id: "vat-zatca",
          number: "03",
          category: "tax",
          title: "الضريبة والزكاة (ZATCA / VAT)",
          shortDesc:
            "التسجيل لدى هيئة الزكاة والضريبة والجمارك، إصدار شهادة ضريبة القيمة المضافة، وضمان الامتثال دون غرامات.",
          bullets: [
            "إنشاء الملف الضريبي والتسجيل في ضريبة القيمة المضافة",
            "تجهيز الإقرارات الضريبية والزكوية",
            "إرشادات الامتثال للفوترة الإلكترونية (المرحلة الثانية)",
          ],
          authorities: ["ZATCA"],
          timeline: "١–٣ أيام عمل",
        },
        {
          id: "qiwa-muqeem",
          number: "04",
          category: "compliance",
          title: "تفعيل منصتي قوى ومقيم",
          shortDesc:
            "تسجيل المنشأة في بوابات العمل والإقامة لتوظيف الكوادر، توثيق العقود، وإدارة التأشيرات والإقامات.",
          bullets: [
            "تسجيل المنشأة في منصة قوى وتوثيق عقود العمل",
            "تفعيل حساب مقيم لخدمات الإقامة والتأشيرات",
            "متابعة نسبة التوطين ونطاقات",
          ],
          authorities: ["قوى", "مقيم"],
          timeline: "٢–٤ أيام عمل",
        },
        {
          id: "gosi-mudad",
          number: "05",
          category: "compliance",
          title: "التأمينات الاجتماعية (GOSI) ومدد (WPS)",
          shortDesc:
            "التسجيل في التأمينات الاجتماعية ونظام حماية الأجور (مدد) لضمان صرف الرواتب بشكل نظامي.",
          bullets: [
            "تسجيل المنشأة والموظفين في التأمينات الاجتماعية",
            "إعداد منصة مدد وربط الحساب البنكي لحماية الأجور",
            "متابعة الالتزامات والاشتراكات الشهرية",
          ],
          authorities: ["GOSI", "مدد"],
          timeline: "١–٣ أيام عمل",
        },
        {
          id: "spl-pro",
          number: "06",
          category: "setup",
          title: "العنوان الوطني (SPL)، رخصة بلدي وخدمات التعقيب",
          shortDesc:
            "تسجيل العنوان الوطني عبر البريد السعودي (SPL)، استخراج رخصة بلدي البلدية، وخدمات التعقيب المباشرة في الرياض.",
          bullets: [
            "إصدار شهادة العنوان الوطني التجاري من سبل (SPL)",
            "استخراج رخصة بلدي (Balady) وتراخيص المقر التجاري",
            "متابعة ميدانية بالرياض وتسليم المستندات",
          ],
          authorities: ["SPL", "Balady"],
          timeline: "١–٣ أيام عمل",
        },
      ],
    },
    aboutSection: {
      eyebrow: "لماذا BUSINESS SUPPORT & SECURITY",
      title: "فريق واحد مسؤول في الرياض — من أول مستند حتى التشغيل الفعلي",
      subtitle:
        "تأسيس شركة في السعودية يتطلب ربط عدة بوابات حكومية مترابطة. أي خطأ في الأنشطة أو التراخيص قد يؤخر أعمالك لأشهر. نحن نحمي استثمارك بإجراءات موثوقة وشفافية كاملة.",
      imageBadgeTitle: "جميع الإجراءات معنا",
      imageBadgeSub: "الفوطة، الرياض · مكتب تأسيس متخصص",
      points: [
        "مكتب مباشر في حي الفوطة بالرياض — فريق حقيقي وتسليم موثوق",
        "إرشاد واضح خطوة بخطوة بالعربية، الإنجليزية، البنغالية، الهندية والأردية",
        "حماية كاملة من أخطاء الأنشطة التجارية والغرامات النظامية",
        "نقطة تواصل واحدة من MISA وCR حتى الضريبة، قوى، مقيم، GOSI، مدد، SPL وبلدي",
      ],
      ctaPrimary: "تعرف على فريقنا",
      ctaSecondary: "شاهد خطوات التأسيس",
    },
    comparison: {
      eyebrow: "مقارنة واضحة",
      title: "التأسيس بمفردك مقابل التأسيس مع Business Support & Security",
      subtitle: "تجنب رفض الطلبات، أخطاء السجل التجاري، والتأخيرات المكلفة.",
      colFeature: "الجانب الأساسي",
      colAlone: "بمفردك",
      colWithUs: "مع Business Support & Security",
      rows: [
        {
          label: "البوابات الحكومية",
          alone: "التعامل مع أكثر من ٩ بوابات بشكل منفصل ومتعب",
          withUs: "تسجيل وربط جميع البوابات بالترتيب الصحيح عبر فريق واحد",
        },
        {
          label: "الأنشطة والتراخيص",
          alone: "احتمال كبير لاختيار أكواد نشاط غير مناسبة أو نقص تصديقات",
          withUs: "مراجعة مسبقة للأنشطة بما يتوافق مع MISA ووزارة التجارة",
        },
        {
          label: "الامتثال والغرامات",
          alone: "فوات مواعيد ZATCA أو GOSI أو مدد مما يسبب غرامات وإيقاف خدمات",
          withUs: "تفعيل كامل لكل البوابات بعد السجل لتبدأ عملك بأمان",
        },
        {
          label: "الوقت والمتابعة",
          alone: "ضياع أسابيع بسبب الرفض المتكرر والملاحظات غير الواضحة",
          withUs: "خطة من ٥ خطوات مع تحديثات فورية عبر واتساب في كل مرحلة",
        },
        {
          label: "الوضوح والتواصل",
          alone: "صعوبات لغوية ووعود غير واضحة من وسطاء غير معتمدين",
          withUs: "نطاق عمل شفاف ودعم باللغات العربية والإنجليزية والبنغالية والهندية والأردية",
        },
      ],
    },
    processSection: {
      eyebrow: "كيف نعمل",
      title: "خارطة طريق من ٥ خطوات لتأسيس شركتك في السعودية",
      subtitle: "منهجية واضحة تنقلك من الفكرة إلى شركة سعودية عاملة وممتثلة بالكامل.",
      deliverableLabel: "المخرج",
      steps: [
        {
          number: "01",
          title: "استشارة مجانية وهيكلة الشركة",
          desc: "ندرس نموذج عملك، وضع الشركة الأم، ونحدد أنشطة السجل التجاري الدقيقة.",
          deliverable: "خطة تأسيس وقائمة متطلبات مخصصة",
        },
        {
          number: "02",
          title: "مستندات الشركة الأم والترجمة",
          desc: "نرشدك في تجهيز التصديقات المطلوبة والترجمة المعتمدة دون أخطاء.",
          deliverable: "ملف تقديم مكتمل ومعتمد",
        },
        {
          number: "03",
          title: "رخصة MISA وحجز الاسم",
          desc: "نقدم طلب وزارة الاستثمار (MISA) ونحجز الاسم التجاري المعتمد لشركتك.",
          deliverable: "رخصة المستثمر والاسم التجاري",
        },
        {
          number: "04",
          title: "السجل التجاري والغرفة التجارية",
          desc: "نصادق عقد التأسيس ونصدر السجل التجاري واشتراك الغرفة التجارية.",
          deliverable: "سجل تجاري رسمي وحساب غرفة تجارية",
        },
        {
          number: "05",
          title: "الضريبة، قوى، مقيم، GOSI، مدد، SPL وبلدي",
          desc: "نفعّل جميع البوابات الحكومية والضريبية والعمالية والبلدية لتعمل فوراً.",
          deliverable: "شركة سعودية جاهزة للتشغيل",
        },
      ],
      pitfallsTitle: "٣ أخطاء مكلفة نحمي رواد الأعمال منها",
      pitfallsSubtitle: "استناداً إلى حالات فعلية نعالجها يومياً في مكتبنا بالرياض.",
      pitfalls: [
        {
          title: "اختيار أنشطة سجل تجاري خاطئة",
          desc: "اختيار رمز ISIC غير مناسب قد يعطل فتح الحساب البنكي أو رخصة بلدي أو التأشيرات. نحدد الأنشطة الدقيقة من البداية.",
        },
        {
          title: "الاعتماد على وسطاء غير موثوقين",
          desc: "يخسر بعض المستثمرين أموالهم بسبب وعود غير نظامية. جميع تراخيصنا نظامية ١٠٠٪ وقابلة للتحقق عبر البوابات الرسمية.",
        },
        {
          title: "إهمال بوابات ما بعد السجل التجاري",
          desc: "إصدار السجل التجاري هو نصف الطريق فقط؛ عدم تفعيل ZATCA أو GOSI أو مدد أو SPL أو بلدي يسبب غرامات فورية.",
        },
      ],
    },
    audience: {
      eyebrow: "من نخدم",
      title: "مصمم لرواد الأعمال الطموحين الداخلين للسوق السعودي",
      cards: [
        {
          title: "المستثمرون الأجانب والشركات الأم",
          desc: "تأسيس شركة ذات مسؤولية محدودة أو فرع بملكية أجنبية ١٠٠٪ مع رخصة MISA وامتثال كامل.",
        },
        {
          title: "رواد الأعمال المقيمون والوافدون",
          desc: "إرشاد واضح وآمن بالعربية والإنجليزية والبنغالية والهندية والأردية لمشاريع التجارة والمقاولات والتقنية.",
        },
        {
          title: "الشركات القائمة في السعودية",
          desc: "لديك سجل تجاري بالفعل؟ نتولى ضريبة القيمة المضافة، قوى، مقيم، التأمينات، مدد، بلدي والتجديدات.",
        },
      ],
    },
    quoteSection: {
      eyebrow: "لنبدأ الآن",
      title: "اطلب استشارتك المجانية لتأسيس شركتك بالسعودية",
      subtitle:
        "شاركنا أهداف مشروعك وسيقوم مستشارونا بالرياض بالرد بالمتطلبات الدقيقة والجدول الزمني والتكلفة الشفافة.",
      callLabel: "اتصال مباشر",
      whatsappLabel: "استشارات واتساب",
      emailLabel: "البريد الإلكتروني",
      officeLabel: "مكتب الرياض",
      hoursLabel: "ساعات العمل",
      hoursValue: "متاح دائماً · استجابة سريعة عبر واتساب",
      formTitle: "احصل على عرض سعر مجاني",
      fields: {
        name: "الاسم الكامل",
        phone: "رقم الجوال / واتساب",
        email: "البريد الإلكتروني",
        nationality: "الجنسية / الدولة",
        service: "الخدمة الأساسية المطلوبة",
        message: "أخبرنا عن خطة عملك",
        namePlaceholder: "مثال: محمد طارق",
        phonePlaceholder: "+966 5X XXX XXXX",
        emailPlaceholder: "you@company.com",
        nationalityPlaceholder: "مثال: السعودية، باكستان، الهند، بنغلاديش",
        messagePlaceholder: "اذكر النشاط التجاري المطلوب، وهل توجد شركة أم، والمدة المستهدفة...",
      },
      submitBtn: "إرسال طلب العرض المجاني",
      whatsappSubmitNote: "تأكيد فوري + خيار الإرسال المباشر عبر واتساب",
      successTitle: "طلبك جاهز!",
      successDesc: "شكراً لك. اضغط أدناه لإرسال تفاصيل استفسارك مباشرة إلى واتساب للرد الفوري.",
      openWhatsappBtn: "إرسال مباشرة عبر واتساب",
      resetBtn: "إرسال طلب آخر",
    },
    aboutPage: {
      heroEyebrow: "عن BUSINESS SUPPORT & SECURITY",
      heroTitle: "شريكك الموثوق لنجاح الأعمال في المملكة العربية السعودية",
      heroSubtitle:
        "من مقرنا في حي الفوطة بالرياض، نساعد رواد الأعمال والمستثمرين الدوليين على تأسيس وحماية شركاتهم لدى كافة الجهات الحكومية السعودية.",
      missionTitle: "مبني على الثقة والدقة والأمان",
      missionDesc:
        "أسسنا Business Support and Security لنوفر مكتباً موثوقاً وشفافاً في الرياض يتولى جميع الإجراءات بدقة — من الشركة الأم ورخصة MISA إلى السجل التجاري والضريبة وقوى ومقيم وGOSI ومدد وSPL ورخصة بلدي.",
      valuesTitle: "مبادئ عملنا",
      values: [
        {
          title: "امتثال رسمي ١٠٠٪",
          desc: "تُنفذ جميع التراخيص والتسجيلات عبر القنوات الحكومية السعودية الرسمية بشفافية تامة.",
        },
        {
          title: "استشارات وقائية",
          desc: "ننبه عملاءنا مسبقاً لتجنب أخطاء الأنشطة والغرامات قبل حدوثها.",
        },
        {
          title: "مسؤولية شاملة",
          desc: "فريق واحد مسؤول يتابع معك من أول اتصال حتى التشغيل الكامل للشركة.",
        },
        {
          title: "تواصل ميسر وواضح",
          desc: "تواصل مباشر عبر واتساب وشرح مبسط بالعربية والإنجليزية والبنغالية والهندية والأردية.",
        },
      ],
      multilingualTitle: "دعم متعدد اللغات لرواد الأعمال",
      multilingualDesc:
        "سواء كنت تفضل التواصل بالعربية أو الإنجليزية أو البنغالية أو الهندية أو الأردية، يشرح لك مستشارونا بالرياض كل خطوة بوضوح تام.",
    },
    contactPage: {
      heroEyebrow: "تواصل مع مكتب الرياض",
      heroTitle: "ابدأ محادثة مشروعك السعودي اليوم",
      heroSubtitle:
        "راسلنا مباشرة على واتساب، اتصل بمكتبنا في الرياض، أو أرسل تفاصيل مشروعك عبر النموذج أدناه.",
      faqTitle: "الأسئلة الشائعة",
      faqs: [
        {
          q: "هل يمكن للمستثمر الأجنبي تملك ١٠٠٪ من الشركة في السعودية؟",
          a: "نعم، تتيح أنظمة وزارة الاستثمار (MISA) التملك الأجنبي بنسبة ١٠٠٪ في معظم الأنشطة التجارية والخدمية والصناعية والتقنية.",
        },
        {
          q: "هل أحتاج إلى شركة أم للحصول على رخصة MISA؟",
          a: "تتطلب رخصة MISA التجارية والخدمية القياسية وجود شركة أم قائمة خارج المملكة (عادة بعمر سنة فأكثر). نتحقق من أهليتك مجاناً في الاستشارة الأولى.",
        },
        {
          q: "ما هي البوابات التي تقومون بتفعيلها بعد السجل التجاري (CR)؟",
          a: "نفعل الغرفة التجارية، ZATCA (الضريبة والزكاة)، قوى، مقيم، التأمينات (GOSI)، مدد (حماية الأجور)، العنوان الوطني (SPL) ورخصة بلدي.",
        },
        {
          q: "ما هي سرعة بدء الإجراءات؟",
          a: "يمكنك البدء فوراً عبر واتساب (+966 55 036 6874) أو بزيارة مكتبنا في الفوطة بالرياض لمراجعة مستنداتك في نفس اليوم.",
        },
      ],
    },
    footer: {
      bio: "شريكك الموثوق لتأسيس الشركات والامتثال في السعودية. من الشركة الأم وMISA إلى حجز الاسم، CR، الضريبة، قوى، مقيم، GOSI، مدد، SPL وبلدي — جميع الإجراءات معنا.",
      quickLinks: "روابط سريعة",
      coreServices: "الخدمات الأساسية",
      advisoryDesk: "مكتب استشارات الرياض نشط",
      advisoryTitle: "ابدأ عملك في السعودية",
      advisoryDesc: "احصل على المتطلبات الدقيقة والجدول الزمني وعرض سعر شفاف من فريقنا بالرياض.",
      requestConsult: "استشارة مجانية",
      chatWhatsapp: "تحدث عبر واتساب",
      rights: "Business Support and Security. جميع الحقوق محفوظة.",
    },
  },
};
