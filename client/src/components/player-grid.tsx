import type { Player } from "../types/player";
import { PlayerCard, PlayerCardSkeleton } from "./player-card";

interface PlayerGridProps {
  players: Player[];
  loading: boolean;
  onSelect: (player: Player) => void;
}

export function PlayerGrid({ players, loading, onSelect }: PlayerGridProps) {
  if (loading) {
    return (
      <div className="player-grid">
        {Array.from({ length: 12 }, (_, i) => (
          <PlayerCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (players.length === 0) {
    return <p className="empty-state">No players match your filters. ⚽</p>;
  }

  return (
    <div className="player-grid">
      {players.map((p) => (
        <PlayerCard key={p.id} player={p} onClick={onSelect} />
      ))}
    </div>
  );
}
