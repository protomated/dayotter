import { BookingsWorkspace } from "@/components/bookings-workspace";
import { PageHeader } from "@/components/page-header";
import { getSession } from "@/lib/auth/session";
import { canViewTeamBookings, listTeamBookings } from "@/lib/booking/team-bookings";
import { and, eq, getDb, schema } from "@dayotter/db";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function TeamBookingsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  const db = getDb();

  const team = await db.query.teams.findFirst({
    where: eq(schema.teams.id, id),
    columns: { id: true, name: true },
  });
  const membership = team
    ? await db.query.teamMembers.findFirst({
        where: and(
          eq(schema.teamMembers.teamId, id),
          eq(schema.teamMembers.userId, session!.user.id),
        ),
        columns: { role: true },
      })
    : undefined;
  // Owners and admins only; everyone else gets the same 404 as a missing team.
  if (!team || !canViewTeamBookings(membership?.role)) notFound();

  const tz = (session!.user as { timezone?: string }).timezone ?? "UTC";
  const history = await listTeamBookings(team.id);

  return (
    <>
      <Link
        href={`/teams/${team.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-[var(--color-muted)] transition-colors hover:text-[var(--color-text)]"
      >
        <ArrowLeft size={15} /> {team.name}
      </Link>
      <PageHeader
        eyebrow="Team"
        title="Team bookings"
        description="Every booking of this team's booking types, whoever hosts it. Members' personal bookings aren't shown."
      />
      <BookingsWorkspace tz={tz} history={history} variant="team" />
    </>
  );
}
