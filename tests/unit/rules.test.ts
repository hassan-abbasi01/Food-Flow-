import { describe, expect, it } from "vitest";
import { formatHours, isWithinHours, parseClock, toClock } from "@/lib/hours";
import { activeStatuses, canChange, isFinished, type OrderActor } from "@/lib/order-state";
import { orderSteps } from "@/lib/order-status";
import { addressSchema } from "@/lib/validation";

describe("order state", () => {
  it("allows the normal path, each step by the right person only", () => {
    const actors: OrderActor[] = ["RESTAURANT_OWNER", "RESTAURANT_OWNER", "RESTAURANT_OWNER", "RIDER", "RIDER", "RIDER"];
    actors.forEach((actor, i) => {
      expect(canChange(orderSteps[i], orderSteps[i + 1], actor)).toBe(true);
      expect(canChange(orderSteps[i], orderSteps[i + 1], "CUSTOMER")).toBe(false);
    });
  });
  it("never leaves a finished state or skips a step", () => {
    expect(["DELIVERED", "REJECTED", "CANCELLED", "DELIVERY_FAILED"].every((s) => isFinished(s as never))).toBe(true);
    expect(activeStatuses).toHaveLength(6);
    expect(canChange("DELIVERED", "PENDING", "ADMIN")).toBe(false);
    expect(canChange("PENDING", "DELIVERED", "RIDER")).toBe(false);
  });
});

describe("opening hours", () => {
  const at = (clock: string) => new Date(`2026-12-28T${clock}:00+05:00`);
  it("handles closing after midnight", () => {
    const [open, close] = [17 * 60, 26 * 60]; // 5 PM to 2 AM
    expect(isWithinHours(open, close, at("18:00"))).toBe(true);
    expect(isWithinHours(open, close, at("01:30"))).toBe(true);
    expect(isWithinHours(open, close, at("02:00"))).toBe(false);
    expect(isWithinHours(open, close, at("12:00"))).toBe(false);
  });
  it("formats and reads times", () => {
    expect(formatHours(780, 1380)).toBe("1:00 PM to 11:00 PM");
    expect(formatHours(0, 1440)).toBe("Open 24 hours");
    expect(toClock(parseClock("13:05"))).toBe("13:05");
  });
});

describe("validation", () => {
  const address = { label: "Home", line: "House 1, Street 2", area: "G-9", city: "Islamabad", phone: "0300-123 4567", lat: "33.6", lng: "73.0" };
  it("cleans good input and refuses bad input", () => {
    expect(addressSchema.parse(address)).toMatchObject({ phone: "+923001234567", lat: 33.6 });
    expect(addressSchema.safeParse({ ...address, phone: "12345" }).success).toBe(false);
    expect(addressSchema.safeParse({ ...address, lat: "95" }).success).toBe(false);
  });
});
