import { describe, expect, it } from "vitest";
import { DEUCES_WILD_HAND_TYPES } from "../config/deucesWildConfig";
import { GAMES } from "../config/games";

const HAND = DEUCES_WILD_HAND_TYPES;
const evaluate = GAMES["deuces-wild-double-bonus"].evaluateHand;

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("Deuces Wild hand evaluation", () => {
  it.each([
    {
      name: "natural royal flush",
      cards: [10, 11, 12, 13, 14].map((rank) => card(0, rank)),
      expected: HAND.ROYAL_FLUSH_NO_DEUCES,
    },
    {
      name: "four deuces with an ace",
      cards: [card(0, 2), card(1, 2), card(2, 2), card(3, 2), card(0, 14)],
      expected: HAND.FOUR_DEUCES_WITH_ACE,
    },
    {
      name: "four deuces without an ace",
      cards: [card(0, 2), card(1, 2), card(2, 2), card(3, 2), card(0, 3)],
      expected: HAND.FOUR_DEUCES,
    },
    {
      name: "wild royal flush",
      cards: [10, 11, 12, 13].map((rank) => card(0, rank)).concat(card(1, 2)),
      expected: HAND.ROYAL_FLUSH_WITH_DEUCES,
    },
    {
      name: "five aces",
      cards: [card(0, 14), card(1, 14), card(2, 14), card(0, 2), card(1, 2)],
      expected: HAND.FIVE_ACES,
    },
    {
      name: "five 3s, 4s, or 5s",
      cards: [card(0, 5), card(1, 5), card(2, 5), card(0, 2), card(1, 2)],
      expected: HAND.FIVE_THREES_FOURS_FIVES,
    },
    {
      name: "five 6s through kings",
      cards: [card(0, 13), card(1, 13), card(2, 13), card(0, 2), card(1, 2)],
      expected: HAND.FIVE_SIXES_THRU_KINGS,
    },
    {
      name: "natural straight flush",
      cards: [5, 6, 7, 8, 9].map((rank) => card(2, rank)),
      expected: HAND.STRAIGHT_FLUSH,
    },
    {
      name: "wild straight flush",
      cards: [3, 4, 5, 6].map((rank) => card(0, rank)).concat(card(1, 2)),
      expected: HAND.STRAIGHT_FLUSH,
    },
    {
      name: "four of a kind",
      cards: [card(0, 9), card(1, 9), card(2, 9), card(3, 2), card(0, 4)],
      expected: HAND.FOUR_OF_A_KIND,
    },
    {
      name: "full house",
      cards: [card(0, 13), card(1, 13), card(2, 12), card(3, 12), card(0, 2)],
      expected: HAND.FULL_HOUSE,
    },
    {
      name: "flush with a deuce",
      cards: [3, 5, 8, 11].map((rank) => card(0, rank)).concat(card(1, 2)),
      expected: HAND.FLUSH,
    },
    {
      name: "straight with a deuce",
      cards: [
        card(0, 3),
        card(1, 4),
        card(2, 5),
        card(3, 6),
        card(0, 2),
      ],
      expected: HAND.STRAIGHT,
    },
    {
      name: "three of a kind",
      cards: [card(0, 9), card(1, 9), card(0, 2), card(0, 3), card(2, 12)],
      expected: HAND.THREE_OF_A_KIND,
    },
    {
      name: "high card",
      cards: [card(0, 3), card(1, 5), card(2, 8), card(3, 10), card(0, 12)],
      expected: "high_card",
    },
  ])("recognizes $name", ({ cards, expected }) => {
    expect(evaluate(cards)).toBe(expected);
  });

  it("does not classify three queens with a three and nine as four of a kind", () => {
    const cardIds = [10, 23, 36, 1, 46];

    expect(GAMES["deuces-wild-double-bonus"].evaluateHand(cardIds)).toBe(
      DEUCES_WILD_HAND_TYPES.THREE_OF_A_KIND,
    );
  });

  it("does not classify a pair of queens as three of a kind", () => {
    const cardIds = [46, 23, 10, 17, 8];

    expect(GAMES["deuces-wild-double-bonus"].evaluateHand(cardIds)).toBe(
      "high_card",
    );
  });

  it("uses a wild card for a Broadway straight when suits do not match", () => {
    const cards = [
      card(0, 10),
      card(1, 11),
      card(2, 12),
      card(3, 13),
      card(0, 2),
    ];

    expect(evaluate(cards)).toBe(HAND.STRAIGHT);
  });

  it("uses a wild card for an ace-low straight", () => {
    const cards = [
      card(0, 14),
      card(1, 3),
      card(2, 4),
      card(3, 5),
      card(0, 2),
    ];

    expect(evaluate(cards)).toBe(HAND.STRAIGHT);
  });

  it("does not use a wild card to hide duplicate ranks in a straight", () => {
    const cards = [card(0, 4), card(1, 4), card(2, 5), card(3, 6), card(0, 2)];

    expect(evaluate(cards)).toBe(HAND.THREE_OF_A_KIND);
  });

  it("does not turn a low natural pair into a paying hand", () => {
    const cards = [card(0, 10), card(1, 10), card(0, 4), card(1, 6), card(2, 9)];

    expect(evaluate(cards)).toBe("high_card");
  });

  it.each([
    { name: "wrong number of cards", cards: [0, 1, 2, 3] },
    { name: "negative card ID", cards: [-1, 1, 2, 3, 4] },
    { name: "card ID above the deck", cards: [0, 1, 2, 3, 52] },
    { name: "non-integer card ID", cards: [0, 1, 2, 3, 4.5] },
  ])("rejects $name", ({ cards }) => {
    expect(() => evaluate(cards)).toThrow(RangeError);
  });

  it("rejects duplicate physical cards", () => {
    expect(() => evaluate([0, 1, 2, 3, 3])).toThrow(
      "A poker hand cannot contain duplicate cards.",
    );
  });
});
