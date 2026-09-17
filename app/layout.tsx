import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PlacementPilot — Your placement preparation, organized",
  description: "Build a practical roadmap, find Bangalore opportunities, and track every application in one place.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
