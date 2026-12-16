import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "PlayMarket – The Gaming Marketplace You Can Trust", template: "%s · PlayMarket" },
  description:
    "La marketplace des services et produits gaming : coaching, design, montage, tournois, accessoires. Vendeurs à l'identité vérifiée, messagerie intégrée et avis liés à de vraies commandes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${geist.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
        <Header />
        <main className="flex-1 overflow-x-clip">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
