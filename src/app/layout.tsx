import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Conquer the Map — Daily World Conquest Tournament",
  description:
    "A daily global battle royale where rival countries clash in 24-hour rapid-tap voting wars. No login required. Winner conquers the loser at midnight UTC until one empire remains.",
  openGraph: {
    title: "Conquer the Map — Daily World Conquest Tournament",
    description:
      "Drop 100 rapid taps for your country! Winner permanently absorbs the loser's territory on the live world map at midnight UTC.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#FF4D8D",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-war-canvas min-h-screen text-[#24111B] antialiased selection:bg-pink-200 selection:text-pink-950">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
