import { generateOrderCode } from "@/lib/order-state";
import type { CreateOrderInput, OrderProvider, OrderRecord } from "@/lib/orders/types";

const STORAGE_KEY = "corte_noble_demo_orders_v1";
const CHANNEL_NAME = "corte_noble_orders_sync_v1";

/**
 * Pre-loaded demo orders so /pedido/[code] and /despacho are never empty in portfolio demos:
 * - CAR-1001: Delivery order currently "preparing"
 * - CAR-1002: Pickup order already "ready_pickup" with verified scale total
 */
export function buildSeedDemoOrders(now: Date = new Date()): OrderRecord[] {
  const iso = now.toISOString();
  return [
    {
      id: "seed-car-1001",
      code: "CAR-1001",
      customerName: "Carlos Méndez (Demo)",
      customerWhatsapp: "0414-555-0912",
      fulfillment: "delivery",
      deliveryZoneLabel: "Chacao / Los Palos Grandes / Altamira",
      deliveryAddress: "Av. Francisco de Miranda, Res. Parque, Piso 6",
      paymentMethod: "Pago Móvil (Tasa BCV)",
      items: [
        {
          id: "i-1",
          productId: "solomo-cuerito",
          productName: "Solomo de Cuerito",
          saleMode: "weight",
          orderMode: "weight",
          pricePerUnitUsd: 9.8,
          grams: 1000,
          cutPreference: "En bistec fino",
          lineTotalUsd: 9.8,
        },
        {
          id: "i-2",
          productId: "carne-molida",
          productName: "Carne Molida de Primera",
          saleMode: "weight",
          orderMode: "budget",
          pricePerUnitUsd: 8.2,
          grams: 610,
          budgetUsd: 5,
          cutPreference: "Molida 1 vez (baja en grasa)",
          lineTotalUsd: 5,
        },
      ],
      totals: {
        itemsSubtotalUsd: 14.8,
        deliveryFeeUsd: 2,
        deliveryPending: false,
        totalUsd: 16.8,
        totalVes: null,
      },
      status: "preparing",
      createdAtIso: iso,
      updatedAtIso: iso,
    },
    {
      id: "seed-car-1002",
      code: "CAR-1002",
      customerName: "Elena Morales (Demo)",
      customerWhatsapp: "0422-555-3318",
      fulfillment: "pickup",
      paymentMethod: "Pago Móvil (Tasa BCV)",
      items: [
        {
          id: "i-3",
          productId: "jamon-pierna",
          productName: "Jamón de Pierna Superior",
          saleMode: "weight",
          orderMode: "weight",
          pricePerUnitUsd: 10.5,
          grams: 250,
          cutPreference: "Rebanado fino (sándwich)",
          lineTotalUsd: 2.63,
        },
        {
          id: "i-4",
          productId: "queso-paisa",
          productName: "Queso Blanco Pasteurizado",
          saleMode: "weight",
          orderMode: "weight",
          pricePerUnitUsd: 9.2,
          grams: 500,
          cutPreference: "Rebanado",
          lineTotalUsd: 4.6,
        },
      ],
      totals: {
        itemsSubtotalUsd: 7.23,
        deliveryFeeUsd: 0,
        deliveryPending: false,
        totalUsd: 7.23,
        totalVes: null,
      },
      verifiedTotalUsd: 7.35,
      status: "ready_pickup",
      createdAtIso: iso,
      updatedAtIso: iso,
    },
  ];
}

export class DemoOrderProvider implements OrderProvider {
  readonly mode = "demo" as const;

  private readStorage(): OrderRecord[] {
    if (typeof window === "undefined") {
      return buildSeedDemoOrders();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = buildSeedDemoOrders();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as OrderRecord[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : buildSeedDemoOrders();
    } catch {
      return buildSeedDemoOrders();
    }
  }

  private writeStorage(orders: OrderRecord[]): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel(CHANNEL_NAME);
        channel.postMessage({ type: "orders_updated", at: Date.now() });
        channel.close();
      }
    } catch {
      // Ignore restricted storage errors
    }
  }

  async listOrders(): Promise<OrderRecord[]> {
    return this.readStorage();
  }

  async getOrderByCode(code: string): Promise<OrderRecord | null> {
    const normalized = code.trim().toUpperCase();
    const list = this.readStorage();
    return list.find((order) => order.code.toUpperCase() === normalized) ?? null;
  }

  async createOrder(input: CreateOrderInput): Promise<OrderRecord> {
    const existing = this.readStorage();
    const code = generateOrderCode(existing.map((o) => o.code));
    const nowIso = new Date().toISOString();

    const record: OrderRecord = {
      id: `demo-${Date.now()}`,
      code,
      customerName: input.customerName.trim(),
      customerWhatsapp: input.customerWhatsapp.trim(),
      fulfillment: input.fulfillment,
      deliveryZoneLabel: input.deliveryZoneLabel,
      deliveryAddress: input.deliveryAddress?.trim() || undefined,
      paymentMethod: input.paymentMethod,
      items: input.items,
      totals: input.totals,
      status: "received",
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    };

    const next = [record, ...existing];
    this.writeStorage(next);
    return record;
  }

  async updateOrder(
    code: string,
    patch: { status?: OrderRecord["status"]; verifiedTotalUsd?: number },
  ): Promise<OrderRecord | null> {
    const normalized = code.trim().toUpperCase();
    const existing = this.readStorage();
    let updated: OrderRecord | null = null;

    const next = existing.map((order) => {
      if (order.code.toUpperCase() !== normalized) return order;
      updated = {
        ...order,
        status: patch.status ?? order.status,
        verifiedTotalUsd:
          patch.verifiedTotalUsd !== undefined ? patch.verifiedTotalUsd : order.verifiedTotalUsd,
        updatedAtIso: new Date().toISOString(),
      };
      return updated;
    });

    if (updated) {
      this.writeStorage(next);
    }
    return updated;
  }

  subscribe(listener: () => void): () => void {
    if (typeof window === "undefined") {
      return () => {};
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        listener();
      }
    };
    window.addEventListener("storage", onStorage);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = () => listener();
    }

    return () => {
      window.removeEventListener("storage", onStorage);
      if (channel) {
        channel.close();
      }
    };
  }
}
