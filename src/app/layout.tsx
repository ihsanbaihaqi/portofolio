import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { profile } from "@/data/portfolio";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: `${profile.name}, web developer dari Solo`,
  description: `${profile.role}. ${profile.summary}`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${archivo.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
