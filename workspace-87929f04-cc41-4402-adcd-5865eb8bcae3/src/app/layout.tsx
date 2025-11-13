import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Facebook Recompensas KZ - Ganhe Kwanza Respondendo Questões",
  description: "Responda questões diárias e ganhe Kwanza! Sistema completo de recompensas para utilizadores angolanos com saques para bancos locais.",
  keywords: ["Facebook", "Recompensas", "Kwanza", "Angola", "Questões", "Saque", "Bancos"],
  authors: [{ name: "Facebook Team" }],
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "Facebook Recompensas KZ",
    description: "Ganhe Kwanza respondendo questões diárias. Saques para todos os bancos angolanos.",
    url: "https://facebook.com",
    siteName: "Facebook",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Facebook Recompensas KZ",
    description: "Ganhe Kwanza respondendo questões diárias em Angola.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-AO" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
