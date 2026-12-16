import type { Metadata } from "next";
import { Unbounded, Rubik } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], weight: ["600", "700", "800"] });
const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "PlayMarket – The Gaming Marketplace You Can Trust", template: "%s · PlayMarket" },
  description:
    "La marketplace des services et produits gaming : coaching, design, montage, tournois, accessoires. Vendeurs à l'identité vérifiée, messagerie intégrée et avis liés à de vraies commandes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${unbounded.variable} ${rubik.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
