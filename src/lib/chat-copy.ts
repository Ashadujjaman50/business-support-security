import type { Lang } from "./translations";

export const CHAT_LANGUAGE_OPTIONS: { code: Lang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "bn", label: "Bengali", native: "বাংলা" },
  { code: "ar", label: "Arabic", native: "العربية" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "ur", label: "Urdu", native: "اردو" },
];

export function detectExplicitScriptLang(
  text: string,
  currentLang: Lang = "en"
): Lang | null {
  if (/[\u0980-\u09FF]/.test(text)) return "bn";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0600-\u06FF]/.test(text)) {
    if (/[پچژگٹڈڑںےہ]/.test(text)) return "ur";
    return currentLang === "ur" ? "ur" : "ar";
  }
  if (/[a-zA-Z]{3,}/.test(text)) return "en";
  return null;
}

export function detectMessageLang(text: string, fallback: Lang = "en"): Lang {
  return detectExplicitScriptLang(text, fallback) ?? fallback;
}

export interface ChatCopy {
  welcome: string;
  chooseServicePrompt: string;
  askContact: (service: string) => string;
  handoffConfirm: (service: string, name?: string) => string;
  services: { key: string; label: string }[];
  askContactPlaceholder: string;
  switchPrompt: {
    question: string;
    yes: string;
    no: string;
    switchedNotice: string;
  };
  closedAlert: {
    title: string;
    ratePrompt: string;
    thanks: string;
    startNewBtn: string;
  };
}

