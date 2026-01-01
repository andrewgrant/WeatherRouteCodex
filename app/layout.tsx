import type { ReactNode } from "react";

export const metadata = {
  title: "Weather Route Codex",
  description: "Routing and weather integration starter."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
