import { SITE_SETTINGS } from "@/data/settings";
import { cn } from "@/lib/utils";

type WhatsAppLinkProps = {
  className?: string;
  /** Opens the chat with this text pre-filled. The phone number is never displayed. */
  message?: string;
  label?: string;
  iconSize?: number;
};

/**
 * Icon-only WhatsApp contact link.
 * The destination carries the number; the visible UI shows only the logo.
 */
export function WhatsAppLink({
  className,
  message,
  label = "Chat with SCYN on WhatsApp",
  iconSize = 18,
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
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-canvas",
        "text-power-pink shadow-elev1 transition-[transform,color,border-color,background-color] duration-200",
        "hover:-translate-y-0.5 hover:border-power-pink/60 hover:bg-blush",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
        "motion-reduce:transform-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885m8.414-17.033A11.93 11.93 0 0016.002 2C9.543 2 4.101 7.443 4.101 13.902c0 1.951.511 3.855 1.479 5.533L4 24.28l4.727-1.239a11.9 11.9 0 005.275 1.26h.005c6.458 0 11.901-5.443 11.901-12.902 0-3.45-1.342-6.694-3.78-9.139z" />
      </svg>
    </a>
  );
}
