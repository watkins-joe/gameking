import "./GameKingMenuTab.scss";

export interface GameKingMenuTabProps {
  id: string;
  imageURL: string;
}

function GameKingMenuTab({ id, imageURL }: GameKingMenuTabProps) {
  return (
    <button id={id}>
      <img src={imageURL} />
    </button>
  );
}

export default GameKingMenuTab;
