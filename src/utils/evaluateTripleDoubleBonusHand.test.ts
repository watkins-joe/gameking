import { describe, expect, it } from "vitest";
import { TRIPLE_DOUBLE_BONUS_HAND_TYPES } from "../config/tripleDoubleBonus";
import { evaluateTripleDoubleBonusHand } from "./evaluateTripleDoubleBonusHand";

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("evaluateTripleDoubleBonusHand", () => {
  it.each([
    {
      name: "royal flush",
      cards: [10, 11, 12, 13, 14].map((rank) => card(0, rank)),
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.ROYAL_FLUSH,
    },
    {
      name: "four aces with a 2, 3, or 4 kicker",
      cards: [card(0, 14), card(1, 14), card(2, 14), card(3, 14), card(0, 2)],
      expected:
        TRIPLE_DOUBLE_BONUS_HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR,
    },
    {
      name: "four aces with another kicker",
      cards: [card(0, 14), card(1, 14), card(2, 14), card(3, 14), card(0, 7)],
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.FOUR_ACES,
    },
    {
      name: "four 2s, 3s, or 4s with an ace kicker",
      cards: [card(0, 2), card(1, 2), card(2, 2), card(3, 2), card(0, 14)],
      expected:
        TRIPLE_DOUBLE_BONUS_HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR,
    },
    {
      name: "four 2s, 3s, or 4s with another kicker",
      cards: [card(0, 3), card(1, 3), card(2, 3), card(3, 3), card(0, 7)],
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.FOUR_TWOS_THREE_FOURS,
    },
    {
      name: "four 5s through kings",
      cards: [card(0, 9), card(1, 9), card(2, 9), card(3, 9), card(0, 3)],
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.FOUR_FIVES_THRU_KINGS,
    },
    {
      name: "straight flush",
      cards: [4, 5, 6, 7, 8].map((rank) => card(0, rank)),
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.STRAIGHT_FLUSH,
    },
    {
      name: "full house",
      cards: [card(0, 10), card(1, 10), card(2, 10), card(0, 4), card(1, 4)],
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.FULL_HOUSE,
    },
    {
      name: "flush",
      cards: [2, 4, 7, 9, 11].map((rank) => card(0, rank)),
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.FLUSH,
    },
    {
      name: "ace-low straight",
      cards: [card(0, 14), card(1, 2), card(2, 3), card(3, 4), card(0, 5)],
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.STRAIGHT,
    },
    {
      name: "three of a kind",
      cards: [card(0, 12), card(1, 12), card(2, 12), card(3, 2), card(0, 7)],
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.THREE_OF_A_KIND,
    },
    {
      name: "two pair",
      cards: [card(0, 14), card(1, 14), card(2, 9), card(3, 9), card(0, 5)],
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.TWO_PAIR,
    },
    {
      name: "jacks or better",
      cards: [card(0, 11), card(1, 11), card(2, 2), card(3, 5), card(0, 9)],
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.JACKS_OR_BETTER,
    },
    {
      name: "high card",
      cards: [46, 10, 14, 12, 18],
      expected: TRIPLE_DOUBLE_BONUS_HAND_TYPES.HIGH_CARD,
    },
  ])("recognizes $name", ({ cards, expected }) => {
    expect(evaluateTripleDoubleBonusHand(cards)).toBe(expected);
  });

  it("recognizes four of a kind when a fourth nine is drawn", () => {
    const startingHand = [7, 20, 33, 14, 8];
    const finalHand = [7, 20, 33, 46, 8];

    expect(evaluateTripleDoubleBonusHand(startingHand)).toBe(
      TRIPLE_DOUBLE_BONUS_HAND_TYPES.THREE_OF_A_KIND,
    );
    expect(evaluateTripleDoubleBonusHand(finalHand)).toBe(
      TRIPLE_DOUBLE_BONUS_HAND_TYPES.FOUR_FIVES_THRU_KINGS,
    );
  });

  it("keeps three of a kind when a drawn nine does not match the triplet", () => {
    const finalHand = [5, 18, 31, 12, 7];

    expect(evaluateTripleDoubleBonusHand(finalHand)).toBe(
      TRIPLE_DOUBLE_BONUS_HAND_TYPES.THREE_OF_A_KIND,
    );
  });

  it("does not classify a pair of queens as three of a kind", () => {
    const finalHand = [46, 23, 10, 17, 8];

    expect(evaluateTripleDoubleBonusHand(finalHand)).toBe(
      TRIPLE_DOUBLE_BONUS_HAND_TYPES.JACKS_OR_BETTER,
    );
  });

  it("recognizes two held aces and two drawn nines as two pair", () => {
    const finalHand = [12, 25, 7, 20, 5];

    expect(evaluateTripleDoubleBonusHand(finalHand)).toBe(
      TRIPLE_DOUBLE_BONUS_HAND_TYPES.TWO_PAIR,
    );
  });

  it("does not classify a single pair of jacks as two pair", () => {
    const finalHand = [28, 46, 48, 9, 36];

    expect(evaluateTripleDoubleBonusHand(finalHand)).toBe(
      TRIPLE_DOUBLE_BONUS_HAND_TYPES.JACKS_OR_BETTER,
    );
  });

  it("does not award a hand with no pair", () => {
    const finalHand = [46, 10, 14, 12, 18];

    expect(evaluateTripleDoubleBonusHand(finalHand)).toBe(
      TRIPLE_DOUBLE_BONUS_HAND_TYPES.HIGH_CARD,
    );
  });

  it("does not award a pair below jacks", () => {
    const cards = [
      card(0, 10),
      card(1, 10),
      card(0, 3),
      card(1, 6),
      card(2, 8),
    ];

    expect(evaluateTripleDoubleBonusHand(cards)).toBe(
      TRIPLE_DOUBLE_BONUS_HAND_TYPES.HIGH_CARD,
    );
  });

  it("recognizes a non-flush Broadway as a straight, not a royal flush", () => {
    const cards = [
      card(0, 10),
      card(1, 11),
      card(2, 12),
      card(3, 13),
      card(1, 14),
    ];

    expect(evaluateTripleDoubleBonusHand(cards)).toBe(
      TRIPLE_DOUBLE_BONUS_HAND_TYPES.STRAIGHT,
    );
  });

  it.each([
    { name: "wrong number of cards", cards: [0, 1, 2, 3] },
    { name: "negative card ID", cards: [-1, 1, 2, 3, 4] },
    { name: "card ID above the deck", cards: [0, 1, 2, 3, 52] },
    { name: "non-integer card ID", cards: [0, 1, 2, 3, 4.5] },
  ])("rejects $name", ({ cards }) => {
    expect(() => evaluateTripleDoubleBonusHand(cards)).toThrow(RangeError);
  });

  it("rejects duplicate physical cards", () => {
    expect(() => evaluateTripleDoubleBonusHand([0, 1, 2, 3, 3])).toThrow(
      "A poker hand cannot contain duplicate cards.",
    );
  });
});
