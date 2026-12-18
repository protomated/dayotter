import type { HistoryBooking } from "@/components/bookings-workspace";
import { desc, eq, getDb, inArray, schema } from "@dayotter/db";

/** Team roles that may see every booking of the team's event types. */
export function canViewTeamBookings(role: string | undefined): boolean {
  return role === "owner" || role === "admin";
}

/**
 * Recent bookings of a team's event types, newest first, with the host named.
 * Scoped to the team's own event types: members' personal bookings stay private.
 */
export async function listTeamBookings(teamId: string, limit = 200): Promise<HistoryBooking[]> {
  const db = getDb();
  const events = await db.query.eventTypes.findMany({
    where: eq(schema.eventTypes.teamId, teamId),
    columns: { id: true },
  });
  if (events.length === 0) return [];

  const rows = await db.query.bookings.findMany({
    where: inArray(
      schema.bookings.eventTypeId,
      events.map((e) => e.id),
    ),
    orderBy: desc(schema.bookings.startsAt),
    limit,
    with: {
      attendees: true,
      eventType: { columns: { color: true } },
      host: { columns: { name: true, email: true } },
    },
  });

  return rows.map((b) => ({
    id: b.id,
    uid: b.uid,
    title: b.title,
    startsAt: b.startsAt.toISOString(),
    endsAt: b.endsAt.toISOString(),
    status: b.status,
    color: b.eventType?.color ?? null,
    attendees: b.attendees.map((a) => a.name ?? a.email),
    host: b.host?.name || b.host?.email || "Unknown host",
    notes: b.description,
  }));
}
