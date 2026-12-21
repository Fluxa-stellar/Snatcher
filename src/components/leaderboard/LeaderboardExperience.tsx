"use client";

import { useMemo, useState } from "react";
import { Crown, Medal, Trophy } from "lucide-react";
import {
  getLeaderboardRows,
  type LeaderboardPeriod,
} from "@/services/playerRecords";
import { usePlayerRecords } from "@/hooks/usePlayerRecords";

const TABS: Array<{ id: LeaderboardPeriod; label: string }> = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "allTime", label: "All-time" },
];
const PAGE_SIZE = 5;

export function LeaderboardExperience() {
  const { records, loading, error } = usePlayerRecords();
  const [period, setPeriod] = useState<LeaderboardPeriod>("daily");
  const [page, setPage] = useState(1);
  const rows = useMemo(() => getLeaderboardRows(period, records), [period, records]);
  const visibleRows = rows.slice(0, page * PAGE_SIZE);
  const ownRow = rows.find((row) => row.isLocalPlayer);
  if (ownRow && !visibleRows.some((row) => row.isLocalPlayer)) {
    visibleRows.push(ownRow);
  }
  visibleRows.sort((left, right) => left.rank - right.rank);

  return (
    <main className="records-page page-width">
      <header className="records-page-heading">
        <div>
          <p className="section-kicker">Friendly competition</p>
          <h1>Practice leaderboard</h1>
          <p>Compare your local practice score with the demo ladder.</p>
        </div>
        <span className="leaderboard-heading-icon"><Trophy aria-hidden="true" size={25} /></span>
      </header>

      <div className="records-demo-notice">
        <Medal aria-hidden="true" size={17} />
        <span>Demo ladder · other players and scores are sample data, not live rankings. “You” is saved on this browser only.</span>
      </div>
      {error && <p className="records-error" role="alert">{error}</p>}

      <section aria-label="Practice leaderboard" className="leaderboard-panel">
        <div aria-label="Leaderboard period" className="leaderboard-tabs" role="tablist">
          {TABS.map((tab) => (
            <button
              aria-selected={period === tab.id}
              className={`leaderboard-tab${period === tab.id ? " leaderboard-tab-active" : ""}`}
              id={`leaderboard-tab-${tab.id}`}
              key={tab.id}
              onClick={() => {
                setPeriod(tab.id);
                setPage(1);
              }}
              role="tab"
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="leaderboard-period-note">
          {period === "daily"
            ? "Scores from today, using this device’s local time."
            : period === "weekly"
              ? "Scores since Monday, using this device’s local time."
              : "Combined practice points from all rounds saved on this device."}
        </div>

        {loading ? (
          <p className="records-loading" role="status">Loading this device’s player record…</p>
        ) : rows.length === 0 ? (
          <div className="records-empty">
            <Trophy aria-hidden="true" size={27} />
            <h2>No leaderboard data yet</h2>
            <p>Finish a practice round to create your first local score.</p>
          </div>
        ) : (
          <>
            <div className="leaderboard-column-labels" aria-hidden="true">
              <span>Rank</span><span>Player</span><span>Practice score</span>
            </div>
            <ol
              aria-labelledby={`leaderboard-tab-${period}`}
              className="full-leaderboard-list"
              role="tabpanel"
            >
              {visibleRows.map((row) => (
                <li
                  aria-current={row.isLocalPlayer ? "true" : undefined}
                  className={`full-leaderboard-row${row.isLocalPlayer ? " full-leaderboard-row-local" : ""}`}
                  key={row.id}
                >
                  <span className={`full-player-rank${row.rank <= 3 ? " rank-medal" : ""}`}>
                    {row.rank <= 3 ? <Crown aria-label={`Rank ${row.rank}`} size={17} /> : `#${row.rank}`}
                  </span>
                  <span className={`full-player-avatar avatar-${row.color}`}>{row.avatar}</span>
                  <span className="full-player-name">
                    <strong>{row.isLocalPlayer ? "You" : row.name}</strong>
                    {row.isLocalPlayer && <small>This device</small>}
                    {!row.isLocalPlayer && <small>Demo player</small>}
                  </span>
                  <strong className="full-player-score">{row.score.toLocaleString()}</strong>
                </li>
              ))}
            </ol>
            {page * PAGE_SIZE < rows.length && (
              <button
                className="button button-secondary leaderboard-more"
                onClick={() => setPage((current) => current + 1)}
                type="button"
              >
                Show more players
              </button>
            )}
          </>
        )}
      </section>
      <p className="records-footnote">
        Practice scores are not verified, submitted to a server, or eligible for token rewards.
      </p>
    </main>
  );
}
