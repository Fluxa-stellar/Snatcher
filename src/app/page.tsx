import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Coins,
  MousePointer2,
  Sparkles,
  Timer,
} from "lucide-react";

const steps = [
  {
    icon: MousePointer2,
    number: "01",
    title: "Keep your eyes peeled",
    description: "Characters pop up from the holes when you least expect it.",
  },
  {
    icon: Coins,
    number: "02",
    title: "Snatch the good stuff",
    description: "Tap regular tokens for points and golden ones for a big bonus.",
  },
  {
    icon: Timer,
    number: "03",
    title: "Beat the clock",
    description: "Chain quick catches, build your combo, and top your best score.",
  },
];

export default function HomePage() {
  return (
    <main>
      <section className="hero page-width" id="home">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            A tiny arcade with big energy
          </div>
          <h1>
            Ready, set,
            <br />
            <span>snatch!</span>
          </h1>
          <p className="hero-description">
            Quick fingers, lucky tokens, one more round. Your new favorite
            little arcade is almost ready.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/game">
              Explore the game <ArrowUpRight size={18} />
            </Link>
            <a className="button button-secondary" href="#how-to-play">
              How to play <ArrowDown size={17} />
            </a>
          </div>
          <div className="hero-note">
            <span className="online-indicator" />
            Free to play · No wallet needed
          </div>
        </div>

        <div aria-label="Illustration of the Token Snatcher arcade" className="arcade-art" role="img">
          <div className="art-spark art-spark-one">✦</div>
          <div className="art-spark art-spark-two">✦</div>
          <div className="art-token art-token-gold">✦</div>
          <div className="art-token art-token-purple">T</div>
          <div className="arcade-machine">
            <div className="arcade-top">
              <span className="arcade-brand">TOKEN SNATCHER</span>
              <span className="arcade-lights">
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className="arcade-screen">
              <div className="screen-stars">· &nbsp; ✦ &nbsp; ·</div>
              <div className="screen-title">SNATCH!</div>
              <div className="screen-subtitle">TAP TO PLAY</div>
              <div className="screen-holes">
                <span>🟣</span>
                <span>🟡</span>
                <span>🟣</span>
              </div>
            </div>
            <div className="arcade-controls">
              <span className="control-stick">
                <i />
              </span>
              <span className="control-slot" />
              <span className="control-button" />
              <span className="control-button control-button-small" />
            </div>
            <div className="arcade-foot" />
          </div>
          <div className="art-badge">
            <Sparkles size={16} />
            YOUR NEXT HIGH SCORE
          </div>
        </div>
      </section>

      <section className="how-section" id="how-to-play">
        <div className="page-width">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Easy to learn, hard to put down</p>
              <h2>The game is simple.</h2>
            </div>
            <p className="section-intro">
              Three little rules. A whole lot of “just one more round.”
            </p>
          </div>
          <div className="steps-grid">
            {steps.map(({ icon: Icon, number, title, description }) => (
              <article className="step-card" key={number}>
                <div className="step-card-top">
                  <span className="step-icon">
                    <Icon size={21} />
                  </span>
                  <span className="step-number">{number}</span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bottom-cta page-width" id="play">
        <div>
          <p className="section-kicker">Warm up those thumbs</p>
          <h2>Your arcade adventure starts soon.</h2>
          <p>We’re building the game one fun piece at a time.</p>
        </div>
        <Link className="button button-dark" href="/game">
          See what’s next <ArrowUpRight size={18} />
        </Link>
      </section>
    </main>
  );
}
