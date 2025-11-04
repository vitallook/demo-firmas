import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Web3Provider } from "@/components/web3/providers";
import "@rainbow-me/rainbowkit/styles.css";
import "./globals.css";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Demo | Firmas Digitales",
  description:
    "Demostración práctica de firmas digitales en la blockchain de Ethereum.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-w-80 antialiased`}
      >
        <Web3Provider>
          <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans">
            <main className="flex min-h-screen w-full max-w-7xl flex-col space-y-10 bg-white px-16 pt-32 pb-16 sm:items-start">
              {children}
            </main>
          </div>
        </Web3Provider>
        <Toaster richColors />
      </body>
    </html>
  );
}
