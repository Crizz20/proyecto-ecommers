import { createHash } from "node:crypto";

export const WOMPI_PUBLIC_KEY = process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY;
export const WOMPI_PRIVATE_KEY = process.env.WOMPI_PRIVATE_KEY;
export const WOMPI_INTEGRITY_SECRET = process.env.WOMPI_INTEGRITY_SECRET;
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

export const WOMPI_CURRENCY = "COP";

/**
 * Genera la firma de integridad que exige Wompi:
 * SHA-256 de `reference + amountInCents + currency + integritySecret`.
 */
export function generateIntegritySignature(
  reference: string,
  amountInCents: number,
  currency: string = WOMPI_CURRENCY
): string {
  const payload = `${reference}${amountInCents}${currency}${
    WOMPI_INTEGRITY_SECRET ?? ""
  }`;
  return createHash("sha256").update(payload).digest("hex");
}

/**
 * Lista de variables de entorno de Wompi que faltan. Se usa en el endpoint
 * para responder con un error claro en lugar de enviar `undefined`.
 */
export function missingWompiVariables(): string[] {
  const missing: string[] = [];

  if (!WOMPI_PUBLIC_KEY) missing.push("NEXT_PUBLIC_WOMPI_PUBLIC_KEY");
  if (!WOMPI_INTEGRITY_SECRET) missing.push("WOMPI_INTEGRITY_SECRET");
  if (!APP_URL) missing.push("NEXT_PUBLIC_APP_URL");

  return missing;
}
