import { describe, expect, it } from "vitest";
import {
  canDoubleBlackjackHand,
  canSplitBlackjackHand,
  dealBlackjackOpeningHands,
  dealBlackjackTestHands,
  getBlackjackHandOutcome,
  getBlackjackHandPayoutCredits,
  getBlackjackHandValue,
  isNaturalBlackjack,
  shouldDealerHit,
} from "./blackjack";

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("Blackjack hand utilities", () => {
  it("deals two cards to each hand in alternating order", () => {
    expect(dealBlackjackOpeningHands([0, 1, 2, 3])).toEqual({
      dealerCardIds: [1, 3],
      playerCardIds: [0, 2],
    });
  });

  it("deals eleven alternating cards to each hand for layout testing", () => {
    const deck = Array.from({ length: 22 }, (_, cardId) => cardId);
    const deal = dealBlackjackTestHands(deck);

    expect(deal.playerCardIds).toEqual([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20]);
    expect(deal.dealerCardIds).toEqual([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21]);
  });

  it("counts Aces as 11 when possible and reduces them to 1 to avoid busting", () => {
    expect(
      getBlackjackHandValue([card(0, 14), card(1, 6)]),
    ).toEqual({ total: 17, isSoft: true, isBust: false });
    expect(
      getBlackjackHandValue([
        card(0, 14),
        card(1, 14),
        card(2, 9),
      ]),
    ).toEqual({ total: 21, isSoft: true, isBust: false });
    expect(
      getBlackjackHandValue([card(0, 10), card(1, 8), card(2, 5)]),
    ).toEqual({ total: 23, isSoft: false, isBust: true });
  });

  it("recognizes natural Blackjack only on an unsplit two-card hand", () => {
    const aceAndTen = [card(0, 14), card(1, 10)];

    expect(isNaturalBlackjack(aceAndTen, false)).toBe(true);
    expect(isNaturalBlackjack(aceAndTen, true)).toBe(false);
    expect(isNaturalBlackjack([...aceAndTen, card(2, 3)], false)).toBe(false);
  });

  it("allows splitting different ten-value ranks, but only once into two hands", () => {
    const kingAndTen = [card(0, 13), card(1, 10)];
    const pairOfAces = [card(0, 14), card(1, 14)];
    const aceAndKing = [card(0, 14), card(1, 13)];

    expect(canSplitBlackjackHand(kingAndTen, 1, false)).toBe(true);
    expect(canSplitBlackjackHand(kingAndTen, 2, false)).toBe(false);
    expect(canSplitBlackjackHand(kingAndTen, 1, true)).toBe(false);
    expect(canSplitBlackjackHand(pairOfAces, 1, false)).toBe(true);
    expect(canSplitBlackjackHand(pairOfAces, 2, true)).toBe(false);
    expect(canSplitBlackjackHand(aceAndKing, 1, false)).toBe(false);
  });

  it("allows doubling only hard 10 or 11, including after a split", () => {
    expect(canDoubleBlackjackHand([card(0, 6), card(1, 4)], false)).toBe(true);
    expect(canDoubleBlackjackHand([card(0, 6), card(1, 5)], true)).toBe(true);
    expect(canDoubleBlackjackHand([card(0, 14), card(1, 9)], false)).toBe(false);
    expect(canDoubleBlackjackHand([card(0, 8), card(1, 4)], false)).toBe(false);
  });

  it("makes the dealer stand on soft 17 and hit below 17", () => {
    expect(shouldDealerHit([card(0, 14), card(1, 6)])).toBe(false);
    expect(shouldDealerHit([card(0, 10), card(1, 6)])).toBe(true);
  });

  it("settles Blackjack wins, pushes, and losses in returned credits", () => {
    const natural = [card(0, 14), card(1, 10)];
    const dealerNatural = [card(2, 14), card(3, 10)];

    expect(
      getBlackjackHandPayoutCredits(
        natural,
        [card(0, 10), card(1, 7)],
        2,
        false,
      ),
    ).toBe(4);
    expect(
      getBlackjackHandPayoutCredits(natural, dealerNatural, 2, false),
    ).toBe(2);
    expect(
      getBlackjackHandPayoutCredits(
        [card(0, 10), card(1, 9)],
        [card(2, 10), card(3, 9)],
        2,
        false,
      ),
    ).toBe(2);
    expect(
      getBlackjackHandPayoutCredits(
        [card(0, 10), card(1, 8)],
        [card(2, 10), card(3, 9)],
        2,
        false,
      ),
    ).toBe(0);
  });

  it("classifies Blackjack overlays, including split-hand 21 as a regular win", () => {
    const natural = [card(0, 14), card(1, 10)];
    const dealerNatural = [card(2, 14), card(3, 10)];

    expect(
      getBlackjackHandOutcome(natural, [card(0, 10), card(1, 7)], false),
    ).toBe("blackjack");
    expect(getBlackjackHandOutcome(natural, dealerNatural, false)).toBe(
      "push",
    );
    expect(
      getBlackjackHandOutcome(natural, dealerNatural, true),
    ).toBe("loss");
    expect(
      getBlackjackHandOutcome(
        [card(0, 10), card(1, 8), card(2, 5)],
        [card(3, 10), card(3, 9)],
        false,
      ),
    ).toBe("bust");
    expect(
      getBlackjackHandOutcome(
        [card(0, 10), card(1, 9)],
        [card(2, 10), card(3, 9)],
        false,
      ),
    ).toBe("push");
  });

  it("rejects invalid and duplicate card IDs", () => {
    expect(() => getBlackjackHandValue([-1])).toThrow(RangeError);
    expect(() => getBlackjackHandValue([card(0, 8), card(0, 8)])).toThrow(
      "A Blackjack hand cannot contain duplicate cards.",
    );
  });
});
