const CARD_COUNT = 5;
const DECK_SIZE = 52;
const RANKS_PER_SUIT = 13;

export function validateFiveCardHand(cardIds: readonly number[]): void {
  if (cardIds.length !== CARD_COUNT) {
    throw new RangeError(
      `A poker hand must contain exactly ${CARD_COUNT} cards.`,
    );
  }
  if (
    cardIds.some(
      (cardId) =>
        !Number.isInteger(cardId) || cardId < 0 || cardId >= DECK_SIZE,
    )
  ) {
    throw new RangeError("Card IDs must be integers from 0 through 51.");
  }
  if (new Set(cardIds).size !== CARD_COUNT) {
    throw new Error("A poker hand cannot contain duplicate cards.");
  }
}

export function getCardRanks(cardIds: readonly number[]): number[] {
  return cardIds.map((cardId) => (cardId % RANKS_PER_SUIT) + 2);
}

export function getCardSuits(cardIds: readonly number[]): number[] {
  return cardIds.map((cardId) => Math.floor(cardId / RANKS_PER_SUIT));
}

export function countRanks(
  ranks: readonly number[],
  excludedRanks: readonly number[] = [],
): Map<number, number> {
  const rankCounts = new Map<number, number>();
  const excludedRankSet = new Set(excludedRanks);
  for (const rank of ranks) {
    if (excludedRankSet.has(rank)) continue;
    rankCounts.set(rank, (rankCounts.get(rank) ?? 0) + 1);
  }
  return rankCounts;
}

export function findRankWithCount(
  rankCounts: ReadonlyMap<number, number>,
  count: number,
): number | undefined {
  return [...rankCounts].find(([, rankCount]) => rankCount === count)?.[0];
}

export function hasRankCountPattern(
  rankCounts: ReadonlyMap<number, number>,
  pattern: readonly number[],
): boolean {
  const counts = [...rankCounts.values()].sort((left, right) => left - right);
  const sortedPattern = [...pattern].sort((left, right) => left - right);
  return (
    counts.length === sortedPattern.length &&
    counts.every((count, index) => count === sortedPattern[index])
  );
}

export function isFlush(suits: readonly number[]): boolean {
  return suits.length > 0 && suits.every((suit) => suit === suits[0]);
}

export function isStraight(ranks: readonly number[]): boolean {
  const sortedRanks = [...new Set(ranks)].sort((left, right) => left - right);
  return (
    sortedRanks.length === CARD_COUNT &&
    (sortedRanks.join(",") === "2,3,4,5,14" ||
      sortedRanks[CARD_COUNT - 1] - sortedRanks[0] === 4)
  );
}

export function isRoyalFlush(
  ranks: readonly number[],
  suits: readonly number[],
): boolean {
  return (
    isFlush(suits) && [10, 11, 12, 13, 14].every((rank) => ranks.includes(rank))
  );
}

/**
 * Checks if hand is `ACE$_` or `_ACE$` for ACE$ bonus hand.
 */
export function isFourAcesBonus(cardIds: readonly number[]): boolean {
  const acesBonusOrder: readonly number[] = [12, 25, 38, 51];

  if (cardIds[0] !== 12 && cardIds[1] !== 12) return false;

  // Check for `A C E $ X`
  if (cardIds[0] === 12) {
    for (let i = 1; i < acesBonusOrder.length; i++) {
      const currCard = cardIds[i];
      if (currCard !== acesBonusOrder[i]) return false;
    }
    return true;

    // Check for `X A C E $`
  } else if (cardIds[1] === 12) {
    for (let i = 0; i < acesBonusOrder.length; i++) {
      const currCard = cardIds[i + 1];
      if (currCard !== acesBonusOrder[i]) return false;
    }
  }

  return true;
}

// 00 is first 2. 51 is ace
// kings - 11, 24, 37, 50
// queens - 10, 23, 36, 49
// jacks - 09, 22, 35, 48
// use first card to determine all same
/**
 * J
 *  currentCard % 13 (cards in a suit)
 *  9 % 13 === 9
 *  22 % 13 === 9
 *  35 % 13 === 9
 *  38 % 13 === 9
 */
export function isFourJacksThruKings(ranks: readonly number[]): boolean {}

// 2s thru 10s are what ranks?
//
export function isFourTwosThruTens(ranks: readonly number[]): boolean {}
