import { useState } from "react";
import { DENOMINATIONS, type Denomination } from "../../../config/gameConfig";
import { GAMES, type GameId } from "../../../config/games";
import GameKingMenuTab from "../GameKingMenuTab/GameKingMenuTab";
import "./GameKingMenu.scss";

type GameKingMenuCategory = "poker" | "blackjack";
const USD_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

interface GameKingMenuProps {
  displayBalanceCents: number;
  selectedDenomination: Denomination;
  selectedGameId: GameId;
  onClose: () => void;
  onDenomClick: () => void;
  onGameSelect: (gameId: GameId) => void;
  onVolumeClick: () => void;
}

function GameKingMenu({
  displayBalanceCents,
  selectedDenomination,
  selectedGameId,
  onClose,
  onDenomClick,
  onGameSelect,
  onVolumeClick,
}: GameKingMenuProps) {
  const [activeCategory, setActiveCategory] =
    useState<GameKingMenuCategory>("poker");
  const displayedBalance = USD_FORMATTER.format(displayBalanceCents / 100);

  function handleCategoryClick(category: GameKingMenuCategory) {
    setActiveCategory(category);
  }

  return (
    <div className="gamekingmenu--backdrop">
      <div className="gamekingmenu--wrapper">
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
          <div className="gamekingmenu--games-list">
            {activeCategory === "poker" && (
              <>
                {Object.values(GAMES).map((game) => (
                  <button
                    aria-label={`Select ${game.name}`}
                    className={`game-option $${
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
              </>
            )}
            {/* {activeCategory === "blackjack" && <button
                    aria-label="Select Blackjack"
                    className={`game-option $${
                      selectedGameId === "blackjack" ? " is-selected" : ""
                    }`}
                    key={game.id}
                    onClick={() => onGameSelect(game.id)}
                    type="button"
                  >
                    <img
                      alt={game.name}
                      src={`/assets/ui/games/${game.image}`}
                    />
                  </button>} */}
          </div>
          <div className="gamekingmenu--lower-controls">
            <div className="gamekingmenu--lower-controls--buttons">
              <button
                className="gamekingmenu--menu-button"
                onClick={onClose}
                type="button"
              >
                RETURN TO GAME
              </button>
              <button
                className="gamekingmenu--menu-button"
                onClick={onVolumeClick}
                type="button"
              >
                VOLUME
              </button>
            </div>
            <div className="gamekingmenu--lower-controls--denom">
              <p>TO START PLAY, SELECT A DENOM VALUE AND A GAME</p>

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
