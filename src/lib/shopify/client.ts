/**
 * Storefront GraphQL transport.
 *
 * Used directly by the live cart integration. `canUseShopifyNetwork()` stays
 * false so seed-backed catalogue/services (whose projectors are still stubs)
 * continue to render the existing UI unchanged.
 */

import { getShopifyConfig } from "./config";

export class ShopifyNotConnectedError extends Error {
  readonly code = "SHOPIFY_NOT_CONNECTED" as const;

  constructor(message = "Shopify Storefront API is not connected yet.") {
    super(message);
    this.name = "ShopifyNotConnectedError";
  }
}

export class ShopifyRequestError extends Error {
  readonly code = "SHOPIFY_REQUEST_ERROR" as const;
  readonly status?: number;
  readonly errors?: unknown;

  constructor(message: string, options?: { status?: number; errors?: unknown }) {
    super(message);
    this.name = "ShopifyRequestError";
    this.status = options?.status;
    this.errors = options?.errors;
  }
}

export type ShopifyFetchOptions = {
  query: string;
  variables?: Record<string, unknown>;
  /** Cache tags for Next.js Data Cache */
  tags?: string[];
  revalidate?: number | false;
  /** Abort / timeout (ms) */
  timeoutMs?: number;
};

export async function shopifyFetch<TData>(options: ShopifyFetchOptions): Promise<TData> {
  const config = getShopifyConfig();
  if (!config.enabled) {
    throw new ShopifyNotConnectedError(
      "Set SHOPIFY_STOREFRONT_ENABLED=true, SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN.",
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 12000);

  try {
    const response = await fetch(
      `https://${config.storeDomain}/api/${config.apiVersion}/graphql.json`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Storefront-Access-Token": config.storefrontToken,
        },
        body: JSON.stringify({
          query: options.query,
          variables: options.variables ?? {},
        }),
        signal: controller.signal,
        cache: "no-store",
      },
    );

    const json = (await response.json().catch(() => ({}))) as {
      data?: TData;
      errors?: { message?: string }[];
    };

    if (!response.ok) {
      throw new ShopifyRequestError(`Shopify request failed (${response.status})`, {
        status: response.status,
        errors: json,
      });
    }

    if (json.errors?.length) {
      throw new ShopifyRequestError(
        json.errors[0]?.message ?? "Shopify GraphQL error",
        { errors: json.errors },
      );
    }

    if (!json.data) {
      throw new ShopifyRequestError("Shopify returned no data", { errors: json });
    }

    return json.data;
  } catch (error) {
    if (error instanceof ShopifyRequestError || error instanceof ShopifyNotConnectedError) {
      throw error;
    }
    if ((error as Error)?.name === "AbortError") {
      throw new ShopifyRequestError("Shopify request timed out");
    }
    throw new ShopifyRequestError(
      error instanceof Error ? error.message : "Shopify request failed",
    );
  } finally {
    clearTimeout(timer);
  }
}

/** Whether the live Storefront cart integration is configured (token stays server-side). */
export function isStorefrontCartEnabled(): boolean {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_SHOPIFY_CART_ENABLED === "true";
  }
  return getShopifyConfig().enabled;
}

/**
 * Soft check for seed-backed services only. Keep false until all projectors are
 * implemented; the live cart uses `shopifyFetch` / `isStorefrontCartEnabled`.
 */
export function canUseShopifyNetwork(): boolean {
  return false;
}
