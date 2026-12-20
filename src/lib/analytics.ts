declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

export type ConversionEventName =
  | "generate_lead"
  | "schedule_appointment"
  | "whatsapp_click";

export function trackConversion(
  eventName: ConversionEventName,
  params: Record<string, unknown> = {},
  googleAdsSendTo?: string
) {
  if (typeof window === "undefined") return;

  // Google Tag Manager dataLayer
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...params });
  }

  // Google Analytics 4
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
    if (googleAdsSendTo && (eventName === "generate_lead" || eventName === "schedule_appointment")) {
      window.gtag("event", "conversion", { send_to: googleAdsSendTo });
    }
  }

  // Meta Pixel
  if (typeof window.fbq === "function") {
    if (eventName === "generate_lead") {
      window.fbq("track", "Lead", params);
    } else if (eventName === "schedule_appointment") {
      window.fbq("track", "Schedule", params);
    } else if (eventName === "whatsapp_click") {
      window.fbq("track", "Contact", params);
    }
  }
}
