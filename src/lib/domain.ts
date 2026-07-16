import { z } from "zod";

export const userRoles = ["athlete", "coach", "parent", "school_admin"] as const;
export type UserRole = (typeof userRoles)[number];

export const attendanceStatuses = ["going", "maybe", "not_going"] as const;
export type AttendanceStatus = (typeof attendanceStatuses)[number];

export const profileSchema = z.object({
  displayName: z.string().trim().min(2, "Enter your full name").max(80),
  role: z.enum(userRoles),
  bio: z.string().trim().max(500).optional().default(""),
  school: z.string().trim().max(120).optional().default(""),
  graduationYear: z.coerce.number().int().min(2020).max(2040).optional(),
});

export const postSchema = z.object({
  body: z.string().trim().min(1, "Write something first").max(1000),
  teamId: z.string().uuid().optional().nullable(),
  imageUrl: z.string().url().optional().or(z.literal("")),
});

export const teamSchema = z.object({
  name: z.string().trim().min(3).max(100),
  schoolName: z.string().trim().min(2).max(120),
  level: z.enum(["middle_school", "high_school", "college", "club"]),
  description: z.string().trim().max(500).optional().default(""),
  location: z.string().trim().max(120).optional().default(""),
});

export const eventSchema = z
  .object({
    title: z.string().trim().min(3).max(120),
    eventType: z.enum(["practice", "race", "meeting", "other"]),
    startsAt: z.string().min(1),
    endsAt: z.string().optional().or(z.literal("")),
    location: z.string().trim().max(160).optional().default(""),
    details: z.string().trim().max(1000).optional().default(""),
  })
  .refine(
    ({ startsAt, endsAt }) => !endsAt || new Date(endsAt) >= new Date(startsAt),
    { message: "End time must be after start time", path: ["endsAt"] },
  );

export const performanceSchema = z.object({
  eventName: z.string().trim().min(2).max(120),
  distance: z.string().trim().min(1).max(30),
  resultSeconds: z.coerce.number().positive().max(86400),
  occurredOn: z.string().date(),
  meetName: z.string().trim().max(120).optional().default(""),
  isPersonalRecord: z.boolean().optional().default(false),
});

export function canManageTeam(role: UserRole) {
  return role === "coach" || role === "school_admin";
}

export function formatRaceTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds - minutes * 60;
  return `${minutes}:${seconds.toFixed(1).padStart(4, "0")}`;
}
