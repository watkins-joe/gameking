import { describe, expect, it } from "vitest";
import { HAND_TYPES } from "../config/gameConfig";
import { PICK_PAIRS_HAND_TYPES } from "../config/pickPairsConfig";
import { evaluatePickPairsDoubleDoubleBonusHand } from "./evaluatePickPairsDoubleDoubleBonusHand";

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("evaluatePickPairsDoubleDoubleBonusHand", () => {
  it.each([9, 10])("awards a pair of %ss", (rank) => {
    const cards = [
      card(0, rank),
      card(1, rank),
      card(0, 2),
      card(1, 5),
      card(2, 8),
    ];

    expect(evaluatePickPairsDoubleDoubleBonusHand(cards)).toBe(
      PICK_PAIRS_HAND_TYPES.PAIR_OF_NINES_OR_TENS,
    );
  });

  it("does not award a lower pair", () => {
    const cards = [card(0, 8), card(1, 8), card(0, 2), card(1, 5), card(2, 10)];

    expect(evaluatePickPairsDoubleDoubleBonusHand(cards)).toBe(
      HAND_TYPES.HIGH_CARD,
    );
  });

  it("preserves jacks or better and stronger hand classifications", () => {
    const pairOfJacks = [
      card(0, 11),
      card(1, 11),
      card(0, 2),
      card(1, 5),
      card(2, 8),
    ];
    const twoPair = [
      card(0, 9),
      card(1, 9),
      card(0, 10),
      card(1, 10),
      card(2, 8),
    ];

    expect(evaluatePickPairsDoubleDoubleBonusHand(pairOfJacks)).toBe(
      HAND_TYPES.JACKS_OR_BETTER,
    );
    expect(evaluatePickPairsDoubleDoubleBonusHand(twoPair)).toBe(
      HAND_TYPES.TWO_PAIR,
    );
  });

  it("preserves evaluator validation", () => {
    expect(() => evaluatePickPairsDoubleDoubleBonusHand([0, 1, 2, 3])).toThrow(
      RangeError,
    );
  });
});
