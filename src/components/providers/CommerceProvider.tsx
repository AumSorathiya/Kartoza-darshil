"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { siteConfig } from "@/config/site";
import {
  MAX_CART_LINES,
  buildLineKey,
  clampQuantity,
  defaultOptions,
  getLineLimit,
  isPurchasable,
  priceCart,
  resolveOptions,
  sanitizeCart,
  type CartLine,
  type CartTotals,
} from "@/lib/cart";
import { localStore, storageKeys } from "@/lib/storage";
import type { Product } from "@/types/commerce";

interface Toast {
  id: number;
  message: string;
  href?: string;
  linkLabel?: string;
}

export interface AddToCartSelection {
  options?: Record<string, string>;
  quantity?: number;
  /** Open the slide-in bag after adding. Defaults to true. */
  openDrawer?: boolean;
}

export interface AddToCartResult {
  ok: boolean;
  message?: string;
}

interface CommerceContextValue {
  /** False during SSR and the first client paint, true once storage is read. */
  hydrated: boolean;
  /** Current published catalogue, supplied by the server layout. */
  products: Product[];
  /* Shopping bag */
  cart: CartLine[];
  cartTotals: CartTotals;
  addToCart: (productId: string, selection?: AddToCartSelection) => AddToCartResult;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  /* Discovery */
  wishlist: string[];
  recentlyViewed: string[];
  toggleWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  markViewed: (productId: string) => void;
  /* Notifications */
  toast: Toast | null;
  notify: (message: string, options?: { href?: string; linkLabel?: string }) => void;
  dismissToast: () => void;
}

const CommerceContext = createContext<CommerceContextValue | null>(null);

const MAX_RECENTLY_VIEWED = 6;

function clampLine(value: number, product: Product | undefined): number {
  const max = product ? getLineLimit(product) : siteConfig.commerce.maxQuantityPerLine;
  return clampQuantity(value, max);
}

/**
 * Client-side commerce state: shopping bag, saved pieces and recently viewed
 * products. Everything is persisted to localStorage and synced across open
 * tabs. Money is always recalculated from the live catalogue (`priceCart`),
 * never from stored prices — and the order API re-prices again on the server.
 */
