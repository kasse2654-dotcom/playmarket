import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type Profile = {
  id: string;
  username: string;
  phone: string | null;
  role: "user" | "admin";
  seller_status: "none" | "pending" | "verified" | "banned";
  full_name: string | null;
};

export async function getMe(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: p } = await supabase
    .from("profiles")
    .select("id, username, phone, role, seller_status, full_name")
    .eq("id", data.user.id)
    .single();
  return (p as Profile) ?? null;
}

export async function requireMe(next = "/mon-compte") {
  const me = await getMe();
  if (!me) redirect(`/connexion?suite=${encodeURIComponent(next)}`);
  return me;
}

export async function requireAdmin() {
  const me = await requireMe("/admin");
  if (me.role !== "admin") redirect("/");
  return me;
}
