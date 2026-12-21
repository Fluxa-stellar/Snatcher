import type { Metadata } from "next";
import { AppNavigation } from "@/components/common/AppNavigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "Token Snatcher — A little arcade, a lot of fun",
  description:
    "A cheerful arcade is taking shape. Get ready to tap, snatch, and chase your next high score.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppNavigation />
        {children}
      </body>
    </html>
  );
}
