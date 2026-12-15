import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { SignUpForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Créer un compte" };

export default async function Page({ searchParams }: PageProps<"/inscription">) {
  const { suite } = await searchParams;
  return (
    <AuthShell title="Rejoins PlayMarket" sub="Un compte gratuit pour acheter et vendre sans arnaque.">
      <SignUpForm next={typeof suite === "string" ? suite : "/mon-compte"} />
    </AuthShell>
  );
}
