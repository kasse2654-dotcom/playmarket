import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { MOTION_SCRIPT } from "@/lib/motion";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: { default: "PlayMarket – The Gaming Marketplace You Can Trust", template: "%s · PlayMarket" },
  description:
    "La marketplace des services et produits gaming : coaching, design, montage, tournois, accessoires. Vendeurs à l'identité vérifiée, messagerie intégrée et avis liés à de vraies commandes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${archivo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
