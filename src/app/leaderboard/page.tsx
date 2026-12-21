import type { Metadata } from "next";
import { LeaderboardExperience } from "@/components/leaderboard/LeaderboardExperience";

export const metadata: Metadata = {
  title: "Practice leaderboard · Token Snatcher",
};

export default function LeaderboardPage() {
  return <LeaderboardExperience />;
}
