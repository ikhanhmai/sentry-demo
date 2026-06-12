import type { Player } from "../types/player";

function initials(name: string): string {
  const parts = name.split(" ");
  return (parts[0][0] + (parts.at(-1)?.[0] ?? "")).toUpperCase();
}

interface PlayerCardProps {
  player: Player;
  onClick: (player: Player) => void;
}

export function PlayerCard({ player, onClick }: PlayerCardProps) {
  return (
    <button className="player-card" onClick={() => onClick(player)}>
      <span className="card-shirt-number">{player.shirtNumber}</span>
      <div className="card-top">
        <span className="card-avatar">{initials(player.name)}</span>
        <span className={`pos-badge pos-${player.position.toLowerCase()}`}>{player.position}</span>
      </div>
      <h3 className="card-name">{player.name}</h3>
      <p className="card-meta">
        {player.flag} {player.nation} · {player.club}
      </p>
      <div className="card-stats">
        <span>
          <strong>{player.caps}</strong> caps
        </span>
        <span>
          <strong>{player.goals}</strong> goals
        </span>
        <span>
          <strong>{player.age}</strong> yrs
        </span>
      </div>
    </button>
  );
}

export function PlayerCardSkeleton() {
  return (
    <div className="player-card skeleton" aria-hidden="true">
      <div className="card-top">
        <span className="card-avatar shimmer" />
        <span className="pos-badge shimmer" style={{ width: 36 }} />
      </div>
      <div className="shimmer skeleton-line" style={{ width: "70%" }} />
      <div className="shimmer skeleton-line" style={{ width: "90%" }} />
      <div className="shimmer skeleton-line" style={{ width: "60%" }} />
    </div>
  );
}
