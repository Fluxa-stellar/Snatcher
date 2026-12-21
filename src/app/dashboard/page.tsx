import type { Metadata } from "next";
import { DashboardExperience } from "@/components/dashboard/DashboardExperience";

export const metadata: Metadata = {
  title: "Dashboard · Token Snatcher",
};

export default function DashboardPage() {
  return <DashboardExperience />;
}
