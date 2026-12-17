"use client";
import React, { useState } from "react";
import { Lock } from "lucide-react";

import "../styles/ecommers.css";
import "../styles/pago.css";
import {
  writeCart,
  type CartItem,
  type ShippingMethod,
} from "@/lib/cart";

interface FormularioPagoProps {
  items: CartItem[];
  shippingMethod: ShippingMethod;
  monto: number;
  email: string;
  nombre: string;
  onSuccess?: (transactionId: string) => void;
  onError?: (error: string) => void;
}

interface WompiTransaction {
  id?: string;
  status?: string;
}

interface WompiResult {
  transaction?: WompiTransaction;
}

interface WidgetCheckoutInstance {
  open: (callback: (result: WompiResult) => void) => void;
}

interface WidgetCheckoutConfig {
  currency: string;
  amountInCents: number;
  reference: string;
  publicKey: string;
  signature: { integrity: string };
  redirectUrl: string;
  customerData: { email: string; fullName: string };
}

type WidgetCheckoutConstructor = new (
  config: WidgetCheckoutConfig
) => WidgetCheckoutInstance;

type WompiWindow = Window & { WidgetCheckout?: WidgetCheckoutConstructor };

function loadWompiWidget(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("No se pudo cargar el widget de Wompi"));
      return;
    }

    if ((window as WompiWindow).WidgetCheckout) {
      resolve();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.wompi.co/widget.js"]'
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("No se pudo cargar el widget de Wompi")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.wompi.co/widget.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("No se pudo cargar el widget de Wompi"));
    document.body.appendChild(script);
  });
}

export default function FormularioPago({
  items,
  shippingMethod,
  monto,
  email,
  nombre,
  onSuccess,
  onError,
}: FormularioPagoProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePagar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/pagos/procesar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            id: item.id,
            cantidad: item.cantidad,
          })),
          shippingMethod,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.msg || "No se pudo preparar el pago");
      }

      await loadWompiWidget();

      const WidgetCheckout = (window as WompiWindow).WidgetCheckout;
      if (!WidgetCheckout) {
        throw new Error("El widget de Wompi no está disponible");
      }

      const checkout = new WidgetCheckout({
        currency: data.currency,
        amountInCents: data.amountInCents,
        reference: data.reference,
        publicKey: data.publicKey,
        signature: { integrity: data.signature },
        redirectUrl: data.redirectUrl,
        customerData: { email, fullName: nombre },
      });

      checkout.open((result) => {
        const transaction = result?.transaction;

        if (!transaction?.id) {
          setIsLoading(false);
          return;
        }

        if (transaction.status === "DECLINED" || transaction.status === "ERROR") {
          const message =
            "El pago fue rechazado. Intenta con otro medio de pago.";
          setError(message);
          onError?.(message);
          setIsLoading(false);
          return;
        }

        // El pago se aprobó o quedó pendiente: vaciar el carrito y confirmar.
        writeCart({ items: [], shippingMethod });
        const confirmationUrl = `/ecommers/pago-confirmacion?id=${encodeURIComponent(
          transaction.id
        )}`;

        if (onSuccess) {
          onSuccess(transaction.id);
        } else {
          window.location.href = confirmationUrl;
        }
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error al procesar el pago";
      console.error("Error:", err);
      setError(message);
      onError?.(message);
      setIsLoading(false);
    }
  };

  return (
    <div className="pago-container">
      <div className="pago-header">
        <h2>Información de pago</h2>
        <p>
          Monto a pagar: <strong>${monto.toLocaleString("es-CO")}</strong>
        </p>
      </div>

      <form onSubmit={handlePagar} className="pago-form">
        <div className="pago-section pago-section-full">
          <h3>Datos del cliente</h3>
          <div className="pago-form-group">
            <label>Nombre</label>
            <input type="text" value={nombre} disabled className="pago-input" />
          </div>
          <div className="pago-form-group">
            <label>Email</label>
            <input type="email" value={email} disabled className="pago-input" />
          </div>
        </div>

        <div className="pago-security-note">
          <p>
            <Lock size={16} aria-hidden />
            Tus datos de pago se procesan de forma segura a través de Wompi
          </p>
        </div>

        {error && (
          <div className="pago-security-note" role="alert">
            <p>{error}</p>
          </div>
        )}

        <div className="pago-actions">
          <button
            type="submit"
            disabled={isLoading || items.length === 0}
            className="pago-btn-submit"
          >
            {isLoading
              ? "Abriendo Wompi..."
              : `Pagar $${monto.toLocaleString("es-CO")}`}
          </button>
        </div>
      </form>

      <div className="pago-info">
        <p>
          Potenciado por{" "}
          <a href="https://wompi.co" target="_blank" rel="noopener noreferrer">
            Wompi
          </a>
        </p>
      </div>
    </div>
  );
}
