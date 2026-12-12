
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "REVORA | Ride Tracking Experience",
  description: "Track every journey with REVORA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
