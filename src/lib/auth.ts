import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/domain";

export type AppProfile = {
  id: string;
  display_name: string;
  role: UserRole;
  bio: string;
  school: string;
  graduation_year: number | null;
  avatar_url: string | null;
};

export async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login");
  return { supabase, user: data.user };
}

export async function requireProfile() {
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!profile?.display_name) redirect("/onboarding");
  return { supabase, user, profile: profile as AppProfile };
}
