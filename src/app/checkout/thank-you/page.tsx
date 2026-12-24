import type { Metadata } from "next";
import { ShopifyCheckoutRedirect } from "@/components/checkout/ShopifyCheckoutRedirect";

export const metadata: Metadata = {
  title: "Thank you",
  description: "Your SCYN order confirmation.",
  robots: { index: false, follow: false },
};

export default function CheckoutThankYouPage() {
  return <ShopifyCheckoutRedirect />;
}
