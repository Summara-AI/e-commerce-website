"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  FEATURED_BUNDLES,
  formatPkr,
  type CatalogProduct,
  type Money,
} from "@/lib/catalog";
import { ALL_PRODUCTS } from "@/lib/collections";
import { getProductGallery } from "@/lib/product-galleries";
import { mapStorefrontCart } from "@/lib/shopify/mappers/commerce";
import {
  addToCartAction,
  loadShopifyCartAction,
  removeCartLineAction,
  resolveShopifyVariantIdAction,
  updateCartLineAction,
} from "@/actions/cart";
import { isStorefrontCartEnabled } from "@/lib/shopify/client";
import { toast } from "@/lib/toast";
import type { ShopifyCart } from "@/types";

export type CartLine = {
  /** Shopify cart line ID when connected */
  id: string;
  shopifyLineId?: string;
  merchandiseId: string;
  handle: string;
  title: string;
  variantTitle: string;
  href: string;
  imageSrc?: string;
  imageAlt: string;
  imageWidth?: number;
  imageHeight?: number;
  quantity: number;
  price: Money;
  compareAtPrice?: Money;
  availableForSale: boolean;
};

type AddItemInput = {
  handle: string;
  title: string;
  href: string;
  imageSrc?: string;
  imageAlt: string;
  imageWidth?: number;
  imageHeight?: number;
  price: Money;
  compareAtPrice?: Money;
  availableForSale?: boolean;
  variantTitle?: string;
  quantity?: number;
  merchandiseId?: string;
};

type CartContextValue = {
  lines: CartLine[];
  itemCount: number;
  subtotal: Money;
  compareAtSubtotal: Money | null;
  savings: Money | null;
  /** Shopify Checkout URL — null until a live cart exists. */
  checkoutUrl: string | null;
  /** Handles that have no Shopify variant ID. */
  missingVariantHandles: string[];
  isOpen: boolean;
  isHydrated: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: AddItemInput) => void;
  removeItem: (lineId: string) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  clearCart: () => void;
  /** Map a raw Storefront Cart node into cart lines. */
  syncShopifyCart: (node: unknown) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "ksl-cart-v1";
/** Only the Shopify cart ID is stored in the browser; line data stays in Shopify. */
const SHOPIFY_CART_ID_KEY = "ksl-shopify-cart-id";

function lineIdFor(handle: string, variantTitle: string) {
  return `${handle}::${variantTitle}`;
}

