import { describe, expect, it } from "vitest";
import { HAND_TYPES } from "../config/gameConfig";
import { ROYAL_ACES_BONUS_HAND_TYPES as HAND } from "../config/royalAcesBonus";
import { evaluateRoyalAcesBonusHand } from "./evaluateRoyalAcesBonusHand";

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("evaluateRoyalAcesBonusHand", () => {
  it.each([
    {
      name: "royal flush",
      cards: [10, 11, 12, 13, 14].map((rank) => card(0, rank)),
      expected: HAND.ROYAL_FLUSH,
    },
    {
      name: "straight flush",
      cards: [5, 6, 7, 8, 9].map((rank) => card(1, rank)),
      expected: HAND.STRAIGHT_FLUSH,
    },
    {
      name: "four aces with a low kicker",
      cards: [card(0, 14), card(1, 14), card(2, 14), card(3, 14), card(0, 2)],
      expected: HAND.FOUR_ACES,
    },
    {
      name: "four twos, threes, or fours",
      cards: [card(0, 3), card(1, 3), card(2, 3), card(3, 3), card(0, 7)],
      expected: HAND.FOUR_TWOS_THREE_FOURS,
    },
    {
      name: "four fives through kings",
      cards: [card(0, 13), card(1, 13), card(2, 13), card(3, 13), card(0, 7)],
      expected: HAND.FOUR_FIVES_THRU_KINGS,
    },
    {
      name: "pair of aces",
      cards: [card(0, 14), card(1, 14), card(0, 4), card(1, 7), card(2, 9)],
      expected: HAND.PAIR_OF_ACES,
    },
    {
      name: "pair of kings does not pay",
      cards: [card(0, 13), card(1, 13), card(0, 4), card(1, 7), card(2, 9)],
      expected: HAND_TYPES.HIGH_CARD,
    },
  ])("recognizes $name", ({ cards, expected }) => {
    expect(evaluateRoyalAcesBonusHand(cards)).toBe(expected);
  });

  it("rejects malformed hands", () => {
    expect(() => evaluateRoyalAcesBonusHand([0, 1, 2, 3])).toThrow(RangeError);
    expect(() => evaluateRoyalAcesBonusHand([0, 1, 2, 3, 52])).toThrow(
      RangeError,
    );
  });
});