export function CommerceProvider({ products, children }: { products: Product[]; children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCartState] = useState<CartLine[]>([]);
  const cartRef = useRef<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const knownIds = useMemo(() => new Set(products.map((product) => product.id)), [products]);

  /* ------------------------------ Bag state ------------------------------ */
  const commitCart = useCallback((next: CartLine[]) => {
    cartRef.current = next;
    setCartState(next);
  }, []);

  const updateCart = useCallback(
    (updater: (previous: CartLine[]) => CartLine[]) => {
      commitCart(updater(cartRef.current));
    },
    [commitCart],
  );

  /* ------------------------------ Hydration ------------------------------ */
  useEffect(() => {
    const storedCart = localStore.get<unknown>(storageKeys.cart);
    if (storedCart) commitCart(sanitizeCart(storedCart, products));

    const storedWishlist = localStore.get<unknown>(storageKeys.wishlist);
    if (Array.isArray(storedWishlist)) {
      setWishlist(
        [...new Set(storedWishlist.filter((id): id is string => typeof id === "string" && knownIds.has(id)))],
      );
    }
    const storedRecent = localStore.get<unknown>(storageKeys.recentlyViewed);
    if (Array.isArray(storedRecent)) {
      setRecentlyViewed(
        [...new Set(storedRecent.filter((id): id is string => typeof id === "string" && knownIds.has(id)))].slice(
          0,
          MAX_RECENTLY_VIEWED,
        ),
      );
    }
    setHydrated(true);
    // Only run once on mount; the catalogue is read for the initial sanitisation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------------------------ Persistence ---------------------------- */
  useEffect(() => {
    if (!hydrated) return;
    localStore.set(storageKeys.cart, cart);
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStore.set(storageKeys.wishlist, wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStore.set(storageKeys.recentlyViewed, recentlyViewed);
  }, [recentlyViewed, hydrated]);

  /* --------------------------- Cross-tab sync ---------------------------- */
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === storageKeys.wishlist) {
        const value = safeParse(event.newValue);
        setWishlist(
          Array.isArray(value) ? value.filter((id): id is string => typeof id === "string" && knownIds.has(id)) : [],
        );
      } else if (event.key === storageKeys.cart) {
        const value = safeParse(event.newValue);
        commitCart(value ? sanitizeCart(value, products) : []);
      } else if (event.key === storageKeys.recentlyViewed) {
        const value = safeParse(event.newValue);
        if (Array.isArray(value)) {
          setRecentlyViewed(
            [...new Set(value.filter((id): id is string => typeof id === "string" && knownIds.has(id)))].slice(
              0,
              MAX_RECENTLY_VIEWED,
            ),
          );
        }
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [commitCart, knownIds, products]);

  /* -------------------------------- Toast -------------------------------- */
  const dismissToast = useCallback(() => {
    setToast(null);
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const notify = useCallback((message: string, options?: { href?: string; linkLabel?: string }) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, href: options?.href, linkLabel: options?.linkLabel });
    toastTimer.current = setTimeout(() => setToast(null), 3600);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  /* ----------------------------- Shopping bag ---------------------------- */
  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  const addToCart = useCallback(
    (productId: string, selection: AddToCartSelection = {}): AddToCartResult => {
      const product = products.find((item) => item.id === productId);
      if (!product) {
        const message = "That piece is no longer available.";
        notify(message);
        return { ok: false, message };
      }
      if (!isPurchasable(product)) {
        const message = `${product.name} is currently sold out.`;
        notify(message);
        return { ok: false, message };
      }
      const options = resolveOptions(product, selection.options ?? defaultOptions(product));
      if (!options) {
        const message = "Choose an option before adding this piece to your bag.";
        notify(message);
        return { ok: false, message };
      }

      const limit = getLineLimit(product);
      const requested = clampQuantity(selection.quantity ?? 1, limit);
      const key = buildLineKey(product.id, options);
      const current = cartRef.current;
      const existing = current.find((line) => line.key === key);

      if (!existing && current.length >= MAX_CART_LINES) {
        const message = "Your bag is full. Please remove an item before adding another.";
        notify(message);
        return { ok: false, message };
      }
      if (existing && existing.quantity >= limit) {
        const message = `You can order up to ${limit} of ${product.name} per order.`;
        notify(message);
        return { ok: false, message };
      }

      const already = existing?.quantity ?? 0;
      const nextQuantity = Math.min(limit, already + requested);
      const hitLimit = already + requested > limit;

      updateCart((previous) => {
        const found = previous.find((line) => line.key === key);
        if (found) {
          return previous.map((line) => (line.key === key ? { ...line, quantity: nextQuantity } : line));
        }
        return [...previous, { key, productId: product.id, options, quantity: nextQuantity }];
      });

      if (hitLimit) {
        notify(`You can order up to ${limit} of ${product.name} per order.`);
      }
      if (selection.openDrawer !== false) setCartOpen(true);
      return { ok: true, message: hitLimit ? `Quantity limited to ${limit} per order.` : undefined };
    },
    [notify, products, updateCart],
  );

  const updateQuantity = useCallback(
    (key: string, quantity: number) => {
      updateCart((previous) =>
        previous.map((line) => {
          if (line.key !== key) return line;
          const product = products.find((item) => item.id === line.productId);
          return { ...line, quantity: clampLine(quantity, product) };
        }),
      );
    },
    [products, updateCart],
  );

  const removeFromCart = useCallback(
    (key: string) => {
      updateCart((previous) => previous.filter((line) => line.key !== key));
    },
    [updateCart],
  );

  const clearCart = useCallback(() => {
    updateCart(() => []);
  }, [updateCart]);

  const cartTotals = useMemo(() => priceCart(cart, products), [cart, products]);

  /* ------------------------------- Wishlist ------------------------------ */
  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = products.find((item) => item.id === productId);
      if (!product) return;
      const exists = wishlist.includes(productId);
      setWishlist((previous) =>
        exists ? previous.filter((id) => id !== productId) : [productId, ...previous.filter((id) => id !== productId)],
      );
      notify(
        exists ? `Removed ${product.name} from your saved pieces.` : `Saved ${product.name} to your wishlist.`,
        exists ? undefined : { href: "/wishlist", linkLabel: "View wishlist" },
      );
    },
    [notify, products, wishlist],
  );

  const removeFromWishlist = useCallback((productId: string) => {
    setWishlist((previous) => previous.filter((id) => id !== productId));
  }, []);

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  /* --------------------------- Recently viewed --------------------------- */
  const markViewed = useCallback(
    (productId: string) => {
      if (!knownIds.has(productId)) return;
      setRecentlyViewed((previous) =>
        [productId, ...previous.filter((id) => id !== productId)].slice(0, MAX_RECENTLY_VIEWED),
      );
    },
    [knownIds],
  );

  const value = useMemo<CommerceContextValue>(
    () => ({
      hydrated,
      products,
      cart,
      cartTotals,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      cartOpen,
      openCart,
      closeCart,
      wishlist,
      recentlyViewed,
      toggleWishlist,
      removeFromWishlist,
      isWishlisted,
      markViewed,
      toast,
      notify,
      dismissToast,
    }),
    [
      hydrated,
      products,
      cart,
      cartTotals,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      cartOpen,
      openCart,
      closeCart,
      wishlist,
      recentlyViewed,
      toggleWishlist,
      removeFromWishlist,
      isWishlisted,
      markViewed,
      toast,
      notify,
      dismissToast,
    ],
  );

  return <CommerceContext.Provider value={value}>{children}</CommerceContext.Provider>;
}

function safeParse(value: string | null): unknown {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function useCommerce(): CommerceContextValue {
  const context = useContext(CommerceContext);
  if (!context) throw new Error("useCommerce must be used inside <CommerceProvider>.");
  return context;
}
