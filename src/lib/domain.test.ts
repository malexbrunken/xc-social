import { describe, expect, it } from "vitest";
import {
  canManageTeam,
  eventSchema,
  performanceSchema,
  profileSchema,
} from "@/lib/domain";

describe("XC Social domain rules", () => {
  it("allows coaches and admins to manage teams", () => {
    expect(canManageTeam("coach")).toBe(true);
    expect(canManageTeam("school_admin")).toBe(true);
    expect(canManageTeam("athlete")).toBe(false);
    expect(canManageTeam("parent")).toBe(false);
  });

  it("requires a display name and recognized role", () => {
    expect(profileSchema.safeParse({ displayName: "Maya Chen", role: "athlete" }).success).toBe(true);
    expect(profileSchema.safeParse({ displayName: "", role: "fan" }).success).toBe(false);
  });

  it("rejects events whose end precedes their start", () => {
    const result = eventSchema.safeParse({
      title: "Morning practice",
      eventType: "practice",
      startsAt: "2026-08-10T08:00",
      endsAt: "2026-08-10T07:00",
      location: "Track",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a positive performance time", () => {
    expect(
      performanceSchema.safeParse({
        eventName: "District 5K",
        distance: "5K",
        resultSeconds: 955.4,
        occurredOn: "2026-10-12",
      }).success,
    ).toBe(true);
  });
});
