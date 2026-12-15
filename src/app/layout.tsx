import type { Metadata } from "next";
import { Chakra_Petch, Rubik } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const chakra = Chakra_Petch({ variable: "--font-chakra", subsets: ["latin"], weight: ["600", "700"] });
const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "PlayMarket – Comptes de jeux sans arnaque", template: "%s · PlayMarket" },
  description:
    "Achète et vends des comptes Free Fire, eFootball, COD Mobile et PUBG Mobile au Sénégal. Ton argent reste bloqué jusqu'à la livraison. Paiement Wave et Orange Money.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${chakra.variable} ${rubik.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
