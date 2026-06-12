import * as Sentry from "@sentry/react";
import type { Player, PlayerDetail, PlayerFilters } from "../types/player";

// Every API call runs inside Sentry.startSpan, so the browser trace
// shows a ui.* span whose child http.client fetch carries sentry-trace
// headers into the Express backend (one distributed trace end to end).

function toQuery(filters: PlayerFilters): string {
  const params = new URLSearchParams();
  if (filters.nation) params.set("nation", filters.nation);
  if (filters.position) params.set("position", filters.position);
  if (filters.q) params.set("q", filters.q);
  if (filters.sort) params.set("sort", filters.sort);
  return params.toString();
}

export function fetchPlayers(filters: PlayerFilters): Promise<Player[]> {
  return Sentry.startSpan(
    {
      op: "ui.action",
      name: "ui.loadPlayers",
      attributes: {
        "filter.nation": filters.nation || "all",
        "filter.position": filters.position || "all",
        "filter.query": filters.q,
        "filter.sort": filters.sort,
      },
    },
    async (span) => {
      const res = await fetch(`/api/players?${toQuery(filters)}`);
      if (!res.ok) throw new Error(`Players API responded ${res.status}`);
      const body: { count: number; players: Player[] } = await res.json();
      span.setAttribute("players.count", body.count);
      return body.players;
    },
  );
}

export function fetchPlayerDetail(id: string): Promise<PlayerDetail> {
  return Sentry.startSpan(
    {
      op: "ui.action",
      name: "ui.openPlayerDetail",
      attributes: { "player.id": id },
    },
    async (span) => {
      const res = await fetch(`/api/players/${id}`);
      if (!res.ok) throw new Error(`Player detail API responded ${res.status}`);
      const player: PlayerDetail = await res.json();
      span.setAttribute("player.name", player.name);
      return player;
    },
  );
}

// Demo trigger: the server throws on fail=1 (server-side issue with its
// breadcrumbs), and the caller throws client-side afterwards.
export async function triggerServerFailure(): Promise<void> {
  const res = await fetch("/api/players?fail=1");
  if (!res.ok) throw new Error(`Demo server failure triggered (${res.status})`);
}
