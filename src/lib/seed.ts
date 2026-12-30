import { rawQuery } from "./db";
import { COMPANY, translations } from "./translations";
import { syncEnvSuperAdmin } from "./env-admin";

export async function seedDatabaseIfEmpty(): Promise<void> {
  // 1. Always sync and protect the primary Super Admin defined in .env
  await syncEnvSuperAdmin();

  // 2. Seed & Repair Core Services (all 6 core services in EN, BN, AR, HI, UR)
  {
    const enItems = translations.en.servicesSection.items;
    const bnItems = translations.bn.servicesSection.items;
    const arItems = translations.ar.servicesSection.items;
    const hiItems = translations.hi.servicesSection.items;
    const urItems = translations.ur.servicesSection.items;

    for (let i = 0; i < enItems.length; i++) {
      const en = enItems[i];
      const bn = bnItems[i] ?? en;
      const ar = arItems[i] ?? en;
      const hi = hiItems[i] ?? en;
      const ur = urItems[i] ?? en;

      const timelineJson = JSON.stringify({
        en: en.timeline,
        bn: bn.timeline,
        ar: ar.timeline,
        hi: hi.timeline,
        ur: ur.timeline,
      });
      const titleJson = JSON.stringify({
        en: en.title,
        bn: bn.title,
        ar: ar.title,
        hi: hi.title,
        ur: ur.title,
      });
      const shortDescJson = JSON.stringify({
        en: en.shortDesc,
        bn: bn.shortDesc,
        ar: ar.shortDesc,
        hi: hi.shortDesc,
        ur: ur.shortDesc,
      });
      const bulletsJson = JSON.stringify({
        en: en.bullets,
        bn: bn.bullets,
        ar: ar.bullets,
        hi: hi.bullets,
        ur: ur.bullets,
      });

      const existingSvc = await rawQuery<{
        id: string;
        title_i18n: Record<string, string>;
        short_desc_i18n: Record<string, string>;
      }>("SELECT id, title_i18n, short_desc_i18n FROM services WHERE slug = $1", [
        en.id,
      ]);

      if (existingSvc.length === 0) {
        await rawQuery(
          `INSERT INTO services (
            id, slug, number_label, category, sort_order, is_published,
            authorities, timeline_i18n, title_i18n, short_desc_i18n, full_desc_i18n, bullets_i18n, seo_meta
          ) VALUES ($1, $2, $3, $4, $5, TRUE, $6::jsonb, $7::jsonb, $8::jsonb, $9::jsonb, $10::jsonb, $11::jsonb, $12::jsonb)
          ON CONFLICT (slug) DO NOTHING`,
          [
            en.id,
            en.id,
            en.number,
            en.category,
            i + 1,
            JSON.stringify(en.authorities),
            timelineJson,
            titleJson,
            shortDescJson,
            shortDescJson,
            bulletsJson,
            JSON.stringify({
              title: `${en.title} | Business Support and Security`,
              description: en.shortDesc,
            }),
          ]
        );
      } else {
        const rowStr = JSON.stringify(existingSvc[0]);
        const hasMojibake = /à¤|à¦|à§|â€“|Ø§|Ù„/.test(rowStr);
        const missingLangs =
          !existingSvc[0].title_i18n?.bn || !existingSvc[0].title_i18n?.ar;
        if (hasMojibake || missingLangs) {
          await rawQuery(
            `UPDATE services
             SET timeline_i18n = $1::jsonb,
                 title_i18n = $2::jsonb,
                 short_desc_i18n = $3::jsonb,
                 full_desc_i18n = $4::jsonb,
                 bullets_i18n = $5::jsonb,
                 updated_at = NOW()
             WHERE id = $6`,
            [
              timelineJson,
              titleJson,
              shortDescJson,
              shortDescJson,
              bulletsJson,
              existingSvc[0].id,
            ]
          );
        }
      }
    }
  }

  // 3. Seed & Repair FAQs (EN, BN, AR, HI, UR)
  {
    const enFaqs = translations.en.contactPage.faqs;
    const bnFaqs = translations.bn.contactPage.faqs;
    const arFaqs = translations.ar.contactPage.faqs;
    const hiFaqs = translations.hi.contactPage.faqs;
    const urFaqs = translations.ur.contactPage.faqs;

    for (let i = 0; i < enFaqs.length; i++) {
      const faqId = `faq-${i + 1}`;
      const qJson = JSON.stringify({
        en: enFaqs[i].q,
        bn: bnFaqs[i]?.q ?? enFaqs[i].q,
        ar: arFaqs[i]?.q ?? enFaqs[i].q,
        hi: hiFaqs[i]?.q ?? enFaqs[i].q,
        ur: urFaqs[i]?.q ?? enFaqs[i].q,
      });
      const aJson = JSON.stringify({
        en: enFaqs[i].a,
        bn: bnFaqs[i]?.a ?? enFaqs[i].a,
        ar: arFaqs[i]?.a ?? enFaqs[i].a,
        hi: hiFaqs[i]?.a ?? enFaqs[i].a,
        ur: urFaqs[i]?.a ?? enFaqs[i].a,
      });

      const existingFaq = await rawQuery<{
        id: string;
        question_i18n: Record<string, string>;
      }>("SELECT id, question_i18n FROM faqs WHERE id = $1", [faqId]);

      if (existingFaq.length === 0) {
        await rawQuery(
          `INSERT INTO faqs (id, category, sort_order, is_published, question_i18n, answer_i18n)
           VALUES ($1, $2, $3, TRUE, $4::jsonb, $5::jsonb)`,
          [
            faqId,
            i < 2 ? "Licensing & MISA" : "Setup & Compliance",
            i + 1,
            qJson,
            aJson,
          ]
        );
      } else if (
        !existingFaq[0].question_i18n?.bn ||
        !existingFaq[0].question_i18n?.ar
      ) {
        await rawQuery(
          `UPDATE faqs SET question_i18n = $1::jsonb, answer_i18n = $2::jsonb, updated_at = NOW() WHERE id = $3`,
          [qJson, aJson, faqId]
        );
      }
    }
  }

  // 4. Seed Testimonials
  const testCountRows = await rawQuery<{ count: string | number }>(
    "SELECT COUNT(*) AS count FROM testimonials"
  );
  if (Number(testCountRows[0]?.count ?? 0) === 0) {
    const seedTestimonials = [
      {
        id: "test-1",
        clientName: "Tariq Mahmood",
        companyOrCountry: "Al-Noor Trading LLC · Pakistan",
        rating: 5,
        quote: {
          en: "Business Support and Security handled our MISA Investor License, CR, VAT, and Mudad setup in Riyadh with complete honesty and clear WhatsApp updates at every step.",
          hi: "Business Support and Security ने रियाद में हमारा MISA लाइसेंस, CR, VAT और Mudad सेटअप पूरी ईमानदारी और हर कदम पर स्पष्ट WhatsApp अपडेट के साथ पूरा किया।",
          ur: "Business Support and Security نے ریاض میں ہمارا MISA لائسنس، CR، VAT اور Mudad سیٹ اپ مکمل ایمانداری اور ہر قدم پر واضح واٹس ایپ اپ ڈیٹس کے ساتھ مکمل کیا۔",
        },
      },
      {
        id: "test-2",
        clientName: "Arjun Verma",
        companyOrCountry: "TechBridge KSA · India",
        rating: 5,
        quote: {
          en: "Before meeting their Al Futah team, we were confused about CR activity codes and Qiwa rules. They corrected our plan and got everything approved smoothly.",
          hi: "अल फुताह टीम से मिलने से पहले हम CR एक्टिविटी कोड और Qiwa नियमों को लेकर उलझन में थे। उन्होंने हमारा प्लान सही किया और सब कुछ सुचारू रूप से पास कराया।",
          ur: "الفوطہ ٹیم سے ملنے سے پہلے ہم CR ایکٹیویٹی کوڈز اور Qiwa قوانین کے حوالے سے الجھن میں تھے۔ انہوں نے ہمارا پلان درست کیا اور سب کچھ آسانی سے منظور کروایا۔",
        },
      },
      {
        id: "test-3",
        clientName: "Imran Hossain",
        companyOrCountry: "Riyadh Prime Contracting · Bangladesh",
        rating: 5,
        quote: {
          en: "Having one reliable Riyadh office manage our Parent Company documents, Chamber of Commerce, GOSI, Muqeem, and SPL saved us months of costly trial and error.",
          hi: "पैरेंट कंपनी दस्तावेजों से लेकर चैंबर, GOSI, Muqeem और SPL तक एक भरोसेमंद रियाद ऑफिस मिलने से हमारे महीनों का समय और पैसा बचा।",
          ur: "پیرنٹ کمپنی دستاویزات سے لے کر چیمبر، GOSI، Muqeem اور SPL تک ایک قابلِ اعتماد ریاض آفس ملنے سے ہمارا قیمتی وقت اور پیسہ بچا۔",
        },
      },
    ];

    for (const item of seedTestimonials) {
      await rawQuery(
        `INSERT INTO testimonials (id, client_name, company_or_country, rating, is_featured, is_published, quote_i18n)
         VALUES ($1, $2, $3, $4, TRUE, TRUE, $5::jsonb)`,
        [
          item.id,
          item.clientName,
          item.companyOrCountry,
          item.rating,
          JSON.stringify(item.quote),
        ]
      );
    }
  }

  // 5. Seed Blog & News Posts
  const postCountRows = await rawQuery<{ count: string | number }>(
    "SELECT COUNT(*) AS count FROM posts"
  );
  if (Number(postCountRows[0]?.count ?? 0) === 0) {
    const seedPosts = [
      {
        id: "post-1",
        slug: "100-percent-foreign-ownership-saudi-arabia-guide",
        category: "Licensing",
        coverImage: "/images/hero-riyadh.jpg",
        title: {
          en: "100% Foreign Ownership in Saudi Arabia: What Founders Need in 2026",
          hi: "सऊदी अरब में 100% विदेशी स्वामित्व: 2026 में संस्थापकों के लिए मुख्य बातें",
          ur: "سعودی عرب میں 100% غیر ملکی ملکیت: 2026 میں کاروباری حضرات کے لیے مکمل رہنمائی",
        },
        excerpt: {
          en: "Understand MISA investor license eligibility, parent company documentation, and how to establish a wholly foreign-owned company in Riyadh.",
          hi: "MISA इन्वेस्टर लाइसेंस पात्रता, पैरेंट कंपनी दस्तावेज़ और रियाद में 100% विदेशी स्वामित्व वाली कंपनी बनाने की प्रक्रिया समझें।",
          ur: "MISA انویسٹر لائسنس کی اہلیت، پیرنٹ کمپنی دستاویزات اور ریاض میں 100% غیر ملکی ملکیت والی کمپنی بنانے کا طریقہ سمجھیں۔",
        },
        content: {
          en: "Saudi Arabia Vision 2030 has opened unprecedented opportunities for foreign entrepreneurs to own 100% of their Saudi company across trading, contracting, technology, and professional services.\n\nTo start smoothly, your foreign parent company documents (Commercial Registration, Memorandum of Association, and recent audited financials) must be properly attested before MISA submission.\n\nOnce MISA issues your Investor License, the next milestones are Name Clearance, Commercial Registration (CR) with the Ministry of Commerce, Chamber of Commerce activation, and post-CR compliance portals including ZATCA (VAT), Qiwa, Muqeem, GOSI, Mudad, and SPL National Address.",
          hi: "सऊदी अरब के विज़न 2030 ने विदेशी उद्यमियों के लिए ट्रेडिंग, कॉन्ट्रैक्टिंग, टेक्नोलॉजी और सर्विस सेक्टर में 100% स्वामित्व वाली कंपनी बनाने के शानदार अवसर खोले हैं।\n\nसही शुरुआत के लिए MISA आवेदन से पहले आपकी पैरेंट कंपनी के दस्तावेज़ (CR, AoA और ऑडिटेड फाइनेंशियल) सही तरीके से अटेस्ट होने चाहिए।\n\nMISA इन्वेस्टर लाइसेंस मिलने के बाद Name Clearance, CR, चैंबर ऑफ कॉमर्स और ZATCA (VAT), Qiwa, Muqeem, GOSI, Mudad व SPL पोर्टल्स का पूरा सेटअप आवश्यक होता है।",
          ur: "سعودی عرب کے وژن 2030 نے غیر ملکی سرمایہ کاروں کے لیے ٹریڈنگ، کنٹریکٹنگ، ٹیکنالوجی اور سروس سیکٹرز میں 100% ملکیت والی کمپنی بنانے کے بہترین مواقع فراہم کیے ہیں۔\n\nکامیاب آغاز کے لیے MISA درخواست سے قبل آپ کی پیرنٹ کمپنی کی دستاویزات (CR، AoA اور آڈٹ شدہ مالیاتی رپورٹس) کی درست اٹیسٹیشن ضروری ہے۔\n\nMISA انویسٹر لائسنس کے اجرا کے بعد Name Clearance، CR، چیمبر آف کامرس اور ZATCA (VAT)، Qiwa، Muqeem، GOSI، Mudad اور SPL نیشنل ایڈریس کی مکمل رجسٹریشن کی جاتی ہے۔",
        },
      },
      {
        id: "post-2",
        slug: "3-mistakes-to-avoid-opening-company-saudi-arabia",
        category: "Compliance",
        coverImage: "/images/advisory-office.jpg",
        title: {
          en: "3 Mistakes to Avoid Before Opening Your Company in Saudi Arabia",
          hi: "सऊदी अरब में कंपनी खोलने से पहले इन 3 गलतियों से बचें",
          ur: "سعودی عرب میں کمپنی کھولنے سے پہلے ان 3 غلطیوں سے بچیں",
        },
        excerpt: {
          en: "Learn why picking wrong CR activity codes, skipping post-CR portal filings, or trusting unverified middlemen costs founders months of delays.",
          hi: "जानें कि गलत CR एक्टिविटी कोड चुनने, CR के बाद पोर्टल्स अधूरे छोड़ने या अनधिकृत एजेंटों पर भरोसा करने से कैसे नुकसान होता है।",
          ur: "جانیں کہ غلط CR ایکٹیویٹی کوڈ منتخب کرنے، CR کے بعد پورٹلز ادھورے چھوڑنے یا غیر تصدیق شدہ ایجنٹس سے کیسے نقصان ہوتا ہے۔",
        },
        content: {
          en: "1. Selecting Mismatched CR Activities: Every business activity in Saudi Arabia follows strict ISIC classification. Picking the wrong code can delay corporate bank account opening or Balady municipal permits.\n\n2. Stopping After Receiving the CR: Many founders think the job is finished once the CR arrives. In reality, missing ZATCA VAT, GOSI, Mudad, or SPL National Address registration triggers automatic administrative penalties.\n\n3. Working With Unverified Middlemen: Always work with an accountable Riyadh office where every license and portal credential is verifiable directly under your company name.",
          hi: "1. गलत CR एक्टिविटी चुनना: सऊदी अरब में हर बिज़नेस एक्टिविटी ISIC कोड से जुड़ी होती है। गलत कोड चुनने से बैंक अकाउंट और Balady परमिट अटक सकते हैं।\n\n2. सिर्फ CR लेकर रुक जाना: CR मिलना आधा काम है। ZATCA VAT, GOSI, Mudad और SPL रजिस्ट्रेशन न करने पर जुर्माना लग सकता है।\n\n3. अनधिकृत एजेंटों से बचना: हमेशा रियाद में विश्वसनीय और पारदर्शी एडवाइजरी डेस्क के साथ काम करें।",
          ur: "1. غلط CR ایکٹیویٹی کا انتخاب: سعودی عرب میں ہر کاروباری سرگرمی ISIC کوڈ کے تحت آتی ہے۔ غلط کوڈ سے بینک اکاؤنٹ اور بلدیہ پرمٹ میں رکاوٹ آتی ہے۔\n\n2. صرف CR ملنے پر رک جانا: CR صرف آدھا مرحلہ ہے۔ ZATCA VAT، GOSI، Mudad اور SPL رجسٹریشن نہ کرانے پر جرمانے لگ سکتے ہیں۔\n\n3. غیر تصدیق شدہ ایجنٹس سے بچنا: ہمیشہ ریاض کے ایک ذمہ دار اور شفاف ایڈوائزری ڈیسک کے ساتھ کام کریں۔",
        },
      },
      {
        id: "post-3",
        slug: "post-cr-checklist-vat-qiwa-muqeem-gosi-mudad-spl",
        category: "Portals Guide",
        coverImage: "/images/hero-riyadh.jpg",
        title: {
          en: "Post-CR Essential Checklist: VAT, Qiwa, Muqeem, GOSI, Mudad & SPL",
          hi: "CR के बाद ज़रूरी चेकलिस्ट: VAT, Qiwa, Muqeem, GOSI, Mudad और SPL",
          ur: "CR کے بعد لازمی چیک لسٹ: VAT، Qiwa، Muqeem، GOSI، Mudad اور SPL",
        },
        excerpt: {
          en: "A clear breakdown of every mandatory Saudi government portal required after Commercial Registration so your company can hire staff and invoice clients.",
          hi: "CR मिलने के बाद आवश्यक हर सऊदी सरकारी पोर्टल की पूरी जानकारी ताकि आप स्टाफ रख सकें और वैध रूप से काम कर सकें।",
          ur: "CR ملنے کے بعد ضروری ہر سعودی سرکاری پورٹل کی تفصیل تاکہ آپ عملہ بھرتی کر سکیں اور قانونی طور پر کام شروع کر سکیں۔",
        },
        content: {
          en: "Once your Commercial Registration (CR) is issued by the Ministry of Commerce, your company must activate six essential government portals before operating at full capacity:\n\n• ZATCA (Tax & VAT): Register your taxpayer profile and e-invoicing readiness.\n• Qiwa: Manage employment contracts and Saudization (Nitaqat) status.\n• Muqeem: Handle investor and employee Iqama, exit/re-entry, and visa services.\n• GOSI: Register employer and staff social insurance.\n• Mudad: Activate Wage Protection System (WPS) payroll compliance.\n• SPL National Address: Register your official business physical address with Saudi Post.",
          hi: "वाणिज्य मंत्रालय से CR जारी होने के बाद आपकी कंपनी को इन 6 मुख्य पोर्टल्स को सक्रिय करना आवश्यक है:\n\n• ZATCA (टैक्स और VAT): टैक्सपेयर प्रोफाइल और ई-इनवॉइसिंग तैयारी।\n• Qiwa: डिजिटल कॉन्ट्रैक्ट और सऊदीकरण (निताक़ात) प्रबंधन।\n• Muqeem: इकामा और वीज़ा सेवाओं का प्रबंधन।\n• GOSI: सामाजिक बीमा रजिस्ट्रेशन।\n• Mudad: वेतन सुरक्षा प्रणाली (WPS) पेरोल कम्प्लायंस।\n• SPL नेशनल एड्रेस: आधिकारिक व्यावसायिक पता पंजीकरण।",
          ur: "وزارتِ تجارت سے CR جاری ہونے کے بعد آپ کی کمپنی کو ان 6 اہم پورٹلز کو فعال کرنا ضروری ہے:\n\n• ZATCA (ٹیکس اور VAT): ٹیکس پیئر پروفائل اور ای-انوائسنگ تیاری۔\n• Qiwa: ملازمت کے معاہدے اور نطاقات کی نگرانی۔\n• Muqeem: اقامہ اور ویزا سروسز کا انتظام۔\n• GOSI: سوشل انشورنس رجسٹریشن۔\n• Mudad: ویج پروٹیکشن سسٹم (WPS) پے رول کمپلائنس۔\n• SPL نیشنل ایڈریس: سرکاری کاروباری پتے کی رجسٹریشن۔",
        },
      },
    ];

    for (const p of seedPosts) {
      await rawQuery(
        `INSERT INTO posts (id, slug, category, cover_image, is_published, title_i18n, excerpt_i18n, content_i18n, seo_meta)
         VALUES ($1, $2, $3, $4, TRUE, $5::jsonb, $6::jsonb, $7::jsonb, $8::jsonb)
         ON CONFLICT (slug) DO NOTHING`,
        [
          p.id,
          p.slug,
          p.category,
          p.coverImage,
          JSON.stringify(p.title),
          JSON.stringify(p.excerpt),
          JSON.stringify(p.content),
          JSON.stringify({
            title: `${p.title.en} | Business Support and Security`,
            description: p.excerpt.en,
          }),
        ]
      );
    }
  }

  // 6. Seed 1 Sample Dynamic Landing Page (/p/saudi-investor-package)
  const pageCountRows = await rawQuery<{ count: string | number }>(
    "SELECT COUNT(*) AS count FROM pages"
  );
  if (Number(pageCountRows[0]?.count ?? 0) === 0) {
    await rawQuery(
      `INSERT INTO pages (
        id, slug, template, is_published, title_i18n, subtitle_i18n, hero_image, cta_label_i18n, cta_href, sections_i18n, seo_meta
      ) VALUES ($1, $2, 'landing', TRUE, $3::jsonb, $4::jsonb, $5, $6::jsonb, '/book', $7::jsonb, $8::jsonb)
      ON CONFLICT (slug) DO NOTHING`,
      [
        "page-investor-pkg",
        "saudi-investor-package",
        JSON.stringify({
          en: "Complete Saudi Investor License & Company Formation Package",
          hi: "पूर्ण सऊदी इन्वेस्टर लाइसेंस और कंपनी फॉर्मेशन पैकेज",
          ur: "مکمل سعودی انویسٹر لائسنس اور کمپنی فارمیشن پیکیج",
        }),
        JSON.stringify({
          en: "Launch your 100% foreign-owned Saudi LLC in Riyadh with MISA, CR, VAT, Qiwa, Muqeem, GOSI, Mudad, and SPL handled end-to-end.",
          hi: "रियाद में MISA, CR, VAT, Qiwa, Muqeem, GOSI, Mudad और SPL के पूर्ण समाधान के साथ अपनी 100% विदेशी स्वामित्व वाली कंपनी शुरू करें।",
          ur: "ریاض میں MISA، CR، VAT، Qiwa، Muqeem، GOSI، Mudad اور SPL کی مکمل سروس کے ساتھ اپنی 100% غیر ملکی ملکیت والی کمپنی شروع کریں۔",
        }),
        "/images/hero-riyadh.jpg",
        JSON.stringify({
          en: "Book Free Consultation",
          hi: "फ्री कंसल्टेशन बुक करें",
          ur: "مفت مشاورت بک کریں",
        }),
        JSON.stringify({
          en: [
            {
              heading: "What Is Included in This Package",
              body: "We manage your entire journey from Parent Company document review and MISA Investor License application through Name Clearance, Commercial Registration (CR), Chamber of Commerce, ZATCA VAT, Qiwa, Muqeem, GOSI, Mudad, and SPL National Address.",
            },
            {
              heading: "Dedicated Riyadh Advisory & Multilingual Clarity",
              body: "Receive milestone updates via WhatsApp in English, Hindi, or Urdu directly from our Al Futah, Riyadh desk with zero hidden steps.",
            },
          ],
          hi: [
            {
              heading: "इस पैकेज में क्या शामिल है",
              body: "हम पैरेंट कंपनी दस्तावेज़ जांच और MISA लाइसेंस से लेकर Name Clearance, CR, चैंबर, ZATCA VAT, Qiwa, Muqeem, GOSI, Mudad और SPL तक पूरा सेटअप संभालते हैं।",
            },
          ],
          ur: [
            {
              heading: "اس پیکیج میں کیا شامل ہے",
              body: "ہم پیرنٹ کمپنی کی دستاویزات اور MISA لائسنس سے لے کر Name Clearance، CR، چیمبر، ZATCA VAT، Qiwa، Muqeem، GOSI، Mudad اور SPL تک مکمل سیٹ اپ سنبھالتے ہیں۔",
            },
          ],
        }),
        JSON.stringify({
          title: "Saudi Investor Package | Business Support and Security",
          description:
            "All-in-one Saudi Arabia foreign company formation package from MISA to CR and post-CR compliance.",
        }),
      ]
    );
  }

  // 7. Seed Global Site Settings
  const settingsCountRows = await rawQuery<{ count: string | number }>(
    "SELECT COUNT(*) AS count FROM site_settings"
  );
  if (Number(settingsCountRows[0]?.count ?? 0) === 0) {
    const defaultSettings: Record<string, unknown> = {
      contact: {
        companyName: COMPANY.name,
        phoneDisplay: COMPANY.phoneDisplay,
        whatsappDisplay: COMPANY.whatsappDisplay,
        whatsappNumber: COMPANY.whatsappNumber,
        email: COMPANY.email,
        address: COMPANY.address,
        hours: "Always Open · Riyadh Advisory Desk",
        socials: COMPANY.socials,
      },
      appearance: {
        heroImage: "/images/hero-riyadh.jpg",
        advisoryImage: "/images/advisory-office.jpg",
        logoUrl: "/images/logo-mark.png",
        heroHeadlineEn: "Start Your Business in Saudi Arabia",
        heroSubtitleEn:
          "Your trusted partner for end-to-end company formation in Saudi Arabia. From Parent Company & MISA to Name Clearance, CR, VAT, Qiwa, Muqeem, GOSI, Mudad & SPL — all procedures, handled with us.",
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
        provider: "builtin", // "builtin" | "tawk" | "crisp"
        tawkPropertyId: "",
        tawkWidgetId: "",
        crispWebsiteId: "",
        welcomeMessage:
          "Welcome to Business Support & Security (Riyadh). Ask us about MISA, CR, VAT, Qiwa, or book a consultation!",
      },
    };

    for (const [key, value] of Object.entries(defaultSettings)) {
      await rawQuery(
        `INSERT INTO site_settings (key, value) VALUES ($1, $2::jsonb)
         ON CONFLICT (key) DO NOTHING`,
        [key, JSON.stringify(value)]
      );
    }
  }

  // 8. Seed initial Media Assets
  const mediaCountRows = await rawQuery<{ count: string | number }>(
    "SELECT COUNT(*) AS count FROM media_assets"
  );
  if (Number(mediaCountRows[0]?.count ?? 0) === 0) {
    const initialMedia = [
      {
        id: "media-hero",
        filename: "hero-riyadh.jpg",
        url: "/images/hero-riyadh.jpg",
        alt: "Riyadh Kingdom Centre Skyline at Twilight",
        folder: "banners",
        mime: "image/jpeg",
        size: 668065,
      },
      {
        id: "media-advisory",
        filename: "advisory-office.jpg",
        url: "/images/advisory-office.jpg",
        alt: "Business Support and Security Riyadh Advisory Meeting",
        folder: "office",
        mime: "image/jpeg",
        size: 617118,
      },
      {
        id: "media-logo",
        filename: "logo.jpg",
        url: "/images/logo.jpg",
        alt: "Business Support and Security BS Logo",
        folder: "branding",
        mime: "image/jpeg",
        size: 42000,
      },
    ];

    for (const m of initialMedia) {
      await rawQuery(
        `INSERT INTO media_assets (id, filename, url, alt_text, folder, mime_type, size_bytes)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [m.id, m.filename, m.url, m.alt, m.folder, m.mime, m.size]
      );
    }
  }

  const storyCountRows = await rawQuery<{ count: string | number }>(
    "SELECT COUNT(*) AS count FROM success_stories"
  );
  if (Number(storyCountRows[0]?.count ?? 0) === 0) {
    const initialStories = [
      {
        id: "story-misa-14days",
        slug: "foreign-engineering-firm-misa-setup",
        clientName: "Tariq Al-Mansoor",
        companyName: "Al-Mansoor Engineering & Contracting",
        sector: "Engineering & Construction",
        location: "Riyadh, Saudi Arabia",
        coverImage: "/images/hero-riyadh.jpg",
        timeline: "14 Days",
        sortOrder: 1,
        title: {
          en: "100% Foreign-Owned Engineering Firm Licensed in 14 Days",
          bn: "১৪ দিনে ১০০% বিদেশি মালিকানাধীন ইঞ্জিনিয়ারিং কোম্পানির লাইসেন্স সম্পন্ন",
          ar: "ترخيص شركة هندسية مملوكة للأجانب بالكامل خلال 14 يوماً",
          hi: "14 दिनों में 100% विदेशी स्वामित्व वाली इंजीनियरिंग कंपनी का लाइसेंस",
          ur: "14 دنوں میں 100% غیر ملکی ملکیت والی انجینئرنگ کمپنی کا لائسنس",
        },
        challenge: {
          en: "The investor needed urgent MISA investment licensing, parent-company attestation, Commercial Registration (CR), and Chamber of Commerce activation before a major Riyadh tender deadline.",
          bn: "বিনিয়োগকারীর রিয়াদের বড় টেন্ডারের আগে দ্রুত MISA লাইসেন্স, প্যারেন্ট কোম্পানি অ্যাটেস্টেশন, CR এবং চেম্বার অব কমার্স অ্যাক্টিভেশন প্রয়োজন ছিল।",
          ar: "احتاج المستثمر إلى ترخيص وزارة الاستثمار والسجل التجاري وتفعيل الغرفة التجارية بشكل عاجل قبل موعد مناقصة كبرى في الرياض.",
          hi: "निवेशक को रियाद टेंडर की समय-सीमा से पहले तत्काल MISA लाइसेंस, CR और चैंबर ऑफ कॉमर्स सक्रियण की आवश्यकता थी।",
          ur: "سرمایہ کار کو ریاض ٹینڈر کی آخری تاریخ سے پہلے فوری MISA لائسنس، CR اور چیمبر آف کامرس کی ضرورت تھی۔",
        },
        solution: {
          en: "Our Riyadh advisory desk handled document attestation, MISA filing, trade name reservation, CR issuance, and SPL National Address registration in parallel tracks.",
          bn: "আমাদের রিয়াদ অ্যাডভাইজরি ডেস্ক ডকুমেন্ট অ্যাটেস্টেশন, MISA আবেদন, নাম ক্লিয়ারেন্স, CR ও SPL ন্যাশনাল অ্যাড্রেস সমান্তরালভাবে সম্পন্ন করে।",
          ar: "تولى فريقنا في الرياض تصديق المستندات وتقديم طلب وزارة الاستثمار وحجز الاسم وإصدار السجل التجاري والعنوان الوطني بالتوازي.",
          hi: "हमारी रियाद टीम ने दस्तावेज़ सत्यापन, MISA फाइलिंग, CR और SPL नेशनल एड्रेस को समानांतर रूप से पूरा किया।",
          ur: "ہماری ریاض ٹیم نے دستاویزات کی تصدیق، MISA درخواست، CR اور SPL نیشنل ایڈریس بیک وقت مکمل کیے۔",
        },
        outcome: {
          en: "The company obtained its MISA license, CR, ZATCA VAT certificate, and corporate bank onboarding readiness in just 14 business days.",
          bn: "মাত্র ১৪ কর্মদিবসে কোম্পানিটি MISA লাইসেন্স, CR, ZATCA ভ্যাট সার্টিফিকেট ও ব্যাংক অ্যাকাউন্ট প্রস্তুতি সম্পন্ন করে।",
          ar: "حصلت الشركة على ترخيص وزارة الاستثمار والسجل التجاري وشهادة ضريبة القيمة المضافة خلال 14 يوم عمل فقط.",
          hi: "कंपनी ने केवल 14 कार्य दिवसों में MISA लाइसेंस, CR और ZATCA VAT प्रमाणपत्र प्राप्त किया।",
          ur: "کمپنی نے صرف 14 کاروباری دنوں میں MISA لائسنس، CR اور ZATCA VAT سرٹیفکیٹ حاصل کر لیا۔",
        },
        metrics: [
          { label: "License & CR Timeline", value: "14 Days" },
          { label: "Foreign Ownership", value: "100%" },
          { label: "Compliance Score", value: "100%" },
        ],
      },
      {
        id: "story-zatca-compliance",
        slug: "retail-chain-zatca-vat-restructuring",
        clientName: "Imran Siddiqui",
        companyName: "Crescent Supply & Logistics",
        sector: "Logistics & Trading",
        location: "Jeddah & Riyadh",
        coverImage: "/images/advisory-office.jpg",
        timeline: "10 Days",
        sortOrder: 2,
        title: {
          en: "Zero-Penalty ZATCA VAT & E-Invoicing Restructuring",
          bn: "জরিমানা ছাড়াই ZATCA ভ্যাট ও ই-ইনভয়েসিং কমপ্লায়েন্স সমাধান",
          ar: "إعادة هيكلة ضريبة القيمة المضافة والفوترة الإلكترونية بدون غرامات",
          hi: "बिना जुर्माने के ZATCA VAT और ई-इनवॉइसिंग अनुपालन",
          ur: "بغیر جرمانے کے ZATCA VAT اور ای انوائسنگ کی تکمیل",
        },
        challenge: {
          en: "Rapid expansion across multiple branches caused delayed VAT filings and mismatched ZATCA Phase-2 e-invoicing integration.",
          bn: "একাধিক শাখায় দ্রুত ব্যবসার ফলে ভ্যাট রিটার্ন ও ZATCA ফেজ-২ ই-ইনভয়েসিংয়ে জটিলতা তৈরি হয়েছিল।",
          ar: "أدى التوسع السريع إلى تأخر الإقرارات الضريبية وعدم توافق الفوترة الإلكترونية المرحلة الثانية.",
          hi: "तेजी से विस्तार के कारण VAT फाइलिंग और ZATCA फेज-2 ई-इनवॉइसिंग में देरी हो रही थी।",
          ur: "تیز توسیع کے باعث VAT فائلنگ اور ZATCA فیز-2 ای انوائسنگ میں تاخیر ہو رہی تھی۔",
        },
        solution: {
          en: "Our Tax & ZATCA specialists audited 12 months of ledgers, reconciled returns, and configured compliant ZATCA Phase-2 invoicing.",
          bn: "আমাদের ট্যাক্স ও ZATCA বিশেষজ্ঞরা ১২ মাসের হিসাব অডিট করে নির্ভুল রিটার্ন এবং ফেজ-২ ই-ইনভয়েসিং সেটআপ করেন।",
          ar: "قام خبراء الضرائب لدينا بمراجعة 12 شهراً من السجلات وتوفيق الإقرارات وتفعيل الفوترة الإلكترونية.",
          hi: "हमारे टैक्स विशेषज्ञों ने 12 महीनों के खातों का ऑडिट कर ZATCA फेज-2 इनवॉइसिंग सेटअप किया।",
          ur: "ہمارے ٹیکس ماہرین نے 12 ماہ کے کھاتوں کا آڈٹ کر کے ZATCA فیز-2 انوائسنگ سیٹ اپ کی۔",
        },
        outcome: {
          en: "Achieved 100% on-time ZATCA filings and eliminated compliance penalty risks across all branches.",
          bn: "সব শাখায় শতভাগ সময়মতো ZATCA রিটার্ন দাখিল নিশ্চিত হয়েছে এবং জরিমানার ঝুঁকি দূর হয়েছে।",
          ar: "تحقيق التزام كامل في مواعيد الإقرارات الضريبية وإزالة مخاطر الغرامات.",
          hi: "सभी शाखाओं में 100% समय पर ZATCA फाइलिंग सुनिश्चित हुई।",
          ur: "تمام شاخوں میں 100% بروقت ZATCA فائلنگ یقینی بنائی گئی۔",
        },
        metrics: [
          { label: "Audit & Setup", value: "10 Days" },
          { label: "Penalties Avoided", value: "100%" },
          { label: "Branches Covered", value: "4 Cities" },
        ],
      },
      {
        id: "story-qiwa-pro-scaling",
        slug: "workforce-qiwa-muqeem-gosi-automation",
        clientName: "Faisal Al-Harbi",
        companyName: "Horizon Facility Services",
        sector: "Facility Management",
        location: "Al Futah, Riyadh",
        coverImage: "/images/hero-process.jpg",
        timeline: "7 Days",
        sortOrder: 3,
        title: {
          en: "Full Qiwa, Muqeem, GOSI & Mudad Workforce Automation",
          bn: "Qiwa, Muqeem, GOSI ও Mudad ওয়ার্কফোর্স অটোমেশন",
          ar: "أتمتة شؤون الموظفين عبر قوى ومقيم والتأمينات ومدد",
          hi: "Qiwa, Muqeem, GOSI और Mudad कार्यबल स्वचालन",
          ur: "Qiwa، Muqeem، GOSI اور Mudad ورک فورس آٹومیشن",
        },
        challenge: {
          en: "Onboarding 45 technical staff required synchronized Qiwa contracts, Muqeem visa renewals, GOSI registration, and Mudad WPS payroll.",
          bn: "৪৫ জন টেকনিক্যাল কর্মী অনবোর্ডিংয়ের জন্য Qiwa চুক্তি, Muqeem, GOSI ও Mudad পেরোল সমন্বয় জরুরি ছিল।",
          ar: "تطلب توظيف 45 فنياً توثيق عقود قوى وتجديدات مقيم والتسجيل في التأمينات ونظام مدد.",
          hi: "45 कर्मचारियों की ऑनबोर्डिंग के लिए Qiwa, Muqeem, GOSI और Mudad पेरोल का समन्वय आवश्यक था।",
          ur: "45 ملازمین کی آن بورڈنگ کے لیے Qiwa، Muqeem، GOSI اور Mudad پے رول کی ہم آہنگی درکار تھی۔",
        },
        solution: {
          en: "Our PRO & Labor Compliance unit unified all four government portals and established automated monthly WPS payroll compliance.",
          bn: "আমাদের PRO ও লেবার কমপ্লায়েন্স টিম চারটি সরকারি পোর্টাল একত্রে সেটআপ করে মাসিক WPS পেরোল সিস্টেম চালু করে।",
          ar: "قامت وحدة العلاقات الحكومية لدينا بربط البوابات الأربع وتأسيس نظام حماية الأجور الشهري.",
          hi: "हमारी PRO टीम ने चारों सरकारी पोर्टल एकीकृत कर मासिक WPS पेरोल अनुपालन स्थापित किया।",
          ur: "ہماری PRO ٹیم نے چاروں سرکاری پورٹلز کو یکجا کر کے ماہانہ WPS پے رول نظام قائم کیا۔",
        },
        outcome: {
          en: "All 45 employees onboarded cleanly with Green Nitaqat status maintained.",
          bn: "৪৫ জন কর্মীর অনবোর্ডিং সম্পন্ন হয়েছে এবং কোম্পানির গ্রিন নিতাকাত স্ট্যাটাস বজায় রয়েছে।",
          ar: "تم استقدام وتوظيف 45 موظفاً بنجاح مع الحفاظ على النطاق الأخضر.",
          hi: "सभी 45 कर्मचारियों की ऑनबोर्डिंग ग्रीन निताकत स्टेटस के साथ पूरी हुई।",
          ur: "تمام 45 ملازمین کی آن بورڈنگ گرین نطاقات اسٹیٹس کے ساتھ مکمل ہوئی۔",
        },
        metrics: [
          { label: "Staff Onboarded", value: "45+" },
          { label: "Nitaqat Status", value: "Green" },
          { label: "Portal Sync", value: "7 Days" },
        ],
      },
    ];

    for (const s of initialStories) {
      await rawQuery(
        `INSERT INTO success_stories
         (id, slug, client_name, company_name, sector, location, cover_image, timeline, sort_order, is_featured, is_published, title_i18n, challenge_i18n, solution_i18n, outcome_i18n, metrics_json)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE, TRUE, $10::jsonb, $11::jsonb, $12::jsonb, $13::jsonb, $14::jsonb)`,
        [
          s.id,
          s.slug,
          s.clientName,
          s.companyName,
          s.sector,
          s.location,
          s.coverImage,
          s.timeline,
          s.sortOrder,
          JSON.stringify(s.title),
          JSON.stringify(s.challenge),
          JSON.stringify(s.solution),
          JSON.stringify(s.outcome),
          JSON.stringify(s.metrics),
        ]
      );
    }
  }

  const teamCountRows = await rawQuery<{ count: string | number }>(
    "SELECT COUNT(*) AS count FROM team_members"
  );
  if (Number(teamCountRows[0]?.count ?? 0) === 0) {
    const initialTeam = [
      {
        id: "team-founder",
        name: "Md. Ashadujjaman",
        department: "Leadership",
        photoUrl: "/images/advisory-office.jpg",
        email: "businesssupportsecu@gmail.com",
        phone: "+966 56 721 2193",
        linkedinUrl: "",
        sortOrder: 1,
        role: {
          en: "Managing Director & Lead Business Consultant",
          bn: "ম্যানেজিং ডিরেক্টর ও লিড বিজনেস কনসালট্যান্ট",
          ar: "المدير العام ومستشار تأسيس الأعمال الأول",
          hi: "प्रबंध निदेशक और प्रमुख व्यवसाय सलाहकार",
          ur: "منیجنگ ڈائریکٹر اور لیڈ بزنس کنسلٹنٹ",
        },
        bio: {
          en: "Leads foreign investment structuring, MISA licensing, and executive government liaison across Riyadh and major KSA economic hubs.",
          bn: "রিয়াদ ও সৌদি আরবের প্রধান বাণিজ্যিক অঞ্চলে বিদেশি বিনিয়োগ, MISA লাইসেন্সিং এবং সরকারি লিয়াজোঁ পরিচালনা করেন।",
          ar: "يقود هيكلة الاستثمار الأجنبي وتراخيص وزارة الاستثمار والتنسيق التنفيذي في الرياض.",
          hi: "रियाद और प्रमुख केएसए केंद्रों में विदेशी निवेश, MISA लाइसेंसिंग और सरकारी समन्वय का नेतृत्व करते हैं।",
          ur: "ریاض اور سعودی عرب کے بڑے کاروباری مراکز میں غیر ملکی سرمایہ کاری اور MISA لائسنسنگ کی قیادت کرتے ہیں۔",
        },
      },
      {
        id: "team-setup",
        name: "Khalid Al-Otaibi",
        department: "Business Setup",
        photoUrl: "/images/hero-about.jpg",
        email: "businesssupportsecu@gmail.com",
        phone: "+966 55 036 6874",
        linkedinUrl: "",
        sortOrder: 2,
        role: {
          en: "Senior Company Formation & CR Specialist",
          bn: "সিনিয়র কোম্পানি ফরমেশন ও CR বিশেষজ্ঞ",
          ar: "أخصائي أول تأسيس الشركات والسجل التجاري",
          hi: "वरिष्ठ कंपनी गठन और CR विशेषज्ञ",
          ur: "سینئر کمپنی فارمیشن اور CR ماہر",
        },
        bio: {
          en: "Specializes in Trade Name Clearance, Articles of Association, Chamber of Commerce registration, and fast-track CR issuance.",
          bn: "ট্রেড নেম ক্লিয়ারেন্স, আর্টিকেলস অব অ্যাসোসিয়েশন, চেম্বার রেজিস্ট্রেশন ও দ্রুত CR ইস্যুতে বিশেষজ্ঞ।",
          ar: "متخصص في حجز الأسماء التجارية وعقود التأسيس والغرفة التجارية وإصدار السجل التجاري السريع.",
          hi: "ट्रेड नाम मंजूरी, चैंबर ऑफ कॉमर्स पंजीकरण और त्वरित CR जारी करने में विशेषज्ञ।",
          ur: "ٹریڈ نیم کلیئرنس، چیمبر آف کامرس رجسٹریشن اور فوری CR اجرا کے ماہر ہیں۔",
        },
      },
      {
        id: "team-tax",
        name: "Nadia Al-Qahtani",
        department: "Tax & ZATCA",
        photoUrl: "/images/hero-services.jpg",
        email: "businesssupportsecu@gmail.com",
        phone: "+966 56 721 2193",
        linkedinUrl: "",
        sortOrder: 3,
        role: {
          en: "Head of VAT, ZATCA & Corporate Compliance",
          bn: "ভ্যাট, ZATCA ও কর্পোরেট কমপ্লায়েন্স প্রধান",
          ar: "رئيسة قسم ضريبة القيمة المضافة والزكاة والالتزام",
          hi: "VAT, ZATCA और कॉर्पोरेट अनुपालन प्रमुख",
          ur: "VAT، ZATCA اور کارپوریٹ کمپلائنس کی سربراہ",
        },
        bio: {
          en: "Oversees VAT registration, ZATCA Phase-2 e-invoicing readiness, Zakat filings, and ongoing financial compliance audits.",
          bn: "ভ্যাট রেজিস্ট্রেশন, ZATCA ফেজ-২ ই-ইনভয়েসিং, যাকাত রিটার্ন এবং আর্থিক কমপ্লায়েন্স অডিট তদারকি করেন।",
          ar: "تشرف على التسجيل الضريبي والفوترة الإلكترونية المرحلة الثانية وإقرارات الزكاة والتدقيق المالي.",
          hi: "VAT पंजीकरण, ZATCA फेज-2 ई-इनवॉइसिंग और वित्तीय अनुपालन ऑडिट की देखरेख करती हैं।",
          ur: "VAT رجسٹریشن، ZATCA فیز-2 ای انوائسنگ اور مالیاتی کمپلائنس آڈٹ کی نگرانی کرتی ہیں۔",
        },
      },
      {
        id: "team-pro",
        name: "Salman Rahman",
        department: "PRO & Government Relations",
        photoUrl: "/images/hero-process.jpg",
        email: "businesssupportsecu@gmail.com",
        phone: "+966 55 036 6874",
        linkedinUrl: "",
        sortOrder: 4,
        role: {
          en: "PRO, Qiwa, Muqeem & Labor Portal Officer",
          bn: "PRO, Qiwa, Muqeem ও লেবার পোর্টাল অফিসার",
          ar: "مسؤول العلاقات الحكومية وبوابات قوى ومقيم والعمل",
          hi: "PRO, Qiwa, Muqeem और श्रम पोर्टल अधिकारी",
          ur: "PRO، Qiwa، Muqeem اور لیبر پورٹل آفیسر",
        },
        bio: {
          en: "Manages daily Qiwa, Muqeem, GOSI, Mudad WPS payroll, Balady municipality licenses, and SPL National Address filings.",
          bn: "দৈনন্দিন Qiwa, Muqeem, GOSI, Mudad WPS পেরোল, বালাদি মিউনিসিপ্যাল লাইসেন্স এবং SPL ন্যাশনাল অ্যাড্রেস পরিচালনা করেন।",
          ar: "يدير يومياً بوابات قوى ومقيم والتأمينات ومدد وتراخيص بلدي والعنوان الوطني سبل.",
          hi: "दैनिक Qiwa, Muqeem, GOSI, Mudad WPS पेरोल, Balady और SPL राष्ट्रीय पता प्रक्रिया संभालते हैं।",
          ur: "روزمرہ Qiwa، Muqeem، GOSI، Mudad WPS پے رول، بلدی لائسنس اور SPL نیشنل ایڈریس سنبھالتے ہیں۔",
        },
      },
    ];

    for (const tm of initialTeam) {
      await rawQuery(
        `INSERT INTO team_members
         (id, name, department, photo_url, email, phone, linkedin_url, sort_order, is_featured, is_published, role_i18n, bio_i18n)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE, TRUE, $9::jsonb, $10::jsonb)`,
        [
          tm.id,
          tm.name,
          tm.department,
          tm.photoUrl,
          tm.email,
          tm.phone,
          tm.linkedinUrl,
          tm.sortOrder,
          JSON.stringify(tm.role),
          JSON.stringify(tm.bio),
        ]
      );
    }
  }
}
