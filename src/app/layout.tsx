import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { SessionProvider } from "@/components/providers/SessionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Storyforge — Генератор правил ролевых игр",
  description: "Универсальный генератор правил для ролевых игр с ИИ-мастером. Создавайте уникальные миры, персонажей и приключения.",
  keywords: ["RPG", "ролевые игры", "ИИ", "генератор", "D&D", "фэнтези", "Storyforge"],
  authors: [{ name: "Storyforge Team" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Storyforge",
    description: "Генератор правил ролевых игр с ИИ",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <SessionProvider>
          {children}
        </SessionProvider>
        <Toaster />
      </body>
    </html>
  );
}
