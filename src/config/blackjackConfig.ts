export const BLACKJACK_RULES = {
  minBet: 1,
  maxBet: 10,
  numberOfDecks: 1,
  blackjackProfitMultiplier: 1,
  dealerStandsOnSoft17: true,
  dealerBlackjackCheck: "ace-or-ten-value-upcard",
  doubleOnHardTotals: [10, 11],
  doubleAfterSplitAllowed: true,
  splitsAllowed: true,
  maxHands: 2,
  splitAnyTenValueCards: true,
  resplittingAllowed: false,
  splitAcesReceiveOneCard: true,
  surrender: {
    enabled: true,
    timing: "after-dealer-blackjack-check",
    splitHandsAllowed: false,
  },
  insurance: {
    enabled: false,
    profitMultiplier: 2,
  },
} as const;
