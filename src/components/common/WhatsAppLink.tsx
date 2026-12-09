import Image from "next/image";
import { SITE_SETTINGS } from "@/data/settings";
import { cn } from "@/lib/utils";

type WhatsAppLinkProps = {
  className?: string;
  /** Opens the chat with this text pre-filled. The phone number is never displayed. */
  message?: string;
  label?: string;
  /** Rendered size of the logo (the asset itself carries the artwork). */
  iconSize?: number;
};

/**
 * Icon-only WhatsApp contact link using the supplied brand PNG.
 * The destination carries the number; the visible UI shows only the logo.
 */
export function WhatsAppLink({
  className,
  message,
  label = "Chat with SCYN on WhatsApp",
  iconSize = 44,
}: WhatsAppLinkProps) {
  const href = message
    ? `${SITE_SETTINGS.whatsappHref}?text=${encodeURIComponent(message)}`
    : SITE_SETTINGS.whatsappHref;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full",
        "transition-[transform,box-shadow] duration-200",
        "hover:-translate-y-0.5 hover:shadow-elev1",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
        "motion-reduce:transform-none motion-reduce:hover:translate-y-0",
        className,
      )}
      style={{ width: iconSize, height: iconSize }}
    >
      <Image
        src="/media/brand/what app logo png.png"
        alt=""
        width={iconSize}
        height={iconSize}
        priority
        className="h-full w-full object-contain"
      />
    </a>
  );
}
