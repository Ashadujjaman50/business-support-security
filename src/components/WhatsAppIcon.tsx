import React from "react";

export function WhatsAppIcon({
  className = "h-4 w-4",
}: {
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/whatsapp-icon.webp"
      alt=""
      aria-hidden="true"
      className={`inline-block shrink-0 object-contain scale-[1.3] ${className}`}
    />
  );
}
