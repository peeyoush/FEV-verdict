import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FEVER Verdict",
  description: "AI-powered claim verification using hierarchical evidence reasoning",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body style={{ fontFamily: "'Sora', sans-serif" }} className="antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}