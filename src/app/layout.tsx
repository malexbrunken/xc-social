import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "XC Social", template: "%s · XC Social" },
  description: "The community platform built for cross-country teams, runners, coaches, and families.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
