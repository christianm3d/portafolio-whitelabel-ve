export type FulfillmentType = "pickup" | "delivery";

export type OrderStatus =
  | "received"
  | "preparing"
  | "ready_pickup"
  | "on_the_way"
  | "delivered"
  | "cancelled";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  received: "Recibido",
  preparing: "En preparación y pesaje",
  ready_pickup: "Listo para retirar",
  on_the_way: "En camino a domicilio",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export function getFlowSteps(fulfillment: FulfillmentType): OrderStatus[] {
  return fulfillment === "pickup"
    ? ["received", "preparing", "ready_pickup", "delivered"]
    : ["received", "preparing", "on_the_way", "delivered"];
}

export function getNextOrderStatus(
  current: OrderStatus,
  fulfillment: FulfillmentType,
): OrderStatus | null {
  if (current === "cancelled" || current === "delivered") {
    return null;
  }
  const flow = getFlowSteps(fulfillment);
  const idx = flow.indexOf(current);
  if (idx === -1 || idx + 1 >= flow.length) {
    return null;
  }
  return flow[idx + 1] ?? null;
}

export function isValidStatusTransition(
  from: OrderStatus,
  to: OrderStatus,
  fulfillment: FulfillmentType,
): boolean {
  if (from === to) return true;
  if (to === "cancelled") {
    return from !== "delivered";
  }
  if (from === "cancelled") {
    return to === "received";
  }
  const flow = getFlowSteps(fulfillment);
  return flow.includes(to);
}

export function generateOrderCode(existingCodes: string[]): string {
  const numericCodes = existingCodes
    .map((code) => {
      const match = /^CAR-(\d+)$/i.exec(code.trim());
      return match ? Number(match[1]) : 0;
    })
    .filter((n) => Number.isFinite(n) && n > 0);

  const highest = numericCodes.length > 0 ? Math.max(...numericCodes) : 1000;
  return `CAR-${highest + 1}`;
}
