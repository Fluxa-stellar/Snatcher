import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

type ComingSoonProps = {
  title: string;
  description: string;
  phase: string;
};

export function ComingSoon({ title, description, phase }: ComingSoonProps) {
  return (
    <main className="coming-page page-width">
      <div aria-hidden="true" className="coming-icon">
        <Sparkles size={30} />
      </div>
      <p className="section-kicker">{phase}</p>
      <h1>{title}</h1>
      <p className="coming-description">{description}</p>
      <Link className="button button-primary" href="/">
        <ArrowLeft size={17} /> Back to home
      </Link>
    </main>
  );
}
