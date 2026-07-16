"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { eventSchema, performanceSchema, postSchema, profileSchema, teamSchema, type UserRole } from "@/lib/domain";

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

async function authenticated() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  return { supabase, user: data.user };
}

export async function signIn(formData: FormData) {
  const supabase = await createClient();
  const email = value(formData, "email");
  const password = value(formData, "password");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) fail("/login", error.message);
  redirect("/app");
}

export async function signUp(formData: FormData) {
  const supabase = await createClient();
  const email = value(formData, "email");
  const password = value(formData, "password");
  const displayName = value(formData, "displayName");
  const role = value(formData, "role") as UserRole;
  const parsed = profileSchema.pick({ displayName: true, role: true }).safeParse({ displayName, role });
  if (!parsed.success) fail("/signup", parsed.error.issues[0].message);
  if (password.length < 8) fail("/signup", "Password must be at least 8 characters");
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName, role } },
  });
  if (error) fail("/signup", error.message);
  redirect("/app");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function updateProfile(formData: FormData) {
  const { supabase, user } = await authenticated();
  const graduation = value(formData, "graduationYear");
  const input = {
    displayName: value(formData, "displayName"),
    role: value(formData, "role"),
    bio: value(formData, "bio"),
    school: value(formData, "school"),
    graduationYear: graduation ? Number(graduation) : undefined,
  };
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) fail("/onboarding", parsed.error.issues[0].message);
  const { error } = await supabase.from("profiles").update({
    display_name: parsed.data.displayName,
    role: parsed.data.role,
    bio: parsed.data.bio,
    school: parsed.data.school,
    graduation_year: parsed.data.graduationYear ?? null,
    updated_at: new Date().toISOString(),
  }).eq("id", user.id);
  if (error) fail("/onboarding", error.message);
  revalidatePath("/app", "layout");
  redirect("/app");
}

export async function createPost(formData: FormData) {
  const { supabase, user } = await authenticated();
  const parsed = postSchema.safeParse({
    body: value(formData, "body"),
    teamId: value(formData, "teamId") || null,
    imageUrl: value(formData, "imageUrl"),
  });
  if (!parsed.success) fail("/app/feed", parsed.error.issues[0].message);
  const { error } = await supabase.from("posts").insert({
    author_id: user.id,
    body: parsed.data.body,
    team_id: parsed.data.teamId,
    image_url: parsed.data.imageUrl || null,
  });
  if (error) fail("/app/feed", error.message);
  revalidatePath("/app");
  revalidatePath("/app/feed");
}

export async function createTeam(formData: FormData) {
  const { supabase, user } = await authenticated();
  const parsed = teamSchema.safeParse({
    name: value(formData, "name"), schoolName: value(formData, "schoolName"),
    level: value(formData, "level"), description: value(formData, "description"),
    location: value(formData, "location"),
  });
  if (!parsed.success) fail("/app/teams", parsed.error.issues[0].message);
  const { data: team, error } = await supabase.from("teams").insert({
    name: parsed.data.name, school_name: parsed.data.schoolName, level: parsed.data.level,
    description: parsed.data.description, location: parsed.data.location, owner_id: user.id,
  }).select("id").single();
  if (error || !team) fail("/app/teams", error?.message ?? "Could not create team");
  await supabase.from("team_memberships").insert({ team_id: team.id, user_id: user.id, role: "coach", status: "approved" });
  redirect(`/app/teams/${team.id}`);
}

export async function joinTeam(formData: FormData) {
  const { supabase, user } = await authenticated();
  const teamId = value(formData, "teamId");
  const role = value(formData, "role");
  if (!teamId || !["athlete", "coach", "parent"].includes(role)) fail("/app/teams", "Invalid membership request");
  const { error } = await supabase.from("team_memberships").upsert({ team_id: teamId, user_id: user.id, role, status: "pending" }, { onConflict: "team_id,user_id", ignoreDuplicates: true });
  if (error) fail(`/app/teams/${teamId}`, error.message);
  revalidatePath(`/app/teams/${teamId}`);
}

export async function decideMembership(formData: FormData) {
  const { supabase } = await authenticated();
  const membershipId = value(formData, "membershipId");
  const teamId = value(formData, "teamId");
  const status = value(formData, "status");
  if (!membershipId || !["approved", "rejected"].includes(status)) fail(`/app/teams/${teamId}`, "Invalid decision");
  const { error } = await supabase.from("team_memberships").update({ status }).eq("id", membershipId);
  if (error) fail(`/app/teams/${teamId}`, error.message);
  revalidatePath(`/app/teams/${teamId}`);
}

export async function createEvent(formData: FormData) {
  const { supabase, user } = await authenticated();
  const teamId = value(formData, "teamId");
  const parsed = eventSchema.safeParse({
    title: value(formData, "title"), eventType: value(formData, "eventType"),
    startsAt: value(formData, "startsAt"), endsAt: value(formData, "endsAt"),
    location: value(formData, "location"), details: value(formData, "details"),
  });
  if (!parsed.success) fail(`/app/teams/${teamId}`, parsed.error.issues[0].message);
  const { error } = await supabase.from("events").insert({
    team_id: teamId, creator_id: user.id, title: parsed.data.title, event_type: parsed.data.eventType,
    starts_at: new Date(parsed.data.startsAt).toISOString(),
    ends_at: parsed.data.endsAt ? new Date(parsed.data.endsAt).toISOString() : null,
    location: parsed.data.location, details: parsed.data.details,
  });
  if (error) fail(`/app/teams/${teamId}`, error.message);
  revalidatePath(`/app/teams/${teamId}`);
  revalidatePath("/app/events");
}

export async function setAttendance(formData: FormData) {
  const { supabase, user } = await authenticated();
  const eventId = value(formData, "eventId");
  const status = value(formData, "status");
  if (!eventId || !["going", "maybe", "not_going"].includes(status)) fail("/app/events", "Invalid RSVP");
  const { error } = await supabase.from("event_attendance").upsert({ event_id: eventId, user_id: user.id, status, updated_at: new Date().toISOString() });
  if (error) fail("/app/events", error.message);
  revalidatePath("/app/events");
}

export async function addPerformance(formData: FormData) {
  const { supabase, user } = await authenticated();
  const parsed = performanceSchema.safeParse({
    eventName: value(formData, "eventName"), meetName: value(formData, "meetName"),
    distance: value(formData, "distance"), resultSeconds: Number(value(formData, "resultSeconds")),
    occurredOn: value(formData, "occurredOn"), isPersonalRecord: formData.get("isPersonalRecord") === "on",
  });
  if (!parsed.success) fail(`/app/profile/${user.id}`, parsed.error.issues[0].message);
  const { error } = await supabase.from("performances").insert({
    athlete_id: user.id, event_name: parsed.data.eventName, meet_name: parsed.data.meetName,
    distance: parsed.data.distance, result_seconds: parsed.data.resultSeconds,
    occurred_on: parsed.data.occurredOn, is_personal_record: parsed.data.isPersonalRecord,
  });
  if (error) fail(`/app/profile/${user.id}`, error.message);
  revalidatePath(`/app/profile/${user.id}`);
}
