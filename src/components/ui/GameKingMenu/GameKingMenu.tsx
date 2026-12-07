import { useState } from "react";
import { GAMES, type GameId } from "../../../config/games";
import GameKingMenuTab from "../GameKingMenuTab/GameKingMenuTab";
import "./GameKingMenu.scss";

type GameKingMenuCategory = "poker" | "blackjack";

interface GameKingMenuProps {
  selectedGameId: GameId;
  onGameSelect: (gameId: GameId) => void;
}

function GameKingMenu({ selectedGameId, onGameSelect }: GameKingMenuProps) {
  const [activeCategory, setActiveCategory] =
    useState<GameKingMenuCategory>("poker");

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
            {activeCategory === "blackjack" && <div>Blackjack!</div>}
          </div>
          <p>TO START PLAY, SELECT A DENOM VALUE AND A GAME</p>
          <button className="gamekingmenu--menu-button">RETURN TO GAME</button>
        </div>
      </div>
    </div>
  );
}

export default GameKingMenu;
