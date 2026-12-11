import {
  getBlackjackHandOutcome,
  getBlackjackHandValue,
  isNaturalBlackjack,
  MAX_BLACKJACK_HAND_CARD_COUNT,
} from "../../../utils/blackjack";
import "./BlackjackTable.scss";

interface BlackjackTableProps {
  dealerCardIds: readonly number[];
  dealerHoleCardHidden: boolean;
  activePlayerHandIndex: number | null;
  isRoundSettled: boolean;
  showOutcomeOverlays: boolean;
  playerHands: readonly {
    cardIds: readonly number[];
    wasSplit: boolean;
  }[];
}

function BlackjackTable({
  dealerCardIds,
  dealerHoleCardHidden,
  activePlayerHandIndex,
  isRoundSettled,
  showOutcomeOverlays,
  playerHands,
}: BlackjackTableProps) {
  const handsWithCards = playerHands.filter(({ cardIds }) => cardIds.length > 0);
  const playerTotal =
    handsWithCards.length > 0
      ? handsWithCards
          .map(({ cardIds }) => getBlackjackHandValue(cardIds).total)
          .join(" / ")
      : null;
  const visibleDealerCardIds = dealerHoleCardHidden
    ? dealerCardIds.slice(0, 1)
    : dealerCardIds;
  const dealerTotal =
    visibleDealerCardIds.length > 0
      ? getBlackjackHandValue(visibleDealerCardIds).total
      : null;

  return (
    <div className="blackjack-table">
      <section className="blackjack-hand" aria-label="Player hand">
        <div className="blackjack-hand__heading">
          <h2 className="blackjack-hand__label">PLAYER</h2>
          <div className="blackjack-hand__total" aria-label="Player total">
            {playerTotal ?? "--"}
          </div>
        </div>
        <div className="blackjack-hand__player-hands">
          {playerHands.length > 0 ? (
            playerHands.map((hand, index) => (
              <div className="blackjack-player-hand" key={index}>
                <BlackjackCards cardIds={hand.cardIds} />
                <BlackjackOutcome
                  label={getPlayerOutcomeLabel(
                    hand.cardIds,
                    hand.wasSplit,
                    dealerCardIds,
                    showOutcomeOverlays,
                    isRoundSettled,
                  )}
                />
                {playerHands.length > 1 &&
                  activePlayerHandIndex === index && (
                    <span
                      aria-label={`Hand ${index + 1} active`}
                      className="blackjack-player-hand__active-indicator"
                    >
                      ⬅
                    </span>
                  )}
              </div>
            ))
          ) : (
            <BlackjackCards cardIds={[]} />
          )}
        </div>
      </section>
      <section className="blackjack-hand" aria-label="Dealer hand">
        <div className="blackjack-hand__heading">
          <h2 className="blackjack-hand__label">DEALER</h2>
          <div className="blackjack-hand__total" aria-label="Dealer total">
            {dealerTotal ?? "--"}
          </div>
        </div>
        <div className="blackjack-dealer-hand">
          <BlackjackCards
            cardIds={dealerCardIds}
            hideDealerHoleCard={dealerHoleCardHidden}
            isDealer
          />
          <BlackjackOutcome
            label={getDealerOutcomeLabel(
              dealerCardIds,
              dealerHoleCardHidden,
              playerHands,
              showOutcomeOverlays,
              isRoundSettled,
            )}
          />
        </div>
      </section>
    </div>
  );
}

function getPlayerOutcomeLabel(
  playerCardIds: readonly number[],
  wasSplit: boolean,
  dealerCardIds: readonly number[],
  showOutcomeOverlays: boolean,
  isRoundSettled: boolean,
): string | null {
  if (!showOutcomeOverlays) return null;
  if (getBlackjackHandValue(playerCardIds).isBust) return "BUST";
  if (isNaturalBlackjack(playerCardIds, wasSplit)) return "BLACKJACK";
  if (!isRoundSettled) return null;

  const outcome = getBlackjackHandOutcome(
    playerCardIds,
    dealerCardIds,
    wasSplit,
  );
  if (outcome === "win") return "WINNER";
  if (outcome === "push") return "PUSH";
  return null;
}

