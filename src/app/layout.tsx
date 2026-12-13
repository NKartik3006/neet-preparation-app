import type { Metadata } from "next";
import "./globals.css";
import ClientShell from "@/components/ClientShell";

export const metadata: Metadata = {
  title: "NEET Prep Workspace - Distraction-Free Medical Preparation",
  description: "Improve speed, accuracy, and concepts with chapter-wise tests, mock tests, and analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased select-none">
        <ClientShell>
          {children}
        </ClientShell>
      </body>
    </html>
  );
}
