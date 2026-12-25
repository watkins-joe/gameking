import { describe, expect, it } from "vitest";
import { isFourAcesBonus } from "./handEvaluationUtils";

describe("isFourAcesBonus", () => {
  it.each([
    {
      name: "four aces bonus in positions 0 through 3",
      cardIds: [12, 25, 38, 51, 7],
    },
    {
      name: "four aces bonus in positions 1 through 4",
      cardIds: [7, 12, 25, 38, 51],
    },
  ])("recognizes $name", ({ cardIds }) => {
    expect(isFourAcesBonus(cardIds)).toBe(true);
  });

  it.each([
    { name: "gap after the first ace", ranks: [12, 7, 25, 38, 51] },
    { name: "gap before the last ace", ranks: [12, 25, 38, 7, 51] },
  ])("rejects four aces bonus for nonconsecutive aces: $name", ({ ranks }) => {
    expect(isFourAcesBonus(ranks)).toBe(false);
  });
});
