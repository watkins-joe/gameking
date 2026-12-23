import { describe, expect, it } from "vitest";
import { getPayoutCountUpProgress } from "./payoutCountUp";

describe("getPayoutCountUpProgress", () => {
  it.each([
    { credits: 249, rate: 20 },
    { credits: 250, rate: 30 },
    { credits: 499, rate: 30 },
    { credits: 500, rate: 40 },
    { credits: 999, rate: 40 },
    { credits: 1_000, rate: 80 },
    { credits: 1_999, rate: 80 },
    { credits: 2_000, rate: 160 },
  ])(
    "counts $credits credits at $rate credits per second",
    ({ credits, rate }) => {
      expect(getPayoutCountUpProgress(1_000, credits)).toBeCloseTo(
        Math.min(1, rate / credits),
      );
    },
  );

  it("completes large wins within 60 seconds", () => {
    expect(getPayoutCountUpProgress(60_000, 20_000)).toBe(1);
    expect(getPayoutCountUpProgress(30_000, 20_000)).toBe(0.5);
  });

  it("does not advance before elapsed time begins or beyond completion", () => {
    expect(getPayoutCountUpProgress(-100, 100)).toBe(0);
    expect(getPayoutCountUpProgress(60_000, 100)).toBe(1);
  });

  it("rejects invalid payout totals", () => {
    expect(() => getPayoutCountUpProgress(1_000, Number.NaN)).toThrow(
      RangeError,
    );
    expect(() => getPayoutCountUpProgress(1_000, -1)).toThrow(RangeError);
  });
});
