import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PUMA Intelligence — Independent Commerce Demo",
  description: "An independent sportswear commerce and retail-operations portfolio demonstration using synthetic data.",
  applicationName: "PUMA Intelligence Demo",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}