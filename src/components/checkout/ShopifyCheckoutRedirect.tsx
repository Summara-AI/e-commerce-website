"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadShopifyCartAction } from "@/actions/cart";

/**
 * Redirects the legacy /checkout route to Shopify's hosted Checkout URL.
 * Only the Shopify cart ID is read from the browser; checkout never renders locally.
 */
export function ShopifyCheckoutRedirect() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const redirect = async () => {
      const cartId = window.localStorage.getItem("ksl-shopify-cart-id");
      if (!cartId) {
        router.replace("/cart");
        return;
      }
      try {
        const result = await loadShopifyCartAction(cartId);
        if (!active) return;
        const url = result.ok ? result.data?.checkoutUrl : null;
        if (url) {
          window.location.replace(url);
        } else {
          router.replace("/cart");
        }
      } catch {
        if (active) {
          setError("Unable to load your Shopify bag.");
          router.replace("/cart");
        }
      }
    };
    void redirect();
    return () => {
      active = false;
    };
  }, [router]);

  if (error) {
    return <p className="p-8 text-center text-sm text-foreground-secondary">{error}</p>;
  }
  return null;
}