function getDealerOutcomeLabel(
  dealerCardIds: readonly number[],
  dealerHoleCardHidden: boolean,
  playerHands: readonly {
    cardIds: readonly number[];
    wasSplit: boolean;
  }[],
  showOutcomeOverlays: boolean,
  isRoundSettled: boolean,
): string | null {
  if (!showOutcomeOverlays || dealerHoleCardHidden) return null;
  if (isNaturalBlackjack(dealerCardIds, false)) return "BLACKJACK";
  if (getBlackjackHandValue(dealerCardIds).isBust) return "BUST";
  if (
    isRoundSettled &&
    playerHands.some(
      (hand) =>
        hand.cardIds.length > 0 &&
        getBlackjackHandOutcome(
          hand.cardIds,
          dealerCardIds,
          hand.wasSplit,
        ) === "push",
    )
  ) {
    return "PUSH";
  }
  return null;
}

interface BlackjackCardsProps {
  cardIds: readonly number[];
  hideDealerHoleCard?: boolean;
  isDealer?: boolean;
}

function BlackjackCards({
  cardIds,
  hideDealerHoleCard = false,
  isDealer = false,
}: BlackjackCardsProps) {
  const rowCount = Math.ceil(MAX_BLACKJACK_HAND_CARD_COUNT / 3);
  const lastRowCardCount =
    cardIds.length === 0 ? 2 : ((cardIds.length - 1) % 3) + 1;
  const heightParts = [
    "var(--blackjack-card-height)",
    ...Array.from(
      { length: Math.max(0, Math.ceil(cardIds.length / 3) - 1) },
      () => "var(--blackjack-card-row-step)",
    ),
    ...Array.from(
      { length: lastRowCardCount - 1 },
      () => "var(--blackjack-card-stagger-y)",
    ),
  ];

  return (
    <div
      className="blackjack-hand__cards"
      style={{ height: `calc(${heightParts.join(" + ")})` }}
    >
      {Array.from({ length: rowCount }, (_, rowIndex) => (
        <BlackjackCardRow
          cardIds={cardIds.slice(rowIndex * 3, rowIndex * 3 + 3)}
          firstCardIndex={rowIndex * 3}
          isDealer={isDealer}
          hideDealerHoleCard={hideDealerHoleCard}
          key={rowIndex}
          rowIndex={rowIndex}
        />
      ))}
    </div>
  );
}

function BlackjackOutcome({ label }: { label: string | null }) {
  if (label === null) return null;

  return (
    <div
      aria-live="polite"
      className="blackjack-hand__outcome"
      role="status"
    >
      {label}
    </div>
  );
}

interface BlackjackCardRowProps {
  cardIds: readonly number[];
  firstCardIndex: number;
  hideDealerHoleCard: boolean;
  isDealer: boolean;
  rowIndex: number;
}

function BlackjackCardRow({
  cardIds,
  firstCardIndex,
  hideDealerHoleCard,
  isDealer,
  rowIndex,
}: BlackjackCardRowProps) {
  const rowTop =
    rowIndex === 0
      ? "0px"
      : `calc(${Array.from(
          { length: rowIndex },
          () => "var(--blackjack-card-row-step)",
        ).join(" + ")})`;

  return (
    <div
      className="blackjack-card-row"
      style={{
        left: rowIndex % 2 === 1 ? "var(--blackjack-row-indent)" : "0px",
        top: rowTop,
        zIndex: rowIndex + 1,
      }}
    >
      {Array.from({ length: 3 }, (_, columnIndex) => {
        const cardIndex = firstCardIndex + columnIndex;
        if (cardIndex >= MAX_BLACKJACK_HAND_CARD_COUNT) return null;

        const cardId = cardIds[columnIndex];
        if (cardId === undefined) {
          if (cardIndex >= 2) return null;

          return (
            <img
              alt="Card back placeholder"
              className="blackjack-card blackjack-card--placeholder"
              key={cardIndex}
              src="/assets/cards/back-v2.png"
            />
          );
        }

        const isHiddenHoleCard =
          isDealer && hideDealerHoleCard && cardIndex === 1;
        const src = isHiddenHoleCard
          ? "/assets/cards/back-v2.png"
          : `/assets/cards/${String(cardId).padStart(2, "0")}.png`;

        return (
          <img
            alt={
              isHiddenHoleCard
                ? "Dealer's hidden card"
                : `${isDealer ? "Dealer" : "Player"} card`
            }
            className="blackjack-card blackjack-card--dealt"
            key={`${cardId}-${cardIndex}`}
            style={{ zIndex: columnIndex + 1 }}
            src={src}
          />
        );
      })}
    </div>
  );
}

export default BlackjackTable;
