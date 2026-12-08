import { describe, expect, it } from "vitest";
import { DEUCES_WILD_HAND_TYPES } from "../config/deucesWildConfig";
import { HAND_TYPES } from "../config/gameConfig";
import {
  PICK_PAIRS_DEUCES_WILD_HAND_TYPES,
} from "../config/pickPairsDeucesWildConfig";
import { PICK_PAIRS_HAND_TYPES } from "../config/pickPairsConfig";
import { evaluatePickPairsInitialHand } from "./evaluatePickPairsInitialHand";

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("evaluatePickPairsInitialHand", () => {
  it("recognizes a pair of 9s or 10s among the four exposed DDB cards", () => {
    const cards = [
      card(0, 9),
      card(1, 9),
      card(2, 4),
      card(3, 7),
    ];

    expect(
      evaluatePickPairsInitialHand(
        "pick-a-pair-double-double-bonus",
        cards,
      ),
    ).toBe(PICK_PAIRS_HAND_TYPES.PAIR_OF_NINES_OR_TENS);
  });

  it("evaluates each stack against the base cards instead of combining both tops", () => {
    const baseNineAndQueen = [card(0, 9), card(1, 12)];
    const stackTopNinesAndQueens = [card(2, 9), card(3, 12)];

    expect(
      evaluatePickPairsInitialHand("pick-a-pair-double-double-bonus", [
        ...baseNineAndQueen,
        ...stackTopNinesAndQueens,
      ]),
    ).toBe(HAND_TYPES.JACKS_OR_BETTER);
  });

  it("does not mistake three visible queens across both stacks for three of a kind", () => {
    const cards = [
      card(1, 2),
      card(2, 12),
      card(3, 12),
      card(0, 12),
    ];

    expect(
      evaluatePickPairsInitialHand(
        "pick-a-pair-double-double-bonus",
        cards,
      ),
    ).toBe(HAND_TYPES.JACKS_OR_BETTER);
  });

  it("chooses three of a kind over the other stack's pair", () => {
    const cards = [
      card(0, 12),
      card(1, 12),
      card(2, 12),
      card(3, 9),
    ];

    expect(
      evaluatePickPairsInitialHand(
        "pick-a-pair-double-double-bonus",
        cards,
      ),
    ).toBe(HAND_TYPES.THREE_OF_A_KIND);
  });

  it("returns the shared rank when both stacks produce the same rank", () => {
    const cards = [
      card(0, 12),
      card(1, 3),
      card(2, 12),
      card(3, 12),
    ];

    expect(
      evaluatePickPairsInitialHand(
        "pick-a-pair-double-double-bonus",
        cards,
      ),
    ).toBe(HAND_TYPES.JACKS_OR_BETTER);
  });

  it("returns no initial win for a non-qualifying DDB pair", () => {
    const cards = [
      card(0, 8),
      card(1, 8),
      card(2, 4),
      card(3, 7),
    ];

    expect(
      evaluatePickPairsInitialHand(
        "pick-a-pair-double-double-bonus",
        cards,
      ),
    ).toBeNull();
  });

  it("evaluates Deuces Wild candidates separately and chooses the higher rank", () => {
    const pairOfAces = [
      card(0, 14),
      card(1, 14),
      card(2, 5),
      card(3, 8),
    ];
    const wildTrips = [card(0, 14), card(1, 14), 0, card(2, 8)];

    expect(
      evaluatePickPairsInitialHand("pick-a-pair-deuces-wild", pairOfAces),
    ).toBe(PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES);
    expect(
      evaluatePickPairsInitialHand("pick-a-pair-deuces-wild", wildTrips),
    ).toBe(DEUCES_WILD_HAND_TYPES.THREE_OF_A_KIND);
  });

  it("does not show a pair of aces for a deuce without a natural ace", () => {
    const cards = [card(0, 2), card(1, 3), card(2, 5), card(3, 7)];

    expect(
      evaluatePickPairsInitialHand("pick-a-pair-deuces-wild", cards),
    ).toBeNull();
  });

  it("rejects views with the wrong number of visible cards or duplicates", () => {
    expect(() =>
      evaluatePickPairsInitialHand("pick-a-pair-double-double-bonus", [0, 1, 2]),
    ).toThrow(RangeError);
    expect(() =>
      evaluatePickPairsInitialHand(
        "pick-a-pair-double-double-bonus",
        [0, 1, 2, 3, 4],
      ),
    ).toThrow(RangeError);
    expect(() =>
      evaluatePickPairsInitialHand(
        "pick-a-pair-double-double-bonus",
        [0, 1, 2, 2],
      ),
    ).toThrow("An initial Pick a Pair view cannot contain duplicate cards.");
  });
});
