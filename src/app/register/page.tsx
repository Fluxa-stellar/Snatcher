import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/AuthPanel";

export const metadata: Metadata = {
  title: "Create an account · Token Snatcher",
};

export default function RegisterPage() {
  return <AuthPanel mode="register" />;
}
