import { DemoOrderProvider } from "@/lib/orders/demo-provider";
import type { OrderProvider } from "@/lib/orders/types";

export * from "@/lib/orders/types";
export { DemoOrderProvider, buildSeedDemoOrders } from "@/lib/orders/demo-provider";

let cachedProvider: OrderProvider | null = null;

/**
 * Returns the active OrderProvider.
 * Nivel 2 (Demo): DemoOrderProvider (localStorage + BroadcastChannel cross-tab sync).
 * Nivel 3 (Production Client): swap here for SupabaseOrderProvider (Postgres Realtime + Auth/RLS).
 */
export function getOrderProvider(): OrderProvider {
  if (!cachedProvider) {
    cachedProvider = new DemoOrderProvider();
  }
  return cachedProvider;
}
