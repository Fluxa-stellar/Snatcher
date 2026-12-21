"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Coins,
  Gamepad2,
  Gift,
  Trophy,
} from "lucide-react";
import { getLeaderboardRows } from "@/services/playerRecords";
import { usePlayerRecords } from "@/hooks/usePlayerRecords";

function formatPlayedAt(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function DashboardExperience() {
  const { records, loading, error } = usePlayerRecords();
  const leaderboard = getLeaderboardRows("allTime", records).slice(0, 5);
  const recentGames = [...records.games].reverse().slice(0, 3);

  return (
    <main className="dashboard-page page-width">
      <div className="demo-banner">
        <Coins aria-hidden="true" size={17} />
        <span>
          Your practice record is stored on this device. Sample leaderboard opponents are for preview only.
        </span>
      </div>
      {error && <p className="records-error" role="alert">{error}</p>}

      <section className="dashboard-welcome">
        <div className="welcome-player">
          <div aria-hidden="true" className="player-avatar">T</div>
          <div>
            <p className="section-kicker">Your arcade corner</p>
            <h1>Hey, player!</h1>
            <p className="welcome-copy">Ready to chase a new high score?</p>
          </div>
        </div>
        <Link className="button button-primary dashboard-play-button" href="/game">
          <Gamepad2 aria-hidden="true" size={18} />
          Play a round
          <ArrowUpRight aria-hidden="true" size={17} />
        </Link>
      </section>

      <section aria-label="Your local player stats" className="dashboard-stats">
        <article className="stat-card stat-card-points">
          <span className="stat-icon"><Coins aria-hidden="true" size={20} /></span>
          <span className="stat-label">Practice points</span>
          <strong>{loading ? "—" : records.totalPracticePoints.toLocaleString()}</strong>
          <span className="stat-footnote">Local score total · no cash value</span>
        </article>
        <article className="stat-card stat-card-best">
          <span className="stat-icon"><Trophy aria-hidden="true" size={20} /></span>
          <span className="stat-label">Personal best</span>
          <strong>{loading ? "—" : records.bestScore.toLocaleString()}</strong>
          <span className="stat-footnote">Best single-round score</span>
        </article>
        <article className="stat-card stat-card-games">
          <span className="stat-icon"><Gamepad2 aria-hidden="true" size={20} /></span>
          <span className="stat-label">Rounds played</span>
          <strong>{loading ? "—" : records.gamesPlayed.toLocaleString()}</strong>
          <span className="stat-footnote">On this browser</span>
        </article>
      </section>

      <div className="dashboard-columns">
        <section aria-labelledby="leaderboard-title" className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">Just for fun</p>
              <h2 id="leaderboard-title">Practice leaderboard</h2>
            </div>
            <Link aria-label="View practice leaderboard" className="panel-link" href="/leaderboard">
              View all <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </div>
          <p className="panel-disclaimer">Demo opponents · your local score appears when it reaches the top five.</p>
          <ol className="leaderboard-list">
            {leaderboard.map((player) => (
              <li
                aria-current={player.isLocalPlayer ? "true" : undefined}
                className={`leaderboard-row${player.isLocalPlayer ? " leaderboard-row-local" : ""}`}
                key={player.id}
              >
                <span className="player-rank">{String(player.rank).padStart(2, "0")}</span>
                <span className={`mini-avatar avatar-${player.color}`}>{player.avatar}</span>
                <span className="player-name">{player.isLocalPlayer ? "You · this device" : player.name}</span>
                <strong className="player-score">{player.score.toLocaleString()}</strong>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="recent-title" className="dashboard-panel recent-panel">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">Your latest runs</p>
              <h2 id="recent-title">Recent games</h2>
            </div>
            <Clock3 aria-hidden="true" className="panel-heading-icon" size={20} />
          </div>
          <p className="panel-disclaimer">Recent local practice results.</p>
          {recentGames.length > 0 ? (
            <ul className="recent-list">
              {recentGames.map((game) => (
                <li className="recent-row" key={game.id}>
                  <span className="recent-medal recent-medal-best">
                    <Trophy aria-hidden="true" size={16} />
                  </span>
                  <span className="recent-game-info">
                    <strong>{game.score.toLocaleString()} points</strong>
                    <small>{formatPlayedAt(game.playedAt)} · {game.difficulty}</small>
                  </span>
                  <strong className="recent-score">{game.maxCombo}×</strong>
                </li>
              ))}
            </ul>
          ) : (
            <div className="records-empty-inline">
              <Gamepad2 aria-hidden="true" size={20} />
              <p>Your completed rounds will show up here.</p>
            </div>
          )}
        </section>
      </div>

      <section aria-labelledby="rewards-preview-title" className="dashboard-rewards">
        <div className="rewards-copy">
          <span className="rewards-icon"><Gift aria-hidden="true" size={21} /></span>
          <div>
            <p className="section-kicker">Little wins</p>
            <h2 id="rewards-preview-title">
              {records.totalPracticePoints.toLocaleString()} local practice points
            </h2>
            <p>These are saved on this browser only. They are not redeemable or blockchain rewards.</p>
          </div>
        </div>
        <Link className="button button-secondary rewards-link" href="/rewards">
          Rewards details <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </section>
    </main>
  );
}
