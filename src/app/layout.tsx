import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rental Application",
  description: "Submit your rental application online",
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