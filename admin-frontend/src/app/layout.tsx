import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Inter } from "next/font/google";
import { AdminShell } from "@/components/AdminShell";
import { AuthProvider } from "@/lib/auth";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: {
    default: "VANNA Admin",
    template: "%s | VANNA Admin",
  },
  description: "VANNA catalog and orders",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const hasSession = (await cookies()).get("vanna_admin")?.value === "1";
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} min-h-screen bg-white text-neutral-900 antialiased`}>
        <AuthProvider>
          <AdminShell hasSession={hasSession}>{children}</AdminShell>
        </AuthProvider>
      </body>
    </html>
  );
}
