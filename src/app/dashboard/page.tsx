import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Coins,
  Gamepad2,
  Gift,
  Medal,
  Sparkles,
  Trophy,
} from "lucide-react";

const leaderboard = [
  { rank: "01", name: "PixelPanda", score: "8,420", avatar: "PP", color: "lavender" },
  { rank: "02", name: "CometKid", score: "7,980", avatar: "CK", color: "yellow" },
  { rank: "03", name: "MochiMouse", score: "7,210", avatar: "MM", color: "mint" },
  { rank: "04", name: "LilacLoop", score: "6,760", avatar: "LL", color: "pink" },
  { rank: "05", name: "SunnySide", score: "6,340", avatar: "SS", color: "blue" },
];

const recentGames = [
  { day: "Today", time: "2:14 PM", score: "2,840", result: "Personal best" },
  { day: "Yesterday", time: "6:32 PM", score: "2,120", result: "Nice run" },
  { day: "Yesterday", time: "11:08 AM", score: "1,960", result: "Nice run" },
];

export const metadata = {
  title: "Dashboard · Token Snatcher",
};

export default function DashboardPage() {
  return (
    <main className="dashboard-page page-width">
      <div className="demo-banner">
        <Sparkles aria-hidden="true" size={17} />
        <span>
          Dashboard preview <b>·</b> sample data only; no account or game records are connected.
        </span>
      </div>

      <section className="dashboard-welcome">
        <div className="welcome-player">
          <div aria-hidden="true" className="player-avatar">
            A
          </div>
          <div>
            <p className="section-kicker">Your arcade corner</p>
            <h1>Hey, Alex!</h1>
            <p className="welcome-copy">Ready to chase a new high score?</p>
          </div>
        </div>
        <Link className="button button-primary dashboard-play-button" href="/game">
          <Gamepad2 aria-hidden="true" size={18} />
          Play a round
          <ArrowUpRight aria-hidden="true" size={17} />
        </Link>
      </section>

      <section aria-label="Sample player stats" className="dashboard-stats">
        <article className="stat-card stat-card-points">
          <span className="stat-icon">
            <Coins aria-hidden="true" size={20} />
          </span>
          <span className="stat-label">Game points</span>
          <strong>1,240</strong>
          <span className="stat-footnote">Sample off-chain points</span>
        </article>
        <article className="stat-card stat-card-best">
          <span className="stat-icon">
            <Trophy aria-hidden="true" size={20} />
          </span>
          <span className="stat-label">Personal best</span>
          <strong>3,280</strong>
          <span className="stat-footnote">Example score</span>
        </article>
        <article className="stat-card stat-card-games">
          <span className="stat-icon">
            <Gamepad2 aria-hidden="true" size={20} />
          </span>
          <span className="stat-label">Rounds played</span>
          <strong>18</strong>
          <span className="stat-footnote">Demo profile</span>
        </article>
      </section>

      <div className="dashboard-columns">
        <section aria-labelledby="leaderboard-title" className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">Friendly competition</p>
              <h2 id="leaderboard-title">Top players</h2>
            </div>
            <Link aria-label="View leaderboard preview" className="panel-link" href="/leaderboard">
              View all <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </div>
          <p className="panel-disclaimer">Illustrative names and scores — not live rankings.</p>
          <ol className="leaderboard-list">
            {leaderboard.map((player) => (
              <li className="leaderboard-row" key={player.rank}>
                <span className="player-rank">{player.rank}</span>
                <span className={`mini-avatar avatar-${player.color}`}>{player.avatar}</span>
                <span className="player-name">{player.name}</span>
                <strong className="player-score">{player.score}</strong>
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
          <p className="panel-disclaimer">Example history for the dashboard preview.</p>
          <ul className="recent-list">
            {recentGames.map((game, index) => (
              <li className="recent-row" key={`${game.day}-${game.time}`}>
                <span className={`recent-medal${index === 0 ? " recent-medal-best" : ""}`}>
                  <Medal aria-hidden="true" size={17} />
                </span>
                <span className="recent-game-info">
                  <strong>{game.day}</strong>
                  <small>{game.time} · {game.result}</small>
                </span>
                <strong className="recent-score">{game.score}</strong>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="rewards-preview-title" className="dashboard-rewards">
        <div className="rewards-copy">
          <span className="rewards-icon">
            <Gift aria-hidden="true" size={21} />
          </span>
          <div>
            <p className="section-kicker">Little wins</p>
            <h2 id="rewards-preview-title">Rewards are taking shape.</h2>
            <p>
              Game points are just for fun. Nothing here is redeemable or an on-chain reward.
            </p>
          </div>
        </div>
        <Link className="button button-secondary rewards-link" href="/rewards">
          Reward preview <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </section>
    </main>
  );
}
