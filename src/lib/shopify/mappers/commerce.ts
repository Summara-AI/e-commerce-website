/**
 * Cart / customer / search Storefront mappers — integration contracts.
 */

import type {
  CartLineModel,
  CustomerAddress,
  CustomerOrder,
  CustomerProfile,
  SearchResponse,
  ShopifyCart,
} from "@/types";
import type { MoneyV2 } from "@/types/product";

type StorefrontMoney = { amount?: string; currencyCode?: string };
type StorefrontImage = {
  url?: string;
  altText?: string | null;
  width?: number;
  height?: number;
};
type StorefrontCartLine = {
  id?: string;
  quantity?: number;
  merchandise?: {
    id?: string;
    title?: string;
    availableForSale?: boolean;
    price?: StorefrontMoney;
    compareAtPrice?: StorefrontMoney | null;
    image?: StorefrontImage | null;
    product?: { handle?: string; title?: string };
  } | null;
  attributes?: { key: string; value: string }[];
};
type StorefrontCartNode = {
  id?: string;
  checkoutUrl?: string;
  totalQuantity?: number;
  cost?: { subtotalAmount?: StorefrontMoney; totalAmount?: StorefrontMoney };
  discountCodes?: { code?: string; applicable?: boolean }[];
  lines?: { edges?: { node?: StorefrontCartLine }[] };
};

function toMoney(value?: StorefrontMoney): MoneyV2 {
  const amount = value?.amount ?? "0";
  return {
    amount,
    currencyCode: value?.currencyCode ?? "PKR",
    formatted: `Rs.${Math.round(Number(amount) || 0).toLocaleString("en-PK")}`,
  };
}

/** Shopify: Cart → ShopifyCart (lines, cost, discountCodes, checkoutUrl, line images). */
export function mapStorefrontCart(node: unknown): ShopifyCart {
  const cart = (node ?? {}) as StorefrontCartNode;
  const edges = cart.lines?.edges ?? [];

  const lines: CartLineModel[] = edges
    .map(({ node: line }) => line)
    .filter((line): line is StorefrontCartLine => Boolean(line?.merchandise))
    .map((line) => {
      const merch = line.merchandise!;
      const handle = merch.product?.handle ?? "";
      const title = merch.product?.title ?? "Product";
      const variantTitle = merch.title ?? "Default Title";
      const image = merch.image?.url
        ? {
            id: `${handle}-${variantTitle}`,
            url: merch.image.url,
            altText: merch.image.altText || `${title} — ${variantTitle}`,
            width: merch.image.width,
            height: merch.image.height,
          }
        : undefined;

      return {
        id: line.id ?? `${handle}::${variantTitle}`,
        merchandiseId: merch.id ?? "",
        handle,
        title,
        variantTitle,
        href: `/products/${handle}`,
        imageAlt: image?.altText ?? `${title} — ${variantTitle}`,
        image,
        quantity: line.quantity ?? 1,
        price: toMoney(merch.price),
        compareAtPrice: merch.compareAtPrice
          ? toMoney(merch.compareAtPrice)
          : undefined,
        availableForSale: merch.availableForSale ?? true,
        attributes: line.attributes,
      };
    });

  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotal = toMoney(cart.cost?.subtotalAmount);

  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    lines,
    lineCount: lines.length,
    itemCount: cart.totalQuantity ?? itemCount,
    subtotal,
    total: cart.cost?.totalAmount ? toMoney(cart.cost.totalAmount) : undefined,
    discounts: [],
    discountCodes: (cart.discountCodes ?? [])
      .filter((code) => code?.applicable && code.code)
      .map((code) => code.code as string),
  };
}

/** Shopify: Customer → CustomerProfile. Prefer Customer Account API when migrating. */
export function mapStorefrontCustomer(_node: unknown): CustomerProfile {
  void _node;
  throw new Error("[mappers/customer] Wire when customer queries are live.");
}

/** Shopify: MailingAddress → CustomerAddress. */
export function mapStorefrontAddress(_node: unknown): CustomerAddress {
  void _node;
  throw new Error("[mappers/address] Wire when customer address API is live.");
}

/** Shopify: Order → CustomerOrder (Customer Account / Storefront order). */
export function mapStorefrontOrder(_node: unknown): CustomerOrder {
  void _node;
  throw new Error("[mappers/order] Wire when order queries are live.");
}

/**
 * Shopify: predictiveSearch / search → SearchResponse.
 * Normalize products, collections, pages, queries.
 */
export function mapStorefrontSearch(_payload: unknown): SearchResponse {
  void _payload;
  throw new Error("[mappers/search] Wire when Predictive Search / search API is live.");
}
