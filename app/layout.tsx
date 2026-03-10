import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MSU Parking Analytics Dashboard",
  description: "Montclair State University parking lot occupancy analytics by hour.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
