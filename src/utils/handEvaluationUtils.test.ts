import { describe, expect, it } from "vitest";
import { isFourAcesBonus } from "./handEvaluationUtils";

describe("isFourAcesBonus", () => {
  it.each([
    { name: "four aces in positions 0 through 3", ranks: [14, 14, 14, 14, 7] },
    { name: "four aces in positions 1 through 4", ranks: [7, 14, 14, 14, 14] },
  ])("recognizes $name", ({ ranks }) => {
    expect(isFourAcesBonus(ranks)).toBe(true);
  });

  it.each([
    { name: "gap after the first ace", ranks: [14, 7, 14, 14, 14] },
    { name: "gap before the last ace", ranks: [14, 14, 14, 7, 14] },
  ])("rejects four nonconsecutive aces: $name", ({ ranks }) => {
    expect(isFourAcesBonus(ranks)).toBe(false);
  });
});
