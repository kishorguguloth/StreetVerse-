
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StreetVerse | Meet Beyond the Screen",
  description:
    "Explore a virtual world, create your avatar and connect with professionals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
