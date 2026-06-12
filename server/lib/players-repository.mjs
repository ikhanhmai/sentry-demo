import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as Sentry from "@sentry/node";
import { simulateLatency } from "./simulate-latency.mjs";

const DATASET_PATH = fileURLToPath(
  new URL("../data/worldcup-2026-players.json", import.meta.url),
);

// Each step is wrapped in Sentry.startSpan so a single API request
// produces a load → filter → sort waterfall with attributes, and
// leaves breadcrumbs that attach to any error captured later.

export function loadPlayers() {
  return Sentry.startSpan(
    {
      op: "db",
      name: "players.load",
      attributes: { "db.system": "json-file", "db.source": "worldcup-2026-players.json" },
    },
    async (span) => {
      await simulateLatency(80, 200); // pretend this is a real database read
      const players = JSON.parse(readFileSync(DATASET_PATH, "utf8"));
      span.setAttribute("players.count", players.length);
      Sentry.addBreadcrumb({
        category: "data",
        message: `Loaded ${players.length} players from dataset`,
        level: "info",
      });
      return players;
    },
  );
}

// Diacritic-insensitive matching so "mbappe" finds "Mbappé".
function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function filterPlayers(players, { nation, position, q }) {
  return Sentry.startSpan(
    {
      op: "function",
      name: "players.filter",
      attributes: {
        "filter.nation": nation || "all",
        "filter.position": position || "all",
        "filter.query": q || "",
        "players.count.before": players.length,
      },
    },
    (span) => {
      let result = players;
      if (nation) result = result.filter((p) => p.nationCode === nation.toUpperCase());
      if (position) result = result.filter((p) => p.position === position.toUpperCase());
      if (q) {
        const needle = normalize(q);
        result = result.filter(
          (p) => normalize(p.name).includes(needle) || normalize(p.club).includes(needle),
        );
      }
      span.setAttribute("players.count.after", result.length);
      Sentry.addBreadcrumb({
        category: "data",
        message: `Filtered players ${players.length} → ${result.length}`,
        level: "info",
        data: { nation: nation || "all", position: position || "all", q: q || "" },
      });
      return result;
    },
  );
}

const SORT_KEYS = {
  name: (a, b) => a.name.localeCompare(b.name),
  goals: (a, b) => b.goals - a.goals,
  caps: (a, b) => b.caps - a.caps,
  age: (a, b) => a.age - b.age,
};

export function sortPlayers(players, sortKey = "name") {
  const key = SORT_KEYS[sortKey] ? sortKey : "name";
  return Sentry.startSpan(
    { op: "function", name: "players.sort", attributes: { "sort.key": key } },
    () => [...players].sort(SORT_KEYS[key]),
  );
}

export function computePlayerStats(player) {
  return Sentry.startSpan(
    {
      op: "function",
      name: "stats.compute",
      attributes: { "player.id": player.id },
    },
    async (span) => {
      await simulateLatency(40, 120); // pretend stats need an expensive aggregation
      const goalsPerCap = player.caps > 0 ? +(player.goals / player.caps).toFixed(2) : 0;
      const careerStage = player.age < 24 ? "rising" : player.age <= 31 ? "prime" : "veteran";
      span.setAttribute("stats.goalsPerCap", goalsPerCap);
      span.setAttribute("stats.careerStage", careerStage);
      return { goalsPerCap, careerStage };
    },
  );
}
