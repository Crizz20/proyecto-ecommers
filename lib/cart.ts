import type { Producto } from "@/types";

export const SHIPPING_COST = 40000;

export type ShippingMethod = "pickup" | "delivery";

export interface CartItem extends Producto {
  cantidad: number;
}

export interface Cart {
  items: CartItem[];
  shippingMethod: ShippingMethod;
}

const CART_KEY = "carrito";

function emptyCart(): Cart {
  return { items: [], shippingMethod: "pickup" };
}

function normalizeItem(raw: unknown): CartItem | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const item = raw as Partial<CartItem> & { id?: number };

  if (typeof item.id !== "number") {
    return null;
  }

  const cantidad =
    typeof item.cantidad === "number" && item.cantidad > 0
      ? item.cantidad
      : 1;

  return { ...(item as CartItem), cantidad };
}

export function readCart(): Cart {
  if (typeof window === "undefined") {
    return emptyCart();
  }

  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) {
      return emptyCart();
    }

    const parsed: unknown = JSON.parse(raw);

    // Formato antiguo: un array de productos sin cantidades ni envío.
    if (Array.isArray(parsed)) {
      const items = parsed
        .map(normalizeItem)
        .filter((item): item is CartItem => item !== null);
      return { items, shippingMethod: "pickup" };
    }

    if (parsed && typeof parsed === "object") {
      const data = parsed as { items?: unknown; shippingMethod?: unknown };
      const items = Array.isArray(data.items)
        ? data.items
            .map(normalizeItem)
            .filter((item): item is CartItem => item !== null)
        : [];

      return {
        items,
        shippingMethod:
          data.shippingMethod === "delivery" ? "delivery" : "pickup",
      };
    }

    return emptyCart();
  } catch (error) {
    console.error("No se pudo leer el carrito:", error);
    return emptyCart();
  }
}

export function writeCart(cart: Cart): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error("No se pudo guardar el carrito:", error);
  }
}

export function addToCart(producto: Producto, cantidad = 1): Cart {
  const cart = readCart();
  const existing = cart.items.find((item) => item.id === producto.id);

  if (existing) {
    existing.cantidad += cantidad;
  } else {
    cart.items.push({ ...producto, cantidad });
  }

  writeCart(cart);
  return cart;
}

export function cartSubtotal(cart: Cart): number {
  return cart.items.reduce(
    (sum, item) => sum + Number(item.precio || 0) * item.cantidad,
    0
  );
}

export function shippingCostFor(method: ShippingMethod): number {
  return method === "delivery" ? SHIPPING_COST : 0;
}

export function cartTotal(cart: Cart): number {
  return cartSubtotal(cart) + shippingCostFor(cart.shippingMethod);
}
