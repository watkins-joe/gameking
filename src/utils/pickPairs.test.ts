import { describe, expect, it } from "vitest";
import { createPickPairsRound, getPickPairsFinalCardIds } from "./pickPairs";

describe("Pick a Pair round helpers", () => {
  it("splits eight cards into base cards and two stacks", () => {
    expect(createPickPairsRound([0, 1, 2, 3, 4, 5, 6, 7])).toEqual({
      baseCardIds: [0, 1],
      stacks: {
        A: [2, 3, 4],
        B: [5, 6, 7],
      },
      selectedStack: null,
    });
  });

  it("combines only the chosen stack with the base cards", () => {
    const round = createPickPairsRound([0, 1, 2, 3, 4, 5, 6, 7]);

    expect(getPickPairsFinalCardIds(round, "B")).toEqual([0, 1, 5, 6, 7]);
  });

  it.each([
    { name: "wrong card count", cards: [0, 1, 2] },
    { name: "invalid card ID", cards: [0, 1, 2, 3, 4, 5, 6, 52] },
    { name: "non-integer card ID", cards: [0, 1, 2, 3, 4, 5, 6, 7.5] },
    { name: "duplicate card", cards: [0, 1, 2, 3, 4, 5, 6, 6] },
  ])("rejects $name", ({ cards }) => {
    expect(() => createPickPairsRound(cards)).toThrow();
  });
});
