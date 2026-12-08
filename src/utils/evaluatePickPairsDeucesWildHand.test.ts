import { describe, expect, it } from "vitest";
import { DEUCES_WILD_HAND_TYPES } from "../config/deucesWildConfig";
import { PICK_PAIRS_DEUCES_WILD_HAND_TYPES } from "../config/pickPairsDeucesWildConfig";
import { evaluatePickPairsDeucesWildHand } from "./evaluatePickPairsDeucesWildHand";

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("evaluatePickPairsDeucesWildHand", () => {
  it("combines all five-of-a-kind variants into the paytable category", () => {
    const fiveAces = [
      0,
      card(0, 14),
      card(1, 14),
      card(2, 14),
      card(3, 14),
    ];
    const fiveThrees = [
      0,
      card(0, 3),
      card(1, 3),
      card(2, 3),
      card(3, 3),
    ];

    expect(evaluatePickPairsDeucesWildHand(fiveAces)).toBe(
      PICK_PAIRS_DEUCES_WILD_HAND_TYPES.FIVE_OF_A_KIND,
    );
    expect(evaluatePickPairsDeucesWildHand(fiveThrees)).toBe(
      PICK_PAIRS_DEUCES_WILD_HAND_TYPES.FIVE_OF_A_KIND,
    );
  });

  it("recognizes two pair and a natural pair of aces", () => {
    const twoPair = [
      card(0, 9),
      card(1, 9),
      card(2, 10),
      card(3, 10),
      card(0, 3),
    ];
    const pairOfAces = [
      card(0, 14),
      card(1, 14),
      card(0, 4),
      card(1, 7),
      card(2, 10),
    ];

    expect(evaluatePickPairsDeucesWildHand(twoPair)).toBe(
      PICK_PAIRS_DEUCES_WILD_HAND_TYPES.TWO_PAIR,
    );
    expect(evaluatePickPairsDeucesWildHand(pairOfAces)).toBe(
      PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES,
    );
  });

  it("uses a wild deuce with a natural ace for the pair-of-aces category", () => {
    const aceAndDeuce = [
      card(0, 14),
      card(1, 2),
      card(0, 4),
      card(1, 7),
      card(2, 10),
    ];

    expect(evaluatePickPairsDeucesWildHand(aceAndDeuce)).toBe(
      PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES,
    );
  });

  it("preserves the existing Deuces Wild special-hand classifications", () => {
    const fourDeucesWithAce = [
      0,
      13,
      26,
      39,
      card(0, 14),
    ];

    expect(evaluatePickPairsDeucesWildHand(fourDeucesWithAce)).toBe(
      DEUCES_WILD_HAND_TYPES.FOUR_DEUCES_WITH_ACE,
    );
  });

  it("preserves evaluator validation", () => {
    expect(() => evaluatePickPairsDeucesWildHand([0, 1, 2, 3])).toThrow(
      RangeError,
    );
  });
});
