import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { FeedbackBubble } from "@/components/feedback-bubble";
import { Navigation } from "@/components/navigation";
import { ThemeSync } from "@/components/theme-sync";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DSA Tracker",
  description: "Gamified personal DSA progress tracker",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeSync />
        <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-accent/8 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 top-1/4 h-80 w-80 rounded-full bg-success/7 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-warning/7 blur-3xl"
          />
          <Navigation />
          <main className="relative z-10 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
          <FeedbackBubble />
        </div>
      </body>
    </html>
  );
}
