import {
  getBlackjackHandValue,
  MAX_BLACKJACK_HAND_CARD_COUNT,
} from "../../../utils/blackjack";
import "./BlackjackTable.scss";

interface BlackjackTableProps {
  dealerCardIds: readonly number[];
  dealerHoleCardHidden: boolean;
  activePlayerHandIndex: number | null;
  playerHands: readonly { cardIds: readonly number[] }[];
}

function BlackjackTable({
  dealerCardIds,
  dealerHoleCardHidden,
  activePlayerHandIndex,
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
        <BlackjackCards
          cardIds={dealerCardIds}
          hideDealerHoleCard={dealerHoleCardHidden}
          isDealer
        />
      </section>
    </div>
  );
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
