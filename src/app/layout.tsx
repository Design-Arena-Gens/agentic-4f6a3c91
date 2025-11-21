import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TTS Studio",
  description: "Text-to-Speech playground for experimenting with voices"
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
