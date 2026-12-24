/**
 * Live Shopify Storefront cart operations.
 * Only the cart ID is persisted in the browser; all line data comes from Shopify.
 */

import { shopifyFetch } from "./client";
import { mapStorefrontCart } from "./mappers/commerce";
import { CART_QUERY } from "@/lib/graphql/queries/cart";
import { VARIANT_ID_BY_HANDLE } from "@/lib/graphql/queries/products";
import {
  CART_CREATE,
  CART_LINES_ADD,
  CART_LINES_REMOVE,
  CART_LINES_UPDATE,
} from "@/lib/graphql/mutations/cart";
import type { ShopifyCart } from "@/types";

export type ShopifyCartLineInput = { merchandiseId: string; quantity: number };

type MutationResult = {
  cart?: unknown;
  userErrors?: { field?: string[]; message?: string }[];
};

function assertNoUserErrors(payload: MutationResult, operation: string) {
  const err = payload.userErrors?.[0];
  if (err) {
    throw new Error(`[Shopify cart] ${operation}: ${err.message}`);
  }
  if (!payload.cart) {
    throw new Error(`[Shopify cart] ${operation}: no cart returned`);
  }
}

/** Return a real Shopify variant GID, resolving by handle when only a seed ID exists. */
export async function resolveShopifyVariantId(
  handle: string,
  providedId?: string,
): Promise<string | null> {
  if (providedId?.startsWith("gid://shopify/ProductVariant/")) return providedId;

  const data = await shopifyFetch<{
    product?: { handle?: string; variants?: { nodes?: { id: string }[] } } | null;
  }>({
    query: VARIANT_ID_BY_HANDLE,
    variables: { handle },
  });

  return data.product?.variants?.nodes?.[0]?.id ?? null;
}

export async function loadShopifyCart(cartId: string): Promise<ShopifyCart | null> {
  const data = await shopifyFetch<{ cart?: unknown }>({
    query: CART_QUERY,
    variables: { cartId },
  });
  return data.cart ? mapStorefrontCart(data.cart) : null;
}

export async function createShopifyCart(
  lines: ShopifyCartLineInput[] = [],
): Promise<ShopifyCart> {
  const data = await shopifyFetch<{ cartCreate: MutationResult }>({
    query: CART_CREATE,
    variables: { input: lines.length ? { lines } : {} },
  });
  assertNoUserErrors(data.cartCreate, "cartCreate");
  return mapStorefrontCart(data.cartCreate.cart);
}

export async function addShopifyCartLines(
  cartId: string,
  lines: ShopifyCartLineInput[],
): Promise<ShopifyCart> {
  const data = await shopifyFetch<{ cartLinesAdd: MutationResult }>({
    query: CART_LINES_ADD,
    variables: { cartId, lines },
  });
  assertNoUserErrors(data.cartLinesAdd, "cartLinesAdd");
  return mapStorefrontCart(data.cartLinesAdd.cart);
}

export async function updateShopifyCartLines(
  cartId: string,
  lines: { id: string; quantity: number }[],
): Promise<ShopifyCart> {
  const data = await shopifyFetch<{ cartLinesUpdate: MutationResult }>({
    query: CART_LINES_UPDATE,
    variables: { cartId, lines },
  });
  assertNoUserErrors(data.cartLinesUpdate, "cartLinesUpdate");
  return mapStorefrontCart(data.cartLinesUpdate.cart);
}

export async function removeShopifyCartLines(
  cartId: string,
  lineIds: string[],
): Promise<ShopifyCart> {
  const data = await shopifyFetch<{ cartLinesRemove: MutationResult }>({
    query: CART_LINES_REMOVE,
    variables: { cartId, lineIds },
  });
  assertNoUserErrors(data.cartLinesRemove, "cartLinesRemove");
  return mapStorefrontCart(data.cartLinesRemove.cart);
}
