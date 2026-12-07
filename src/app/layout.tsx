import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "SiVentilasi — Sistem Informasi Inspeksi dan Pemantauan Ventilasi Rumah",
  description:
    "Aplikasi web untuk pencatatan, pengelolaan, analisis, dan pemantauan hasil inspeksi kondisi ventilasi rumah bagi petugas Sanitarian.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${plusJakarta.className} min-h-screen antialiased`}>
        {children}
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            duration: 3500,
          }}
        />
      </body>
    </html>
  );
}
