import { NextResponse } from "next/server";
import type { BcvRateResult } from "@/lib/pricing";

export const revalidate = 3600;

interface DolarApiResponse {
  promedio?: number;
  fechaActualizacion?: string;
}

/**
 * Fetches official BCV USD/VES rate with 1-hour ISR caching.
 * Never returns a stale hardcoded fallback rate: if the upstream API fails,
 * returns rate: null so the UI cleanly displays "Tasa BCV sujeta a verificación".
 */
export async function GET(): Promise<NextResponse<BcvRateResult>> {
  try {
    const response = await fetch("https://ve.dolarapi.com/v1/dolares/oficial", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4500),
    });

    if (!response.ok) {
      return NextResponse.json({ rate: null, updatedAt: null, source: null }, { status: 200 });
    }

    const data = (await response.json()) as DolarApiResponse;
    if (typeof data.promedio !== "number" || !Number.isFinite(data.promedio) || data.promedio <= 0) {
      return NextResponse.json({ rate: null, updatedAt: null, source: null }, { status: 200 });
    }

    return NextResponse.json(
      {
        rate: data.promedio,
        updatedAt: data.fechaActualizacion ?? new Date().toISOString(),
        source: "BCV (ve.dolarapi.com)",
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json({ rate: null, updatedAt: null, source: null }, { status: 200 });
  }
}
