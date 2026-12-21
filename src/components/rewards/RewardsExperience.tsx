"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight, Award, CheckCircle2, Clock3, Coins, Gift, ShieldCheck, Trophy } from "lucide-react";
import {
  getPlayerAchievements,
  type PlayerAchievement,
} from "@/services/playerRecords";
import { usePlayerRecords } from "@/hooks/usePlayerRecords";

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}

function AchievementCard({ achievement }: { achievement: PlayerAchievement }) {
  return (
    <article className={`achievement-card${achievement.unlocked ? " achievement-unlocked" : ""}`}>
      <span className="achievement-icon">
        {achievement.unlocked ? <CheckCircle2 aria-hidden="true" size={19} /> : <Award aria-hidden="true" size={19} />}
      </span>
      <div>
        <h3>{achievement.title}</h3>
        <p>{achievement.description}</p>
      </div>
      <span className="achievement-status">{achievement.unlocked ? "Unlocked" : "In progress"}</span>
    </article>
  );
}

export function RewardsExperience() {
  const { records, loading, error } = usePlayerRecords();
  const achievements = useMemo(() => getPlayerAchievements(records), [records]);
  const recentGames = [...records.games].reverse().slice(0, 8);

  return (
    <main className="records-page page-width rewards-page">
      <header className="records-page-heading">
        <div>
          <p className="section-kicker">Practice rewards</p>
          <h1>Your little wins</h1>
          <p>Track scores and milestones earned during local practice.</p>
        </div>
        <span className="rewards-heading-icon"><Gift aria-hidden="true" size={25} /></span>
      </header>

      <div className="rewards-safety-note">
        <Coins aria-hidden="true" size={18} />
        <span>
          Practice points are local score totals only. They have no cash value, cannot be redeemed, and are not blockchain tokens.
        </span>
      </div>
      {error && <p className="records-error" role="alert">{error}</p>}

      <section aria-label="Practice rewards summary" className="rewards-summary-grid">
        <article className="rewards-summary-card rewards-points-card">
          <span className="summary-icon"><Coins aria-hidden="true" size={20} /></span>
          <span>Local practice points</span>
          <strong>{loading ? "—" : records.totalPracticePoints.toLocaleString()}</strong>
          <small>Sum of completed practice scores</small>
        </article>
        <article className="rewards-summary-card">
          <span className="summary-icon summary-icon-gold"><Trophy aria-hidden="true" size={20} /></span>
          <span>Personal best</span>
          <strong>{loading ? "—" : records.bestScore.toLocaleString()}</strong>
          <small>Best single-round score</small>
        </article>
        <article className="rewards-summary-card">
          <span className="summary-icon summary-icon-green"><Award aria-hidden="true" size={20} /></span>
          <span>Milestones unlocked</span>
          <strong>{loading ? "—" : achievements.filter(({ unlocked }) => unlocked).length}</strong>
          <small>Achievements on this device</small>
        </article>
      </section>

      <section aria-labelledby="achievements-heading" className="rewards-content-panel">
        <div className="records-section-heading">
          <div>
            <p className="section-kicker">Every little milestone</p>
            <h2 id="achievements-heading">Achievements</h2>
          </div>
        </div>
        <div className="achievements-list">
          {achievements.map((achievement) => (
            <AchievementCard achievement={achievement} key={achievement.id} />
          ))}
        </div>
      </section>

      <section aria-labelledby="reward-history-heading" className="rewards-content-panel">
        <div className="records-section-heading">
          <div>
            <p className="section-kicker">Local score history</p>
            <h2 id="reward-history-heading">Practice rounds</h2>
          </div>
          <span className="history-count">{records.gamesPlayed} total</span>
        </div>
        {loading ? (
          <p className="records-loading" role="status">Loading local practice history…</p>
        ) : recentGames.length > 0 ? (
          <ul className="reward-history-list">
            {recentGames.map((game) => (
              <li className="reward-history-row" key={game.id}>
                <span className="history-icon"><Clock3 aria-hidden="true" size={18} /></span>
                <span className="history-game-copy">
                  <strong>{game.difficulty} practice round</strong>
                  <small>{formatDate(game.playedAt)} · {game.targetsCaught} catches · {game.accuracy}% accuracy</small>
                </span>
                <span className="history-points">
                  <strong>+{game.score.toLocaleString()}</strong>
                  <small>practice points</small>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="records-empty">
            <Gift aria-hidden="true" size={27} />
            <h3>No practice history yet</h3>
            <p>Your completed rounds will be listed here on this device.</p>
            <Link className="button button-primary" href="/game">
              Play a free round <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
        )}
      </section>

      <section aria-labelledby="ranked-reward-heading" className="ranked-reward-panel">
        <span className="ranked-reward-icon"><ShieldCheck aria-hidden="true" size={20} /></span>
        <div>
          <p className="section-kicker">Ranked rewards</p>
          <h2 id="ranked-reward-heading">Not connected yet</h2>
          <p>Ranked sessions, server verification, and Stellar rewards are not available in this preview.</p>
        </div>
        <span className="verification-status">No on-chain rewards</span>
      </section>
    </main>
  );
}
