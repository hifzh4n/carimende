import type { Metadata, Viewport } from "next";
import { Basic, Chewy } from "next/font/google";
import "./globals.css";

const chewy = Chewy({
  weight: "400",
  variable: "--font-chewy",
  subsets: ["latin"],
});

const basic = Basic({
  weight: "400",
  variable: "--font-basic",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cari Mende?",
  description: "A playful AI-powered word search game.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#B7794B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${chewy.variable} ${basic.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
