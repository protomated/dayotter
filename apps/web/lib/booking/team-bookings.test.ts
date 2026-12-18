import { describe, expect, it, vi } from "vitest";

vi.mock("@dayotter/db", () => ({}));

const { canViewTeamBookings } = await import("./team-bookings");

describe("canViewTeamBookings", () => {
  it("lets owners and admins see the team's bookings", () => {
    expect(canViewTeamBookings("owner")).toBe(true);
    expect(canViewTeamBookings("admin")).toBe(true);
  });

  it("keeps members and non-members out", () => {
    expect(canViewTeamBookings("member")).toBe(false);
    expect(canViewTeamBookings(undefined)).toBe(false);
  });
});
