"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { readCart, writeCart } from "@/lib/cart";
import "../../styles/pago.css";

type TransactionStatus =
  | "APPROVED"
  | "PENDING"
  | "DECLINED"
  | "ERROR"
  | "UNKNOWN";

const STATUS_LABELS: Record<TransactionStatus, string> = {
  APPROVED: "Pago aprobado",
  PENDING: "Pago pendiente",
  DECLINED: "Pago rechazado",
  ERROR: "Error en el pago",
  UNKNOWN: "Estado desconocido",
};

function normalizeStatus(value: unknown): TransactionStatus {
  if (
    value === "APPROVED" ||
    value === "PENDING" ||
    value === "DECLINED" ||
    value === "ERROR"
  ) {
    return value;
  }
  return "UNKNOWN";
}

function ConfirmacionContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [status, setStatus] = useState<TransactionStatus>("PENDING");
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!id) {
      return;
    }

    // Al volver del pago (widget o redirectUrl) el carrito ya no es necesario.
    const cart = readCart();
    writeCart({ items: [], shippingMethod: cart.shippingMethod });

    let active = true;
    setChecking(true);

    (async () => {
      try {
        const res = await fetch(
          `https://sandbox.wompi.co/v1/transactions/${encodeURIComponent(id)}`
        );
        if (!res.ok) {
          return;
        }
        const data: unknown = await res.json();
        const value = (data as { data?: { status?: unknown } })?.data?.status;
        if (active) {
          setStatus(normalizeStatus(value));
        }
      } catch (error) {
        console.error("No se pudo consultar la transacción:", error);
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="pago-page">
      <div className="pago-container">
        <div className="pago-header">
          <h2>Comprobante de pago</h2>
        </div>

        {id ? (
          <>
            <div className="pago-section pago-section-full">
              <p>
                <strong>Estado:</strong>{" "}
                {checking ? "Verificando..." : STATUS_LABELS[status]}
              </p>
              <p>
                <strong>ID de transacción:</strong> {id}
              </p>
            </div>

            <div className="pago-actions">
              <Link href="/ecommers" className="pago-btn-submit">
                Volver al catálogo
              </Link>
              <Link href="/ecommers/perfil" className="pago-btn-cancel">
                Ver mi perfil
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="pago-section pago-section-full">
              <p>No encontramos el comprobante de esta compra.</p>
            </div>

            <div className="pago-actions">
              <Link href="/ecommers" className="pago-btn-submit">
                Volver al catálogo
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function PagoConfirmacionPage() {
  return (
    <Suspense fallback={<div>Cargando comprobante...</div>}>
      <ConfirmacionContent />
    </Suspense>
  );
}
