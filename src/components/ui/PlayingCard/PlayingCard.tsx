import type { PointerEventHandler } from "react";
import type { GameDefinition } from "../../../config/games";
import "./PlayingCard.scss";

interface PlayingCardProps {
  cardId: number | null;
  game: GameDefinition;
  isHeld?: boolean;
  onPointerDown?: PointerEventHandler<HTMLImageElement>;
  onPointerEnter?: PointerEventHandler<HTMLImageElement>;
}

function PlayingCard({
  cardId,
  game,
  isHeld = false,
  onPointerDown,
  onPointerEnter,
}: PlayingCardProps) {
  const asset =
    cardId === null
      ? { src: "/assets/cards/back-v2.png", alt: "Card Back" }
      : game.getCardAsset(cardId);

  return (
    <div className="card-container">
      <img
        alt={asset.alt}
        className="playing-card"
        draggable={false}
        onPointerDown={onPointerDown}
        onPointerEnter={onPointerEnter}
        src={asset.src}
      />
      {isHeld && cardId !== null && <div className="hold-badge">HELD</div>}
    </div>
  );
}

export default PlayingCard;
