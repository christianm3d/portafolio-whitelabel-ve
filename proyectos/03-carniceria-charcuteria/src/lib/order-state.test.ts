import { describe, expect, it } from "vitest";
import {
  generateOrderCode,
  getFlowSteps,
  getNextOrderStatus,
  isValidStatusTransition,
} from "@/lib/order-state";

describe("order state machine and code generator", () => {
  it("separates pickup and delivery flows cleanly", () => {
    expect(getFlowSteps("pickup")).toEqual([
      "received",
      "preparing",
      "ready_pickup",
      "delivered",
    ]);
    expect(getFlowSteps("delivery")).toEqual([
      "received",
      "preparing",
      "on_the_way",
      "delivered",
    ]);

    expect(getNextOrderStatus("preparing", "pickup")).toBe("ready_pickup");
    expect(getNextOrderStatus("preparing", "delivery")).toBe("on_the_way");
    expect(getNextOrderStatus("delivered", "pickup")).toBeNull();
    expect(getNextOrderStatus("cancelled", "delivery")).toBeNull();
  });

  it("validates status transitions and prevents cancelling delivered orders", () => {
    expect(isValidStatusTransition("preparing", "ready_pickup", "pickup")).toBe(true);
    expect(isValidStatusTransition("preparing", "on_the_way", "pickup")).toBe(false);
    expect(isValidStatusTransition("delivered", "cancelled", "delivery")).toBe(false);
    expect(isValidStatusTransition("cancelled", "received", "pickup")).toBe(true);
  });

  it("generates sequential CAR-XXXX codes above existing orders", () => {
    expect(generateOrderCode([])).toBe("CAR-1001");
    expect(generateOrderCode(["CAR-1001", "CAR-1002"])).toBe("CAR-1003");
    expect(generateOrderCode(["CAR-1010", "CAR-1004"])).toBe("CAR-1011");
  });
});
