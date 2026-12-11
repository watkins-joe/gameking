import { BLACKJACK_RULES } from "../config/blackjackConfig";

const DECK_SIZE = 52;
const RANKS_PER_SUIT = 13;
const ACE_RANK = 14;
const TEN_VALUE_RANK = 10;
const KING_RANK = 13;

export const MAX_BLACKJACK_HAND_CARD_COUNT = 11;

export interface BlackjackHandValue {
  total: number;
  isSoft: boolean;
  isBust: boolean;
}

export interface BlackjackOpeningDeal {
  dealerCardIds: [number, number];
  playerCardIds: [number, number];
}

export interface BlackjackPlayerHand {
  cardIds: number[];
  wagerCredits: number;
  wasSplit: boolean;
  splitAces: boolean;
  isFinished: boolean;
}

export type BlackjackHandOutcome =
  | "blackjack"
  | "bust"
  | "win"
  | "push"
  | "loss";

export function dealBlackjackOpeningHands(
  shuffledDeck: readonly number[],
): BlackjackOpeningDeal {
  validateCardIds(shuffledDeck);
  if (shuffledDeck.length < 4) {
    throw new RangeError("A Blackjack deal requires at least four cards.");
  }

  const [playerCardA, dealerCardA, playerCardB, dealerCardB] = shuffledDeck;
  if (
    playerCardA === undefined ||
    dealerCardA === undefined ||
    playerCardB === undefined ||
    dealerCardB === undefined
  ) {
    throw new RangeError("A Blackjack deal requires at least four cards.");
  }

  return {
    dealerCardIds: [dealerCardA, dealerCardB],
    playerCardIds: [playerCardA, playerCardB],
  };
}

export function shouldDealerHit(cardIds: readonly number[]): boolean {
  const { total, isSoft } = getBlackjackHandValue(cardIds);
  return (
    total < 17 ||
    (total === 17 && isSoft && !BLACKJACK_RULES.dealerStandsOnSoft17)
  );
}

export function getBlackjackHandPayoutCredits(
  playerCardIds: readonly number[],
  dealerCardIds: readonly number[],
  wagerCredits: number,
  handWasSplit: boolean,
): number {
  const outcome = getBlackjackHandOutcome(
    playerCardIds,
    dealerCardIds,
    handWasSplit,
  );
  if (outcome === "push") return wagerCredits;
  if (outcome === "blackjack" || outcome === "win") {
    return wagerCredits * (1 + BLACKJACK_RULES.blackjackProfitMultiplier);
  }
  return 0;
}

export function getBlackjackHandOutcome(
  playerCardIds: readonly number[],
  dealerCardIds: readonly number[],
  handWasSplit: boolean,
): BlackjackHandOutcome {
  const playerValue = getBlackjackHandValue(playerCardIds);
  const dealerValue = getBlackjackHandValue(dealerCardIds);
  if (playerValue.isBust) return "bust";

  const playerHasBlackjack = isNaturalBlackjack(
    playerCardIds,
    handWasSplit,
  );
  const dealerHasBlackjack = isNaturalBlackjack(dealerCardIds, false);
  if (dealerHasBlackjack) return playerHasBlackjack ? "push" : "loss";
  if (playerHasBlackjack) return "blackjack";
  if (dealerValue.isBust) return "win";
  if (playerValue.total === dealerValue.total) return "push";
  return playerValue.total > dealerValue.total ? "win" : "loss";
}

export function dealBlackjackTestHands(
  shuffledDeck: readonly number[],
): { dealerCardIds: number[]; playerCardIds: number[] } {
  validateCardIds(shuffledDeck);
  if (shuffledDeck.length < MAX_BLACKJACK_HAND_CARD_COUNT * 2) {
    throw new RangeError(
      "A full Blackjack test deal requires 22 cards.",
    );
  }

  const dealerCardIds: number[] = [];
  const playerCardIds: number[] = [];
  for (let index = 0; index < MAX_BLACKJACK_HAND_CARD_COUNT; index += 1) {
    const playerCard = shuffledDeck[index * 2];
    const dealerCard = shuffledDeck[index * 2 + 1];
    if (playerCard === undefined || dealerCard === undefined) {
      throw new RangeError("A full Blackjack test deal requires 22 cards.");
    }

    playerCardIds.push(playerCard);
    dealerCardIds.push(dealerCard);
  }

  return { dealerCardIds, playerCardIds };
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
