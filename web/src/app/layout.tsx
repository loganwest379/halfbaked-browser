import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Half Baked Browser | Startup Ideas Archive",
  description: "Browse and search through hundreds of startup ideas from the Half Baked newsletter. Find your next big idea.",
  openGraph: {
    title: "Half Baked Browser | Startup Ideas Archive",
    description: "Browse and search through hundreds of startup ideas from the Half Baked newsletter.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet" />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} antialiased min-h-screen bg-[#0A0A0A] text-gray-100 transition-colors duration-300`}
      >
        {children}
      </body>
    </html>
  );
}
