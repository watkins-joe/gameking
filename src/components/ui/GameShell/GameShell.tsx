import type { ReactNode } from "react";
import "./GameShell.scss";

interface GameShellProps {
  overlays: ReactNode;
  gameArea: ReactNode;
  meters: ReactNode;
  controls: ReactNode;
  className?: string;
}

function GameShell({
  overlays,
  gameArea,
  meters,
  controls,
  className,
}: GameShellProps) {
  return (
    <div className={`main-container ${className ?? ""}`}>
      <header className="app-version">v{__APP_VERSION__}</header>
      {overlays}
      {gameArea}
      {meters}
      {controls}
    </div>
  );
}

export default GameShell;
