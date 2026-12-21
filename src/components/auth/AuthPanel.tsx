"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, WalletCards } from "lucide-react";

type AuthPanelProps = {
  mode: "login" | "register";
};

export function AuthPanel({ mode }: AuthPanelProps) {
  const [notice, setNotice] = useState("");
  const isRegister = mode === "register";

  function continueWithGoogle() {
    const authUrl = process.env.NEXT_PUBLIC_GOOGLE_AUTH_URL;

    if (!authUrl) {
      setNotice(
        "Google sign-in is not configured in this preview. No account was created or signed in.",
      );
      return;
    }

    let target: URL;
    try {
      target = new URL(authUrl, window.location.origin);
    } catch (error) {
      if (!(error instanceof TypeError)) {
        throw error;
      }

      setNotice("The configured Google sign-in URL is invalid.");
      return;
    }

    const isLocalDevelopment =
      target.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(target.hostname);

    if (target.protocol !== "https:" && !isLocalDevelopment) {
      setNotice("The configured Google sign-in URL must use HTTPS.");
      return;
    }

    window.location.assign(target.href);
  }

  function connectWallet() {
    setNotice(
      "Wallet connection is not enabled yet. No wallet address was read or connected.",
    );
  }

  return (
    <main className="auth-page page-width">
      <section aria-labelledby="auth-title" className="auth-card">
        <Link className="auth-back" href="/">
          <ArrowLeft aria-hidden="true" size={16} />
          Back to home
        </Link>

        <div className="auth-mark" aria-hidden="true">
          T
        </div>
        <p className="section-kicker">Player account</p>
        <h1 id="auth-title">{isRegister ? "Join the arcade." : "Welcome back."}</h1>
        <p className="auth-description">
          {isRegister
            ? "Choose how you’d like to get started. Account creation is not active in this preview."
            : "Sign-in options are being prepared. This preview won’t create or verify an account."}
        </p>

        <div className="auth-preview-note">
          <span className="preview-dot" />
          Development preview · no authentication session
        </div>

        <div className="auth-actions">
          <button className="auth-provider-button" onClick={continueWithGoogle} type="button">
            <span aria-hidden="true" className="google-mark">
              G
            </span>
            Continue with Google
          </button>
          <button className="auth-provider-button" onClick={connectWallet} type="button">
            <WalletCards aria-hidden="true" size={19} />
            Connect a Stellar wallet
          </button>
        </div>

        <p aria-live="polite" className="auth-notice" role="status">
          {notice}
        </p>

        <div className="auth-divider">
          <span />
          <span>or explore without signing in</span>
          <span />
        </div>

        <Link className="button button-primary auth-demo-link" href="/dashboard">
          Preview the dashboard
        </Link>

        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to Token Snatcher?"}{" "}
          <Link href={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
