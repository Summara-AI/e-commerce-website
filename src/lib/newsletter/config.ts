import type { NewsletterProviderId } from "./types";

/** Re-enable newsletter forms by setting this to true. */
export const NEWSLETTER_FORM_VISIBLE = false;

/**
 * Newsletter provider selection — change endpoint/provider here only.
 * UI components never import provider internals.
 */
export function getNewsletterProviderId(): NewsletterProviderId {
  const raw = (process.env.NEWSLETTER_PROVIDER ?? "local").trim().toLowerCase();

  if (raw === "shopify_email" || raw === "klaviyo" || raw === "local") {
    return raw;
  }

  return "local";
}

export function getNewsletterConfig() {
  return {
    provider: getNewsletterProviderId(),
    klaviyo: {
      privateApiKey: process.env.KLAVIYO_PRIVATE_API_KEY ?? "",
      publicKey: process.env.KLAVIYO_PUBLIC_KEY ?? process.env.NEXT_PUBLIC_KLAVIYO_PUBLIC_KEY ?? "",
      listId: process.env.KLAVIYO_LIST_ID ?? "",
      /** Override Klaviyo subscribe endpoint if needed */
      endpoint:
        process.env.KLAVIYO_SUBSCRIBE_ENDPOINT ??
        "https://a.klaviyo.com/api/profile-subscription-bulk-create-jobs/",
    },
    shopifyEmail: {
      /**
       * Shopify Email / Forms endpoint or custom App Proxy URL.
       * Replace this alone when switching to Shopify Email.
       */
      endpoint: process.env.SHOPIFY_EMAIL_SUBSCRIBE_ENDPOINT ?? "",
    },
  };
}
