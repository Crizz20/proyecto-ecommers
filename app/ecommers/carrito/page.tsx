"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import {
  readCart,
  writeCart,
  cartSubtotal,
  shippingCostFor,
  type Cart,
  type ShippingMethod,
} from "@/lib/cart";
import "../../styles/ecommers.css";
import "../../styles/carrito.css";

const EMPTY_CART: Cart = { items: [], shippingMethod: "pickup" };

export default function CarritoPage() {
  const { usuario, logout } = useAuth();
  const [cart, setCart] = useState<Cart>(EMPTY_CART);

  useEffect(() => {
    setCart(readCart());
  }, []);

  const persist = (next: Cart) => {
    setCart(next);
    writeCart(next);
  };

  const removeItem = (index: number) => {
    const items = cart.items.filter((_, i) => i !== index);
    persist({ ...cart, items });
  };

  const clearCart = () => {
    persist({ items: [], shippingMethod: cart.shippingMethod });
  };

  const updateQuantity = (index: number, cantidad: number) => {
    if (cantidad < 1) return;
    const items = cart.items.map((item, i) =>
      i === index ? { ...item, cantidad } : item
    );
    persist({ ...cart, items });
  };

  const handleShippingChange = (method: ShippingMethod) => {
    persist({ ...cart, shippingMethod: method });
  };

  const handleLogout = () => {
    try {
      logout();
    } catch (e) {
      console.error(e);
    }
  };

  const subtotal = cartSubtotal(cart);
  const shippingCost = shippingCostFor(cart.shippingMethod);
  const total = subtotal + shippingCost;

  return (
    <div className="carrito-page">
      {/* Header del carrito */}
      <div className="carrito-header">
        <h1>Mi carrito</h1>
        <Link href="/ecommers" className="continue-link">
          <ArrowLeft size={16} aria-hidden />
          Seguir comprando
        </Link>
      </div>

      {cart.items.length === 0 ? (
        <div className="empty-cart">
          <p>No hay productos en el carrito.</p>
          <Link href="/ecommers" className="back-link">
            Ir a la tienda
          </Link>
        </div>
      ) : (
        <div className="carrito-container">
          {/* Tabla de productos */}
          <div className="carrito-items">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Precio</th>
                  <th>Cant.</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cart.items.map((item, i) => {
                  const cantidad = item.cantidad;
                  const itemTotal = Number(item.precio || 0) * cantidad;

                  return (
                    <tr key={item.id} className="cart-item-row">
                      <td className="product-cell">
                        <div className="product-info-cart">
                          <img
                            src={item.imagen || "/img/default.jpg"}
                            alt={item.nombre}
                            className="product-img-cart"
                          />
                          <div>
                            <div className="product-name">{item.nombre}</div>
                            <div className="product-details">
                              {item.sku || "N/A"}
                            </div>
                            {item.variantes && (
                              <div className="product-variants">
                                {item.variantes}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="price-cell">
                        <span className="price-label">+</span> $
                        {Number(item.precio).toFixed(2)}
                      </td>
                      <td className="qty-cell">
                        <div className="qty-control">
                          <button
                            className="qty-btn"
                            onClick={() => updateQuantity(i, cantidad - 1)}
                          >
                            −
                          </button>
                          <input
                            type="number"
                            value={cantidad}
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              if (!isNaN(val)) updateQuantity(i, val);
                            }}
                            className="qty-input"
                          />
                          <button
                            className="qty-btn"
                            onClick={() => updateQuantity(i, cantidad + 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="total-cell">${itemTotal.toFixed(2)}</td>
                      <td className="remove-cell">
                        <button
                          className="remove-btn"
                          onClick={() => removeItem(i)}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Panel derecho: Resumen y opciones de envío */}
          <div className="carrito-sidebar">
            {/* Opciones de envío */}
            <div className="shipping-section">
              <h3>Modo de envío</h3>

              <div className="shipping-option">
                <input
                  type="radio"
                  id="pickup"
                  name="shipping"
                  value="pickup"
                  checked={cart.shippingMethod === "pickup"}
                  onChange={() => handleShippingChange("pickup")}
                />
                <label htmlFor="pickup">
                  <span className="shipping-title">
                    Recoger en tienda (en 30 minutos)
                  </span>
                  <span className="shipping-badge">Gratis</span>
                </label>
              </div>

              <div className="shipping-option">
                <input
                  type="radio"
                  id="delivery"
                  name="shipping"
                  value="delivery"
                  checked={cart.shippingMethod === "delivery"}
                  onChange={() => handleShippingChange("delivery")}
                />
                <label htmlFor="delivery">
                  <span className="shipping-title">
                    Entrega a domicilio (en menos de 2 días)
                  </span>

                  <span className="shipping-cost">$40000.00</span>
                </label>
              </div>
            </div>

            {/* Resumen de precios */}
            <div className="price-summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Envío</span>
                <span>
                  {shippingCost === 0 ? "Gratis" : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="summary-row total-row">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="carrito-actions">
              <button
                className="checkout-btn"
                onClick={() => {
                  if (!usuario) {
                    window.location.href = "/ecommers/login";
                    return;
                  }
                  // Persistir el carrito ya normalizado antes de ir al pago.
                  writeCart(cart);
                  window.location.href = "/ecommers/pago";
                }}
              >
                Continuar al pago
                <span className="checkout-amount">${total.toFixed(2)}</span>
              </button>
              <button className="clear-cart-btn" onClick={clearCart}>
                Vaciar carrito
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Perfil del usuario - Opcional al inicio o escondido */}
      {usuario && (
        <div className="user-profile-footer">
          <p>
            Usuario: <strong>{usuario.nombre}</strong>
          </p>
          <button className="logout-btn-small" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}
