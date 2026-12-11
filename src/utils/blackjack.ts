import { BLACKJACK_RULES } from "../config/blackjackConfig";

const DECK_SIZE = 52;
const RANKS_PER_SUIT = 13;
const ACE_RANK = 14;
const TEN_VALUE_RANK = 10;
const KING_RANK = 13;

export interface BlackjackHandValue {
  total: number;
  isSoft: boolean;
  isBust: boolean;
}

export function getBlackjackHandValue(
  cardIds: readonly number[],
): BlackjackHandValue {
  validateCardIds(cardIds);

  let total = 0;
  let acesCountedAsEleven = 0;

  for (const cardId of cardIds) {
    const rank = getRank(cardId);
    if (rank === ACE_RANK) {
      total += 11;
      acesCountedAsEleven += 1;
    } else {
      total += Math.min(rank, TEN_VALUE_RANK);
    }
  }

  while (total > 21 && acesCountedAsEleven > 0) {
    total -= 10;
    acesCountedAsEleven -= 1;
  }

  return {
    total,
    isSoft: acesCountedAsEleven > 0,
    isBust: total > 21,
  };
}

export function isNaturalBlackjack(
  cardIds: readonly number[],
  handWasSplit: boolean,
): boolean {
  validateCardIds(cardIds);
  return (
    !handWasSplit &&
    cardIds.length === 2 &&
    getBlackjackHandValue(cardIds).total === 21
  );
}

export function canSplitBlackjackHand(
  cardIds: readonly number[],
  handCount: number,
  handWasSplit: boolean,
): boolean {
  validateCardIds(cardIds);
  if (
    !BLACKJACK_RULES.splitsAllowed ||
    (!BLACKJACK_RULES.resplittingAllowed && handWasSplit) ||
    handCount >= BLACKJACK_RULES.maxHands ||
    cardIds.length !== 2
  ) {
    return false;
  }

  const firstRank = getRank(cardIds[0]);
  const secondRank = getRank(cardIds[1]);
  const bothTenValueCards =
    firstRank >= TEN_VALUE_RANK &&
    firstRank <= KING_RANK &&
    secondRank >= TEN_VALUE_RANK &&
    secondRank <= KING_RANK;

  return (
    (BLACKJACK_RULES.splitAnyTenValueCards && bothTenValueCards) ||
    firstRank === secondRank
  );
}

export function canDoubleBlackjackHand(
  cardIds: readonly number[],
  handWasSplit: boolean,
): boolean {
  validateCardIds(cardIds);
  if (
    cardIds.length !== 2 ||
    (handWasSplit && !BLACKJACK_RULES.doubleAfterSplitAllowed)
  ) {
    return false;
  }

  const handValue = getBlackjackHandValue(cardIds);
  return (
    !handValue.isSoft &&
    BLACKJACK_RULES.doubleOnHardTotals.some(
      (total) => total === handValue.total,
    )
  );
}

function getRank(cardId: number): number {
  return (cardId % RANKS_PER_SUIT) + 2;
}

function validateCardIds(cardIds: readonly number[]): void {
  if (
    cardIds.some(
      (cardId) =>
        !Number.isInteger(cardId) || cardId < 0 || cardId >= DECK_SIZE,
    )
  ) {
    throw new RangeError("Card IDs must be integers from 0 through 51.");
  }
  if (new Set(cardIds).size !== cardIds.length) {
    throw new Error("A Blackjack hand cannot contain duplicate cards.");
  }
}
