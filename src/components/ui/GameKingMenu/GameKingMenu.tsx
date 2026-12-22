import { useState, type MouseEvent } from "react";
import { DENOMINATIONS, type Denomination } from "../../../config/gameConfig";
import GameKingMenuTab from "../GameKingMenuTab/GameKingMenuTab";
import "./GameKingMenu.scss";

export type GameMenuCategory = "poker" | "blackjack";

export interface GameMenuOption<TGameId extends string> {
  id: TGameId;
  name: string;
  image: string;
  category: GameMenuCategory;
}

const USD_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

interface GameKingMenuProps<TGameId extends string> {
  displayBalanceCents: number;
  selectedDenomination: Denomination;
  selectedGameId: TGameId;
  gameOptions: readonly GameMenuOption<TGameId>[];
  onClose: () => void;
  onDenomClick: () => void;
  onGameSelect: (gameId: TGameId) => void;
}

function GameKingMenu<TGameId extends string>({
  displayBalanceCents,
  selectedDenomination,
  selectedGameId,
  gameOptions,
  onClose,
  onDenomClick,
  onGameSelect,
}: GameKingMenuProps<TGameId>) {
  const [activeCategory, setActiveCategory] = useState<GameMenuCategory>("poker");
  const displayedBalance = USD_FORMATTER.format(displayBalanceCents / 100);
  const visibleGames = gameOptions.filter(
    (game) => game.category === activeCategory,
  );

  function handleCategoryClick(category: GameMenuCategory) {
    setActiveCategory(category);
  }

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <div
      className="gamekingmenu--backdrop"
      onClick={handleBackdropClick}
    >
      <div
        className="gamekingmenu--wrapper"
        onClick={handleBackdropClick}
      >
        <div className="gamekingmenu--categories">
          <GameKingMenuTab
            isActive={activeCategory === "poker"}
            id="poker"
            imageURL="/assets/ui/categories/poker.png"
            onClick={() => handleCategoryClick("poker")}
          />
          <GameKingMenuTab
            isActive={activeCategory === "blackjack"}
            id="blackjack"
            imageURL="/assets/ui/categories/blackjack.png"
            onClick={() => handleCategoryClick("blackjack")}
          />
        </div>
        <div className="gamekingmenu--container">
          <div className="gamekingmenu--games-list--wrapper">
            <div className="gamekingmenu--games-list">
              {visibleGames.map((game) => (
                <button
                  aria-label={`Select ${game.name}`}
                  className={`game-option${
                    selectedGameId === game.id ? " is-selected" : ""
                  }`}
                  key={game.id}
                  onClick={() => onGameSelect(game.id)}
                  type="button"
                >
                  <img
                    alt={game.name}
                    src={`/assets/ui/games/${game.image}`}
                  />
                </button>
              ))}
            </div>
          </div>
          <p>TO START PLAY, SELECT A DENOM VALUE AND A GAME</p>

          <div className="gamekingmenu--lower-controls">
            <div className="gamekingmenu--lower-controls--buttons">
              <button
                className="gamekingmenu--menu-button"
                onClick={onClose}
                type="button"
              >
                RETURN TO GAME
              </button>
            </div>
            <div className="gamekingmenu--lower-controls--denom">
              <button
                aria-label="Change denomination"
                onClick={onDenomClick}
                type="button"
              >
                <img
                  alt={`${selectedDenomination} denomination`}
                  src={`/assets/ui/denoms/${DENOMINATIONS[selectedDenomination].image}`}
                />
              </button>
            </div>
            <div className="gamekingmenu--lower-controls--credit">
              <div className="gamekingmenu--lower-controls--credit--wrapper">
                <div className="title">CREDIT</div>
                <div className="amount">{displayedBalance}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GameKingMenu;
