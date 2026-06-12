import { Router } from "express";
import * as Sentry from "@sentry/node";
import {
  loadPlayers,
  filterPlayers,
  sortPlayers,
  computePlayerStats,
} from "../lib/players-repository.mjs";

export const playersRouter = Router();

// Duplicate query params (?q=a&q=b) arrive as arrays; only strings are valid.
const asString = (value) => (typeof value === "string" ? value : undefined);

// GET /api/players?nation=FRA&position=FW&q=mbappe&sort=goals&fail=1
playersRouter.get("/", async (req, res) => {
  const nation = asString(req.query.nation);
  const position = asString(req.query.position);
  const q = asString(req.query.q);
  const sort = asString(req.query.sort);
  const fail = asString(req.query.fail);
  Sentry.addBreadcrumb({
    category: "request",
    message: "Players list requested",
    level: "info",
    data: { nation, position, q, sort },
  });

  const players = await loadPlayers();
  const filtered = filterPlayers(players, { nation, position, q });
  const sorted = sortPlayers(filtered, sort);

  // Demo failure path: breadcrumbs above are already recorded, so the
  // resulting Sentry issue shows the full request trail.
  if (fail === "1") {
    throw new Error("Demo failure: players list exploded on purpose");
  }

  res.json({ count: sorted.length, players: sorted });
});

// GET /api/players/:id — detail with computed infographic stats
playersRouter.get("/:id", async (req, res) => {
  const { id } = req.params;
  Sentry.addBreadcrumb({
    category: "request",
    message: `Player detail requested: ${id}`,
    level: "info",
  });

  const players = await loadPlayers();
  const player = players.find((p) => p.id === id);

  if (!player) {
    Sentry.addBreadcrumb({
      category: "request",
      message: `Player not found: ${id}`,
      level: "warning",
    });
    res.status(404).json({ error: `Player not found: ${id}` });
    return;
  }

  const stats = await computePlayerStats(player);
  res.json({ ...player, stats });
});
