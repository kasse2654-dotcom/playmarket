import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { SignInForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Connexion" };

export default async function Page({ searchParams }: PageProps<"/connexion">) {
  const { suite } = await searchParams;
  return (
    <AuthShell title="Bon retour" sub="Connecte-toi pour acheter, vendre et suivre tes commandes.">
      <SignInForm next={typeof suite === "string" ? suite : "/mon-compte"} />
    </AuthShell>
  );
}