export const CHAT_COPY: Record<Lang, ChatCopy> = {
  en: {
    welcome:
      "Welcome to Business Support & Security (Riyadh). How can we assist you today? Please select a service below or type your question.",
    chooseServicePrompt: "Select a service to get started:",
    askContact: (service) =>
      `Thank you for choosing "${service}". Please share your Name and Phone/WhatsApp number (or your question) so our concern person can assist you.`,
    handoffConfirm: (service, name) =>
      `Thank you${name ? `, ${name}` : ""}! Your inquiry for "${service}" has been routed to our Riyadh desk. Our concern person will contact you shortly—or stay right here for a live reply!`,
    services: [
      { key: "MISA & Parent Company", label: "MISA & Parent Company" },
      { key: "Name Clearance & CR", label: "Name Clearance & CR" },
      { key: "VAT & ZATCA", label: "VAT & ZATCA" },
      { key: "Qiwa & Muqeem", label: "Qiwa & Muqeem" },
      { key: "GOSI & Mudad", label: "GOSI & Mudad" },
      { key: "SPL & Balady License", label: "SPL & Balady License" },
    ],
    askContactPlaceholder: "Type your name, WhatsApp, or question...",
    switchPrompt: {
      question: "Would you like to switch the chat language to English?",
      yes: "Yes, switch to English",
      no: "No, keep current",
      switchedNotice: "Chat language switched to English. How can we assist you?",
    },
    closedAlert: {
      title: "This chat has been closed.",
      ratePrompt: "Please rate your experience:",
      thanks: "Thank you for your feedback!",
      startNewBtn: "Start New Chat",
    },
  },
  bn: {
    welcome:
      "Business Support & Security (রিয়াদ)-এ স্বাগতম! আজ আমরা আপনাকে কীভাবে সাহায্য করতে পারি? নিচের তালিকা থেকে একটি সার্ভিস বেছে নিন অথবা আপনার প্রশ্ন লিখুন।",
    chooseServicePrompt: "শুরু করতে একটি সার্ভিস সিলেক্ট করুন:",
    askContact: (service) =>
      `"${service}" নির্বাচন করার জন্য ধন্যবাদ। অনুগ্রহ করে আপনার নাম ও ফোন/WhatsApp নম্বর (অথবা আপনার প্রশ্ন) লিখুন, যাতে আমাদের দায়িত্বপ্রাপ্ত কর্মকর্তা আপনার সাথে যোগাযোগ করতে পারেন।`,
    handoffConfirm: (service, name) =>
      `ধন্যবাদ${name ? `, ${name}` : ""}! "${service}" বিষয়ে আপনার অনুরোধটি আমাদের রিয়াদ ডেস্কে পাঠানো হয়েছে। আমাদের কনসার্ন পার্সন শীঘ্রই আপনার সাথে যোগাযোগ করবেন—অথবা এখানেই লাইভ রিপ্লাইয়ের জন্য অপেক্ষা করতে পারেন!`,
    services: [
      { key: "MISA & Parent Company", label: "MISA ও প্যারেন্ট কোম্পানি" },
      { key: "Name Clearance & CR", label: "Name Clearance ও CR" },
      { key: "VAT & ZATCA", label: "VAT ও ZATCA" },
      { key: "Qiwa & Muqeem", label: "Qiwa ও Muqeem" },
      { key: "GOSI & Mudad", label: "GOSI ও Mudad" },
      { key: "SPL & Balady License", label: "SPL ও Balady লাইসেন্স" },
    ],
    askContactPlaceholder: "আপনার নাম, WhatsApp নম্বর বা প্রশ্ন লিখুন...",
    switchPrompt: {
      question: "আপনি কি চ্যাটের ভাষা বাংলায় পরিবর্তন করতে চান?",
      yes: "হ্যাঁ, বাংলায় পরিবর্তন করুন",
      no: "না, আগের ভাষাই থাকুক",
      switchedNotice: "চ্যাটের ভাষা বাংলায় পরিবর্তন করা হয়েছে। কীভাবে সাহায্য করতে পারি?",
    },
    closedAlert: {
      title: "এই চ্যাটটি ক্লোজ করা হয়েছে।",
      ratePrompt: "অনুগ্রহ করে আমাদের সার্ভিস রেটিং দিন:",
      thanks: "আপনার মূল্যবান মতামতের জন্য ধন্যবাদ!",
      startNewBtn: "নতুন চ্যাট শুরু করুন",
    },
  },
  ar: {
    welcome:
      "مرحباً بكم في Business Support & Security (الرياض). كيف يمكننا مساعدتكم اليوم؟ يرجى اختيار الخدمة أدناه أو كتابة استفساركم.",
    chooseServicePrompt: "اختر الخدمة للبدء:",
    askContact: (service) =>
      `شكراً لاختيارك "${service}". يرجى تزويدنا بالاسم ورقم الجوال / واتساب (أو استفسارك) ليتواصل معك المستشار المختص فوراً.`,
    handoffConfirm: (service, name) =>
      `شكراً لك${name ? ` يا ${name}` : ""}! تم تحويل طلبك بخصوص "${service}" إلى مكتبنا بالرياض. سيتواصل معك المسؤول المختص قريباً—أو يمكنك البقاء هنا للرد المباشر!`,
    services: [
      { key: "MISA & Parent Company", label: "رخصة MISA والشركة الأم" },
      { key: "Name Clearance & CR", label: "حجز الاسم والسجل التجاري" },
      { key: "VAT & ZATCA", label: "الضريبة والزكاة (ZATCA)" },
      { key: "Qiwa & Muqeem", label: "قوى ومقيم" },
      { key: "GOSI & Mudad", label: "التأمينات ومدد" },
      { key: "SPL & Balady License", label: "العنوان الوطني ورخصة بلدي" },
    ],
    askContactPlaceholder: "اكتب اسمك، رقم الواتساب، أو استفسارك...",
    switchPrompt: {
      question: "هل ترغب في تغيير لغة المحادثة إلى العربية؟",
      yes: "نعم، التبديل إلى العربية",
      no: "لا، الإبقاء على الحالية",
      switchedNotice: "تم تغيير لغة المحادثة إلى العربية. كيف يمكننا مساعدتك؟",
    },
    closedAlert: {
      title: "تم إغلاق هذه المحادثة.",
      ratePrompt: "يرجى تقييم تجربتك معنا:",
      thanks: "شكراً لك على تقييمك!",
      startNewBtn: "بدء محادثة جديدة",
    },
  },
  hi: {
    welcome:
      "Business Support & Security (रियाद) में आपका स्वागत है! आज हम आपकी क्या मदद कर सकते हैं? कृपया नीचे से एक सेवा चुनें या अपना प्रश्न लिखें।",
    chooseServicePrompt: "शुरू करने के लिए एक सेवा चुनें:",
    askContact: (service) =>
      `"${service}" चुनने के लिए धन्यवाद। कृपया अपना नाम और फोन/WhatsApp नंबर (या अपना प्रश्न) लिखें ताकि हमारे संबंधित अधिकारी आपसे संपर्क कर सकें।`,
    handoffConfirm: (service, name) =>
      `धन्यवाद${name ? `, ${name}` : ""}! "${service}" के लिए आपका अनुरोध हमारे रियाद डेस्क को भेज दिया गया है। हमारे संबंधित अधिकारी शीघ्र आपसे संपर्क करेंगे—या आप यहीं लाइव उत्तर के लिए प्रतीक्षा कर सकते हैं!`,
    services: [
      { key: "MISA & Parent Company", label: "MISA और पैरेंट कंपनी" },
      { key: "Name Clearance & CR", label: "Name Clearance और CR" },
      { key: "VAT & ZATCA", label: "VAT और ZATCA" },
      { key: "Qiwa & Muqeem", label: "Qiwa और Muqeem" },
      { key: "GOSI & Mudad", label: "GOSI और Mudad" },
      { key: "SPL & Balady License", label: "SPL और Balady लाइसेंस" },
    ],
    askContactPlaceholder: "अपना नाम, WhatsApp नंबर या प्रश्न लिखें...",
    switchPrompt: {
      question: "क्या आप चैट की भाषा हिन्दी में बदलना चाहते हैं?",
      yes: "हाँ, हिन्दी में बदलें",
      no: "नहीं, यही रहने दें",
      switchedNotice: "चैट की भाषा हिन्दी में बदल दी गई है। हम आपकी क्या मदद कर सकते हैं?",
    },
    closedAlert: {
      title: "यह चैट बंद कर दी गई है।",
      ratePrompt: "कृपया अपने अनुभव को रेट करें:",
      thanks: "आपकी प्रतिक्रिया के लिए धन्यवाद!",
      startNewBtn: "नई चैट शुरू करें",
    },
  },
  ur: {
    welcome:
      "Business Support & Security (ریاض) میں خوش آمدید! آج ہم آپ کی کیا مدد کر سکتے ہیں؟ براہِ کرم نیچے سے ایک سروس منتخب کریں یا اپنا سوال لکھیں۔",
    chooseServicePrompt: "شروع کرنے کے لیے سروس منتخب کریں:",
    askContact: (service) =>
      `"${service}" منتخب کرنے کا شکریہ۔ براہِ کرم اپنا نام اور فون/واٹس ایپ نمبر (یا اپنا سوال) لکھیں تاکہ ہمارے متعلقہ افسر آپ سے رابطہ کر سکیں۔`,
    handoffConfirm: (service, name) =>
      `شکریہ${name ? `، ${name}` : ""}! "${service}" کے لیے آپ کی درخواست ہمارے ریاض ڈیسک کو بھیج دی گئی ہے۔ ہمارے متعلقہ افسر جلد آپ سے رابطہ کریں گے—یا آپ یہیں لائیو جواب کا انتظار کر سکتے ہیں!`,
    services: [
      { key: "MISA & Parent Company", label: "MISA اور پیرنٹ کمپنی" },
      { key: "Name Clearance & CR", label: "Name Clearance اور CR" },
      { key: "VAT & ZATCA", label: "VAT اور ZATCA" },
      { key: "Qiwa & Muqeem", label: "Qiwa اور Muqeem" },
      { key: "GOSI & Mudad", label: "GOSI اور Mudad" },
      { key: "SPL & Balady License", label: "SPL اور Balady لائسنس" },
    ],
    askContactPlaceholder: "اپنا نام، واٹس ایپ نمبر یا سوال لکھیں...",
    switchPrompt: {
      question: "کیا آپ چیٹ کی زبان اردو میں تبدیل کرنا چاہتے ہیں؟",
      yes: "ہاں، اردو میں تبدیل کریں",
      no: "نہیں، موجودہ زبان رکھیں",
      switchedNotice: "چیٹ کی زبان اردو میں تبدیل کر دی گئی ہے۔ ہم آپ کی کیا مدد کر سکتے ہیں؟",
    },
    closedAlert: {
      title: "یہ چیٹ بند کر دی گئی ہے۔",
      ratePrompt: "براہِ کرم اپنے تجربے کی درجہ بندی کریں:",
      thanks: "آپ کی رائے کا شکریہ!",
      startNewBtn: "نئی چیٹ شروع کریں",
    },
  },
};
