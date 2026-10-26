import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Primyst Fulfilment",
  description: "Internal business operations platform for Primyst Fulfilment.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
