import type { Metadata } from "next";
import { RewardsExperience } from "@/components/rewards/RewardsExperience";

export const metadata: Metadata = {
  title: "Practice rewards · Token Snatcher",
};

export default function RewardsPage() {
  return <RewardsExperience />;
}