function readStored(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const BUNDLE_CART_IMAGES: Record<string, string> = {
  "k-beauty-starter-kit": "/media/products/K-Beauty Starter Kit.png",
  "k-glow-am-trio": "/media/products/K-Glow AM Trio.png",
};

/** Resolve a cart thumbnail: Shopify image → local catalogue → bundle → gallery. */
export function resolveCartImage(handle: string, imageSrc?: string): string | undefined {
  if (imageSrc) return imageSrc;
  const byHandle = ALL_PRODUCTS.find((p) => p.handle === handle)?.imageSrc;
  if (byHandle) return byHandle;
  if (BUNDLE_CART_IMAGES[handle]) return BUNDLE_CART_IMAGES[handle];
  return getProductGallery(handle)[0];
}

function cartLineFromShopify(cart: ShopifyCart): CartLine[] {
  return cart.lines.map((line) => ({
    id: line.id,
    shopifyLineId: line.id,
    merchandiseId: line.merchandiseId,
    handle: line.handle,
    title: line.title,
    variantTitle: line.variantTitle ?? "Default",
    href: line.href,
    imageSrc: resolveCartImage(line.handle, line.image?.url),
    imageAlt: line.image?.altText || line.imageAlt || line.title,
    imageWidth: line.image?.width,
    imageHeight: line.image?.height,
    quantity: line.quantity,
    price: formatPkr(Math.round(Number(line.price.amount) || 0)),
    compareAtPrice: line.compareAtPrice
      ? formatPkr(Math.round(Number(line.compareAtPrice.amount) || 0))
      : undefined,
    availableForSale: line.availableForSale,
  }));
}

/**
 * Cart state — live Shopify Storefront when configured, local seed fallback otherwise.
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const live = isStorefrontCartEnabled();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [missingVariantHandles, setMissingVariantHandles] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const cartIdRef = useRef<string | null>(null);

  const applyShopifyCart = useCallback((cart: ShopifyCart) => {
    setLines(cartLineFromShopify(cart));
    setCheckoutUrl(cart.checkoutUrl ?? null);
    if (cart.id) {
      cartIdRef.current = cart.id;
      try {
        window.localStorage.setItem(SHOPIFY_CART_ID_KEY, cart.id);
      } catch {
        /* ignore */
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      if (live) {
        // Only the cart ID is persisted — never rehydrate local line copies.
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
        try {
          const id = window.localStorage.getItem(SHOPIFY_CART_ID_KEY);
          if (id) {
            cartIdRef.current = id;
            try {
              const result = await loadShopifyCartAction(id);
              const cart = result.ok ? result.data : null;
              if (active && cart) applyShopifyCart(cart);
              else if (active) {
                cartIdRef.current = null;
                window.localStorage.removeItem(SHOPIFY_CART_ID_KEY);
              }
            } catch {
              if (active) {
                cartIdRef.current = null;
                window.localStorage.removeItem(SHOPIFY_CART_ID_KEY);
              }
            }
          }
        } catch {
          /* private mode */
        }
      } else {
        setLines(readStored());
      }
      if (active) setIsHydrated(true);
    };
    void hydrate();
    return () => {
      active = false;
    };
  }, [live, applyShopifyCart]);

  useEffect(() => {
    if (!isHydrated || live) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines, isHydrated, live]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((v) => !v), []);

  const addItem = useCallback(
    (item: AddItemInput) => {
      const qty = Math.max(1, item.quantity ?? 1);

      if (live) {
        void (async () => {
          try {
            const variantResult = await resolveShopifyVariantIdAction({
              handle: item.handle,
              merchandiseId: item.merchandiseId,
            });
            if (!variantResult.ok) throw new Error(variantResult.error);
            const variantId = variantResult.data;
            if (!variantId) {
              setMissingVariantHandles((prev) =>
                prev.includes(item.handle) ? prev : [...prev, item.handle],
              );
              toast.error(
                "Variant unavailable",
                `No Shopify variant found for ${item.title}.`,
              );
              return;
            }

            const result = await addToCartAction({
              merchandiseId: variantId,
              quantity: qty,
              cartId: cartIdRef.current ?? undefined,
            });
            if (!result.ok) throw new Error(result.error);
            applyShopifyCart(result.data);
            setIsOpen(true);
          } catch (error) {
            toast.error(
              "Could not add to bag",
              error instanceof Error ? error.message : "Please try again.",
            );
          }
        })();
        return;
      }

      const variantTitle = item.variantTitle ?? "Default";
      const id = lineIdFor(item.handle, variantTitle);
      const resolvedImage = resolveCartImage(item.handle, item.imageSrc);

      setLines((prev) => {
        const existing = prev.find((l) => l.id === id);
        if (existing) {
          return prev.map((l) =>
            l.id === id
              ? {
                  ...l,
                  quantity: Math.min(10, l.quantity + qty),
                  imageSrc: l.imageSrc ?? resolvedImage,
                }
              : l,
          );
        }
        const next: CartLine = {
          id,
          merchandiseId: item.merchandiseId ?? id,
          handle: item.handle,
          title: item.title,
          variantTitle,
          href: item.href,
          imageSrc: resolvedImage,
          imageAlt: item.imageAlt,
          imageWidth: item.imageWidth,
          imageHeight: item.imageHeight,
          quantity: Math.min(10, qty),
          price: item.price,
          compareAtPrice: item.compareAtPrice,
          availableForSale: item.availableForSale ?? true,
        };
        return [...prev, next];
      });
      setIsOpen(true);
    },
    [live, applyShopifyCart],
  );

  const removeItem = useCallback(
    (lineId: string) => {
      if (live) {
        const line = lines.find((l) => l.id === lineId || l.shopifyLineId === lineId);
        const cartId = cartIdRef.current;
        if (!cartId || !line?.shopifyLineId) return;
        void removeCartLineAction({ cartId, lineId: line.shopifyLineId })
          .then((result) => {
            if (!result.ok) throw new Error(result.error);
            applyShopifyCart(result.data);
          })
          .catch((error) =>
            toast.error(
              "Could not update bag",
              error instanceof Error ? error.message : "Please try again.",
            ),
          );
        return;
      }
      setLines((prev) => prev.filter((l) => l.id !== lineId));
    },
    [live, lines, applyShopifyCart],
  );

  const updateQuantity = useCallback(
    (lineId: string, quantity: number) => {
      if (live) {
        const line = lines.find((l) => l.id === lineId || l.shopifyLineId === lineId);
        const cartId = cartIdRef.current;
        if (!cartId || !line?.shopifyLineId) return;
        const next = Math.min(10, quantity);
        const mutation =
          next < 1
            ? removeCartLineAction({ cartId, lineId: line.shopifyLineId })
            : updateCartLineAction({
                cartId,
                lineId: line.shopifyLineId,
                quantity: next,
              });
        void mutation
          .then((result) => {
            if (!result.ok) throw new Error(result.error);
            applyShopifyCart(result.data);
          })
          .catch((error) =>
            toast.error(
              "Could not update bag",
              error instanceof Error ? error.message : "Please try again.",
            ),
          );
        return;
      }
      if (quantity < 1) {
        setLines((prev) => prev.filter((l) => l.id !== lineId));
        return;
      }
      setLines((prev) =>
        prev.map((l) =>
          l.id === lineId ? { ...l, quantity: Math.min(10, quantity) } : l,
        ),
      );
    },
    [live, lines, applyShopifyCart],
  );

  const clearCart = useCallback(() => {
    cartIdRef.current = null;
    setCheckoutUrl(null);
    setLines([]);
    try {
      window.localStorage.removeItem(SHOPIFY_CART_ID_KEY);
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const syncShopifyCart = useCallback(
    (node: unknown) => applyShopifyCart(mapStorefrontCart(node)),
    [applyShopifyCart],
  );

  const itemCount = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity, 0),
    [lines],
  );

  const subtotalAmount = useMemo(
    () => lines.reduce((sum, l) => sum + l.price.amount * l.quantity, 0),
    [lines],
  );

  const compareAtAmount = useMemo(
    () =>
      lines.reduce(
        (sum, l) =>
          sum + (l.compareAtPrice?.amount ?? l.price.amount) * l.quantity,
        0,
      ),
    [lines],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      itemCount,
      subtotal: formatPkr(subtotalAmount),
      compareAtSubtotal:
        compareAtAmount > subtotalAmount ? formatPkr(compareAtAmount) : null,
      savings:
        compareAtAmount > subtotalAmount
          ? formatPkr(compareAtAmount - subtotalAmount)
          : null,
      checkoutUrl,
      missingVariantHandles,
      isOpen,
      isHydrated,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      syncShopifyCart,
    }),
    [
      lines,
      itemCount,
      subtotalAmount,
      compareAtAmount,
      checkoutUrl,
      missingVariantHandles,
      isOpen,
      isHydrated,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      syncShopifyCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

/** Safe optional hook for components that may render outside provider during tests */
export function useCartOptional() {
  return useContext(CartContext);
}

export function resolveCatalogProduct(handle: string): CatalogProduct | undefined {
  return ALL_PRODUCTS.find((p) => p.handle === handle);
}

export function getCartUpsellProducts(cartHandles: string[], limit = 3): CatalogProduct[] {
  return ALL_PRODUCTS.filter(
    (p) => p.availableForSale && !cartHandles.includes(p.handle),
  ).slice(0, limit);
}

export function getCartUpsellBundles(cartHandles: string[] = [], limit = 2) {
  return FEATURED_BUNDLES.filter(
    (bundle) => bundle.availableForSale && !cartHandles.includes(bundle.handle),
  ).slice(0, limit);
}
