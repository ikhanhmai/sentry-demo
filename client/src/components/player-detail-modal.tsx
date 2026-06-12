import { useCallback, useEffect, useState } from "react";
import * as Sentry from "@sentry/react";
import { fetchPlayerDetail } from "../lib/players-api-client";
import type { PlayerDetail } from "../types/player";

// Reference maxima for infographic bars (top values in the dataset).
const MAX_CAPS = 220;
const MAX_GOALS = 135;

function StatBar({ label, value, max, display }: { label: string; value: number; max: number; display: string }) {
  const pct = Math.max(2, Math.min(100, (value / max) * 100));
  return (
    <div className="stat-bar">
      <span className="stat-bar-label">{label}</span>
      <div className="stat-bar-track">
        <div className="stat-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="stat-bar-value">{display}</span>
    </div>
  );
}

interface PlayerDetailModalProps {
  playerId: string;
  onClose: () => void;
}

export function PlayerDetailModal({ playerId, onClose }: PlayerDetailModalProps) {
  const [detail, setDetail] = useState<PlayerDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const close = useCallback(() => {
    Sentry.addBreadcrumb({
      category: "ui.click",
      message: "Closed player detail modal",
      level: "info",
    });
    onClose();
  }, [onClose]);

  // Mounted with key={playerId}, so state starts fresh per player —
  // no synchronous reset needed inside the effect.
  useEffect(() => {
    let cancelled = false;
    fetchPlayerDetail(playerId)
      .then((d) => !cancelled && setDetail(d))
      .catch((err) => {
        if (cancelled) return;
        Sentry.captureException(err);
        setError("Could not load player details.");
      });
    return () => {
      cancelled = true;
    };
  }, [playerId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={close} aria-label="Close">
          ✕
        </button>
        {error && <p className="error-banner">{error}</p>}
        {!detail && !error && <p className="modal-loading">Loading infographic…</p>}
        {detail && (
          <>
            <header className="modal-header">
              <span className="modal-avatar">{detail.flag}</span>
              <div>
                <h2>
                  {detail.name} <span className="modal-shirt">#{detail.shirtNumber}</span>
                </h2>
                <p className="card-meta">
                  {detail.nation} · {detail.club} ·{" "}
                  <span className={`pos-badge pos-${detail.position.toLowerCase()}`}>{detail.position}</span>
                </p>
              </div>
            </header>
            <div className="modal-stats">
              <StatBar label="Caps" value={detail.caps} max={MAX_CAPS} display={String(detail.caps)} />
              <StatBar label="Goals" value={detail.goals} max={MAX_GOALS} display={String(detail.goals)} />
              <StatBar
                label="Goals/Cap"
                value={detail.stats.goalsPerCap}
                max={1}
                display={detail.stats.goalsPerCap.toFixed(2)}
              />
            </div>
            <p className="modal-stage">
              Career stage: <strong className={`stage-${detail.stats.careerStage}`}>{detail.stats.careerStage}</strong>{" "}
              · Age {detail.age}
            </p>
            <p className="modal-funfact">💡 {detail.funFact}</p>
          </>
        )}
      </div>
    </div>
  );
}
