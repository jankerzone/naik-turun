import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { MonitoringInitializer } from "@/components/MonitoringInitializer";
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
  title: "Naik-Turun - Uptime Monitoring Service",
  description: "Ga perlu deg2an terus karena Website anda termonitor 24/7",
  keywords: ["website monitoring", "uptime", "status page", "monitoring service", "uptime tracking"],
  authors: [{ name: "Naik-Turun" }],
  openGraph: {
    title: "Naik-Turun",
    description: "Ga perlu deg2an terus karena Website anda termonitor 24/7",
    url: "https://chat.z.ai",
    siteName: "Naik-Turun",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Naik-Turun",
    description: "Ga perlu deg2an terus karena Website anda termonitor 24/7",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <SessionProvider>
          <MonitoringInitializer />
          {children}
          <Toaster />
        </SessionProvider>
      </body>
    </html>
  );
}
