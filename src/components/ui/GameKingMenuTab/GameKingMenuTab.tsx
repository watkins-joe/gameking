import "./GameKingMenuTab.scss";

export interface GameKingMenuTabProps {
  id: string;
  imageURL: string;
  isActive: boolean;
  onClick: () => void;
}

function GameKingMenuTab({
  id,
  imageURL,
  isActive,
  onClick,
}: GameKingMenuTabProps) {
  return (
    <button
      className={`game-category ${isActive ? "active" : ""}`}
      id={id}
      onClick={onClick}
    >
      <img src={imageURL} />
    </button>
  );
}

export default GameKingMenuTab;
