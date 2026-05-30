import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import ClientLayout from "@/components/app-shell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TicketFlow MVP",
  description: "轻量 ticket 流转系统 - 三角色交接",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="min-h-screen bg-background font-sans">
        <nav className="border-b border-border bg-card sticky top-0 z-10">
          <div className="mx-auto max-w-5xl px-4 h-14 flex items-center gap-6">
            <Link href="/" className="font-bold text-lg text-primary shrink-0">
              TicketFlow
            </Link>
            <div id="nav-links" className="flex gap-4 text-sm" />
            <div id="nav-user" className="ml-auto" />
          </div>
        </nav>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
