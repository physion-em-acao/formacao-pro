import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { NavigationLoading } from "@/components/brand/navigation-loading";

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
  title: {
    default: "Formação PRO",
    template: "%s · Formação PRO",
  },
  description:
    "Painel administrativo da Formação PRO — formação continuada em reabilitação de membros inferiores. Alunos, cursos, matrículas, lives e campanhas.",
  applicationName: "Formação PRO",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <NavigationLoading />
      </body>
    </html>
  );
}
