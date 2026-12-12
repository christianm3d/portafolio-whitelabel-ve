import type { FulfillmentType, OrderStatus } from "@/lib/order-state";
import type { CartOrderItem, OrderTotals } from "@/lib/pricing";

export interface OrderRecord {
  id: string;
  code: string; // e.g. CAR-1001
  customerName: string;
  customerWhatsapp: string;
  fulfillment: FulfillmentType;
  deliveryZoneLabel?: string;
  deliveryAddress?: string;
  paymentMethod: string;
  items: CartOrderItem[];
  totals: OrderTotals;
  verifiedTotalUsd?: number; // Confirmed after weighing on butcher scale
  status: OrderStatus;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface CreateOrderInput {
  customerName: string;
  customerWhatsapp: string;
  fulfillment: FulfillmentType;
  deliveryZoneLabel?: string;
  deliveryAddress?: string;
  paymentMethod: string;
  items: CartOrderItem[];
  totals: OrderTotals;
}

/**
 * Adapter contract for butcher orders & live tracking.
 * Nivel 2 (Portfolio Demo): DemoOrderProvider (localStorage + BroadcastChannel/storage sync).
 * Nivel 3 (Real Client): swap in SupabaseOrderProvider (Postgres + Realtime + Auth/RLS).
 */
export interface OrderProvider {
  readonly mode: "demo" | "supabase";
  listOrders(): Promise<OrderRecord[]>;
  getOrderByCode(code: string): Promise<OrderRecord | null>;
  createOrder(input: CreateOrderInput): Promise<OrderRecord>;
  updateOrder(
    code: string,
    patch: { status?: OrderStatus; verifiedTotalUsd?: number },
  ): Promise<OrderRecord | null>;
  subscribe(listener: () => void): () => void;
}
