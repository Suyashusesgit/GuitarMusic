import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GuitarTuna Pro - Free AI Guitar Tuner & Chords",
  description: "The ultimate guitar companion app. Features a highly-accurate 60fps Pro Tuner, AI-generated chords and lyrics for any song in the world, and an interactive learning stage.",
  keywords: "guitar tuner, free guitar tuner, guitar chords, online guitar tuner, AI guitar chords, learn guitar, accurate tuner, chromatic tuner",
  openGraph: {
    title: "GuitarTuna Pro - Free AI Guitar Tuner & Chords",
    description: "The ultimate guitar companion app with a 60fps Pro Tuner and AI-generated chords for any song.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
