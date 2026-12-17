import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { SHIPPING_COST } from "@/lib/cart";
import {
  APP_URL,
  WOMPI_CURRENCY,
  WOMPI_PUBLIC_KEY,
  generateIntegritySignature,
  missingWompiVariables,
} from "@/lib/wompi";

interface IncomingItem {
  id?: number | string;
  cantidad?: number | string;
}

interface PaymentBody {
  items?: IncomingItem[];
  shippingMethod?: string;
}

type ProductRow = {
  id: number;
  precio: number | string | null;
};

export async function POST(request: NextRequest) {
  try {
    const missing = missingWompiVariables();
    if (missing.length > 0) {
      return NextResponse.json(
        {
          msg: `Faltan variables de entorno de Wompi: ${missing.join(
            ", "
          )}. Configúralas en el archivo .env.`,
          missing,
        },
        { status: 500 }
      );
    }

    const body = (await request.json()) as PaymentBody;
    const incoming = Array.isArray(body.items) ? body.items : [];

    const items = incoming
      .map((item) => ({
        id: Number(item.id),
        cantidad: Number(item.cantidad),
      }))
      .filter(
        (item) =>
          Number.isInteger(item.id) &&
          item.id > 0 &&
          Number.isInteger(item.cantidad) &&
          item.cantidad > 0
      );

    if (items.length === 0) {
      return NextResponse.json(
        { msg: "El carrito está vacío o es inválido" },
        { status: 400 }
      );
    }

    const shippingMethod =
      body.shippingMethod === "delivery" ? "delivery" : "pickup";

    // El precio SIEMPRE se toma de la base de datos, nunca del cliente.
    const ids = [...new Set(items.map((item) => item.id))];
    const result = await pool.query<ProductRow>(
      "SELECT id, precio FROM productos WHERE id = ANY($1::int[])",
      [ids]
    );

    const priceById = new Map<number, number>();
    for (const row of result.rows) {
      priceById.set(Number(row.id), Number(row.precio ?? 0));
    }

    let subtotal = 0;
    for (const item of items) {
      const precio = priceById.get(item.id);
      if (precio === undefined) {
        return NextResponse.json(
          { msg: `Producto no encontrado: ${item.id}` },
          { status: 400 }
        );
      }
      subtotal += precio * item.cantidad;
    }

    const shipping =
      shippingMethod === "delivery" ? SHIPPING_COST : 0;
    const total = subtotal + shipping;

    if (total <= 0) {
      return NextResponse.json(
        { msg: "El monto total del pedido es inválido" },
        { status: 400 }
      );
    }

    // Wompi exige el monto en centavos.
    const amountInCents = Math.round(total * 100);
    const currency = WOMPI_CURRENCY;

    const reference = `BYTEMARKET-${Date.now()}-${randomUUID()
      .slice(0, 8)
      .toUpperCase()}`;

    const signature = generateIntegritySignature(
      reference,
      amountInCents,
      currency
    );

    const redirectUrl = `${APP_URL}/ecommers/pago-confirmacion`;

    return NextResponse.json(
      {
        reference,
        amountInCents,
        currency,
        signature,
        publicKey: WOMPI_PUBLIC_KEY,
        redirectUrl,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error preparando el pago:", error);
    return NextResponse.json(
      { msg: "Error interno del servidor al preparar el pago" },
      { status: 500 }
    );
  }
}
