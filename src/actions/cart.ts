"use server";

/**
 * Server-side Shopify Storefront cart actions.
 * The Storefront token stays on the server; the browser only holds the cart ID.
 */

import { CommerceError } from "@/lib/api/errors";
import {
  addShopifyCartLines,
  createShopifyCart,
  loadShopifyCart,
  removeShopifyCartLines,
  resolveShopifyVariantId,
  updateShopifyCartLines,
  type ShopifyCartLineInput,
} from "@/lib/shopify/cart";
import { isStorefrontCartEnabled } from "@/lib/shopify/client";
import type { ShopifyCart } from "@/types";

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string };

function notConnected(feature: string): ActionResult<never> {
  return {
    ok: false,
    error: `${feature} is not connected to Shopify yet.`,
    code: "NOT_CONNECTED",
  };
}

function fail(error: unknown): ActionResult<never> {
  return {
    ok: false,
    error: error instanceof Error ? error.message : "Shopify cart request failed.",
    code: "SHOPIFY_CART_ERROR",
  };
}

export async function resolveShopifyVariantIdAction(input: {
  handle: string;
  merchandiseId?: string;
}): Promise<ActionResult<string | null>> {
  if (!isStorefrontCartEnabled()) return notConnected("Variant lookup");
  try {
    return { ok: true, data: await resolveShopifyVariantId(input.handle, input.merchandiseId) };
  } catch (error) {
    return fail(error);
  }
}

export async function loadShopifyCartAction(cartId: string): Promise<ActionResult<ShopifyCart | null>> {
  if (!isStorefrontCartEnabled()) return notConnected("Cart");
  try {
    return { ok: true, data: await loadShopifyCart(cartId) };
  } catch (error) {
    return fail(error);
  }
}

/** Create a cart or add lines to an existing one. */
export async function addToCartAction(input: {
  merchandiseId: string;
  quantity: number;
  cartId?: string;
}): Promise<ActionResult<ShopifyCart>> {
  if (!isStorefrontCartEnabled()) return notConnected("Cart");
  const lines: ShopifyCartLineInput[] = [
    { merchandiseId: input.merchandiseId, quantity: input.quantity },
  ];
  try {
    const cart = input.cartId
      ? await addShopifyCartLines(input.cartId, lines)
      : await createShopifyCart(lines);
    return { ok: true, data: cart };
  } catch (error) {
    return fail(error);
  }
}

/** Update line quantity */
export async function updateCartLineAction(input: {
  cartId: string;
  lineId: string;
  quantity: number;
}): Promise<ActionResult<ShopifyCart>> {
  if (!isStorefrontCartEnabled()) return notConnected("Cart");
  try {
    const cart =
      input.quantity < 1
        ? await removeShopifyCartLines(input.cartId, [input.lineId])
        : await updateShopifyCartLines(input.cartId, [
            { id: input.lineId, quantity: input.quantity },
          ]);
    return { ok: true, data: cart };
  } catch (error) {
    return fail(error);
  }
}

/** Remove line */
export async function removeCartLineAction(input: {
  cartId: string;
  lineId: string;
}): Promise<ActionResult<ShopifyCart>> {
  if (!isStorefrontCartEnabled()) return notConnected("Cart");
  try {
    return { ok: true, data: await removeShopifyCartLines(input.cartId, [input.lineId]) };
  } catch (error) {
    return fail(error);
  }
}

/** Apply discount codes */
export async function applyDiscountCodesAction(_input: {
  cartId: string;
  codes: string[];
}): Promise<ActionResult> {
  void _input;
  return notConnected("Cart discounts");
}

/** Cart note */
export async function updateCartNoteAction(_input: {
  cartId: string;
  note: string;
}): Promise<ActionResult> {
  void _input;
  return notConnected("Cart note");
}

export type { CommerceError };
