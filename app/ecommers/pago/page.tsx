"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import FormularioPago from "../../components/FormularioPago";
import { readCart, cartTotal, writeCart, type Cart } from "@/lib/cart";
import "../../styles/ecommers.css";
import "../../styles/pago.css";

const EMPTY_CART: Cart = { items: [], shippingMethod: "pickup" };

export default function PagoPage() {
  const { usuario } = useAuth();
  const router = useRouter();
  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const [total, setTotal] = React.useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    // Dar tiempo a que AuthContext cargue desde localStorage
    const timer = setTimeout(() => {
      setIsCheckingAuth(false);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isCheckingAuth) return;

    if (!usuario) {
      router.push("/ecommers/login");
      return;
    }

    // El total ya incluye el costo de envío elegido en el carrito.
    const stored = readCart();
    setCart(stored);
    setTotal(cartTotal(stored));
    setIsLoading(false);
  }, [usuario, router, isCheckingAuth]);

  const handlePaymentSuccess = (transactionId: string) => {
    console.log("Pago exitoso:", transactionId);
    // Vaciar el carrito y confirmar.
    writeCart({ items: [], shippingMethod: cart.shippingMethod });
    router.push(
      `/ecommers/pago-confirmacion?id=${encodeURIComponent(transactionId)}`
    );
  };

  const handlePaymentError = (error: string) => {
    console.error("Error en pago:", error);
  };

  if (isCheckingAuth) {
    return <div>Cargando...</div>;
  }

  if (!usuario) {
    return <div>Redirigiendo al login...</div>;
  }

  if (isLoading) {
    return <div>Preparando pago...</div>;
  }

  if (cart.items.length === 0) {
    return (
      <div className="pago-page">
        <p>Tu carrito está vacío.</p>
        <Link href="/ecommers">Volver a la tienda</Link>
      </div>
    );
  }

  return (
    <div className="pago-page">
      <FormularioPago
        items={cart.items}
        shippingMethod={cart.shippingMethod}
        monto={total}
        email={usuario.email ?? ""}
        nombre={usuario.nombre}
        onSuccess={handlePaymentSuccess}
        onError={handlePaymentError}
      />
    </div>
  );
}
