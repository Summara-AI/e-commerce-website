import type { Metadata } from "next";
import { ShopifyCheckoutRedirect } from "@/components/checkout/ShopifyCheckoutRedirect";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Secure SCYN checkout — shipping preferences before Shopify encrypted payment.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <ShopifyCheckoutRedirect />;
}
