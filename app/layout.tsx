import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PUMA Intelligence Studio — Independent Sportswear Commerce Demo",
  description: "Explore a fictional 12-piece sportswear collection through an independent, responsive commerce and retail-operations portfolio demonstration.",
  applicationName: "PUMA Intelligence Studio",
  themeColor: "#15171b",
  openGraph: {
    title: "PUMA Intelligence Studio",
    description: "An independent sportswear commerce prototype with original dimensional product artwork.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
