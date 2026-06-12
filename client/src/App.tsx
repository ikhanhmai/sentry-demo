import { useCallback, useEffect, useState } from "react";
import * as Sentry from "@sentry/react";
import { FilterBar } from "./components/filter-bar";
import { PlayerGrid } from "./components/player-grid";
import { PlayerDetailModal } from "./components/player-detail-modal";
import { fetchPlayers, triggerServerFailure } from "./lib/players-api-client";
import type { Player, PlayerFilters } from "./types/player";

const INITIAL_FILTERS: PlayerFilters = { nation: "", position: "", q: "", sort: "name" };

function App() {
  const [filters, setFilters] = useState<PlayerFilters>(INITIAL_FILTERS);
  const [searchText, setSearchText] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Debounce search input → one breadcrumb + one span per settled query,
  // not one per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchText !== filters.q) {
        Sentry.addBreadcrumb({
          category: "ui.search",
          message: `Searched players: "${searchText}"`,
          level: "info",
        });
        setFilters((f) => ({ ...f, q: searchText }));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText, filters.q]);

  useEffect(() => {
    let cancelled = false;
    // Loading state must flip on every filter change; the skeleton swap is
    // intentional, not a cascading-render hazard at this scale.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);
    fetchPlayers(filters)
      .then((result) => {
        if (cancelled) return;
        setPlayers(result);
        Sentry.addBreadcrumb({
          category: "ui.filter",
          message: `Loaded grid: nation=${filters.nation || "all"} position=${filters.position || "all"} (${result.length} results)`,
          level: "info",
        });
      })
      .catch((err) => {
        if (cancelled) return;
        Sentry.captureException(err);
        setError("Failed to load players. Check that the API server is running.");
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [filters]);

  const handleFilterChange = useCallback((patch: Partial<PlayerFilters>) => {
    if (patch.sort !== undefined) {
      Sentry.addBreadcrumb({ category: "ui.sort", message: `Sorted by ${patch.sort}`, level: "info" });
    }
    setFilters((f) => ({ ...f, ...patch }));
  }, []);

  const handleSelect = useCallback((player: Player) => {
    Sentry.addBreadcrumb({
      category: "ui.click",
      message: `Opened detail: ${player.name}`,
      level: "info",
      data: { playerId: player.id },
    });
    setSelectedId(player.id);
  }, []);

  // Demo: trigger a server-side error (?fail=1) AND a client-side error.
  // Both Sentry issues carry the breadcrumb trail of everything you did
  // in the UI up to this point — that's the breadcrumbs payoff.
  const handleBreakTheApp = async () => {
    Sentry.addBreadcrumb({
      category: "ui.click",
      message: "Pressed the Break-the-app button",
      level: "warning",
    });
    try {
      await triggerServerFailure();
    } catch (err) {
      Sentry.captureException(err);
      setError("💥 Demo error sent to Sentry — open Issues to see the breadcrumb trail.");
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>⚽ World Cup 2026 Stars</h1>
          <p className="app-subtitle">
            A Sentry demo — every interaction leaves a breadcrumb, every API call opens a custom span.
          </p>
        </div>
        <button className="break-button" onClick={handleBreakTheApp}>
          💥 Break the app
        </button>
      </header>

      <FilterBar
        filters={filters}
        searchText={searchText}
        onSearchChange={setSearchText}
        onFilterChange={handleFilterChange}
      />

      {error && <p className="error-banner">{error}</p>}

      <PlayerGrid players={players} loading={loading} onSelect={handleSelect} />

      {selectedId && (
        <PlayerDetailModal key={selectedId} playerId={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}

export default App;
